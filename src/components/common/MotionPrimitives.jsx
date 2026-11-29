import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom';
import { MOTION_TIMINGS, prefersReducedMotionNow } from '../../hooks/useMotion';

/*
 * Interruptible Outgoing -> Sequenced Incoming Route Stage:
 * - Sidebar and TopHeader remain mounted outside this stage and update their active state on frame 0.
 * - When navigating A -> B, outgoing content fades/shifts out in ~155ms, then B mounts and reveals its
 *   heading -> controls -> cards in sequence, clearing data-entering afterward so in-page state changes
 *   never replay page-entrance animations.
 * - If the user clicks Agent Finder and immediately clicks Campaigns while exiting, latestTargetRef
 *   settles directly onto Campaigns without ever mounting or flashing Agent Finder.
 */
function getRouteSection(pathname) {
  const seg = (pathname || '/').split('/').filter(Boolean)[0];
  return seg || 'home';
}

export function AnimatedRouteStage() {
  const location = useLocation();
  const navType = useNavigationType();
  const liveOutlet = useOutlet();
  const currentSection = getRouteSection(location.pathname);

  const [displayed, setDisplayed] = useState(() => ({
    section: currentSection,
    pathname: location.pathname,
    element: liveOutlet,
  }));
  const [isEntering, setIsEntering] = useState(true);

  const stageRef = useRef(null);
  const exitAnimRef = useRef(null);
  const enterTimerRef = useRef(null);
  const isExitingRef = useRef(false);
  const displayedSectionRef = useRef(currentSection);
  const latestTargetRef = useRef({
    section: currentSection,
    pathname: location.pathname,
    element: liveOutlet,
    navType,
  });

  // Always keep latestTargetRef synced to the newest route AND keep same-section updates live
  latestTargetRef.current = {
    section: currentSection,
    pathname: location.pathname,
    element: liveOutlet,
    navType,
  };

  // Clear initial-load entering flag after the first choreographed reveal finishes so interactive updates never replay it
  useEffect(() => {
    const t = setTimeout(() => setIsEntering(false), 620);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    // Same top-level section (e.g. /campaigns/camp-rahim -> /campaigns/camp-sylhet): keep tabs & chrome stationary
    if (currentSection === displayedSectionRef.current && !isExitingRef.current) {
      return undefined;
    }

    const initialTarget = latestTargetRef.current;

    // Reduced motion: immediate swap with zero spatial movement
    if (prefersReducedMotionNow()) {
      exitAnimRef.current?.cancel();
      isExitingRef.current = false;
      displayedSectionRef.current = initialTarget.section;
      setIsEntering(false);
      setDisplayed({
        section: initialTarget.section,
        pathname: initialTarget.pathname,
        element: initialTarget.element,
      });
      if (initialTarget.navType !== 'POP') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      return undefined;
    }

    // If an exit animation is ALREADY running, latestTargetRef.current now points to the newest destination!
    if (isExitingRef.current) {
      return undefined;
    }

    const el = stageRef.current;
    if (!el || typeof el.animate !== 'function') {
      displayedSectionRef.current = initialTarget.section;
      setDisplayed({
        section: initialTarget.section,
        pathname: initialTarget.pathname,
        element: initialTarget.element,
      });
      setIsEntering(true);
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = setTimeout(() => setIsEntering(false), 620);
      if (initialTarget.navType !== 'POP') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      return undefined;
    }

    isExitingRef.current = true;
    clearTimeout(enterTimerRef.current);

    const anim = el.animate(
      [
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        { opacity: 0, transform: 'translate3d(0, -6px, 0)' },
      ],
      {
        duration: MOTION_TIMINGS.exitMs,
        easing: MOTION_TIMINGS.easeIn,
        fill: 'forwards',
      }
    );
    exitAnimRef.current = anim;

    anim.finished
      .catch(() => {})
      .then(() => {
        if (!stageRef.current) return;
        isExitingRef.current = false;
        exitAnimRef.current = null;
        const target = latestTargetRef.current;
        displayedSectionRef.current = target.section;
        if (target.navType !== 'POP') {
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
        setIsEntering(true);
        setDisplayed({
          section: target.section,
          pathname: target.pathname,
          element: target.element,
        });
        enterTimerRef.current = setTimeout(() => {
          setIsEntering(false);
        }, 620);
      });

    return undefined;
  }, [currentSection, navType]);

  // Unmount cleanup
  useEffect(
    () => () => {
      exitAnimRef.current?.cancel();
      clearTimeout(enterTimerRef.current);
    },
    []
  );

  // When idle in the active section, always render liveOutlet so params & context updates reflect immediately
  const activeElement =
    !isExitingRef.current && displayed.section === currentSection
      ? liveOutlet
      : displayed.element;

  return (
    <div
      ref={stageRef}
      key={displayed.section}
      data-route-path={
        !isExitingRef.current && displayed.section === currentSection
          ? location.pathname
          : displayed.pathname
      }
      data-entering={isEntering ? 'true' : 'false'}
      className="route-stage"
    >
      {activeElement}
    </div>
  );
}

/*
 * First-Last-Invert-Play (FLIP) Group for Grid & List Filtering:
 * - Exiting items switch to position:absolute at their pre-commit coordinates and fade/scale out (165ms)
 *   so surviving items immediately occupy their final grid/list slots.
 * - Surviving items measure exact pre-commit visual rects (including mid-flight transforms if interrupted!)
 *   in getSnapshotBeforeUpdate and smoothly glide via translate3d(dx, dy, 0) -> none (280ms) in componentDidUpdate.
 * - Newly matching items fade + rise in (270ms, 38ms stagger).
 * - Inline transforms clear completely on finish so text stays subpixel-crisp.
 */
export class FlipGroup extends React.Component {
  constructor(props) {
    super(props);
    this.containerRef = React.createRef();
    this.nodeMap = new Map();
    this.cachedBoxes = new Map();
    this.runningAnims = new Map();
    this.exitTimers = new Map();
    this.departingMap = new Map(); // key -> { item, box }
    this.prevAcceptedItems = props.items || [];
    this.prevKeysSig = (props.items || []).map(props.getKey).join('|');
    this.hasMounted = false;
    this.state = { cleanupTick: 0 };
  }

  componentDidMount() {
    this.hasMounted = true;
    this.measureAndCacheCurrentBoxes();
    if (typeof ResizeObserver !== 'undefined' && this.containerRef.current) {
      this.ro = new ResizeObserver(() => {
        if (this.runningAnims.size === 0 && this.departingMap.size === 0) {
          this.measureAndCacheCurrentBoxes();
        }
      });
      this.ro.observe(this.containerRef.current);
    }
  }

  componentWillUnmount() {
    this.ro?.disconnect();
    this.runningAnims.forEach((anim) => anim.cancel());
    this.runningAnims.clear();
    this.exitTimers.forEach((t) => clearTimeout(t));
    this.exitTimers.clear();
  }

  measureAndCacheCurrentBoxes() {
    const container = this.containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    this.nodeMap.forEach((node, key) => {
      if (!node || this.departingMap.has(key)) return;
      const r = node.getBoundingClientRect();
      this.cachedBoxes.set(key, {
        left: r.left - cRect.left,
        top: r.top - cRect.top,
        width: r.width,
        height: r.height,
        absLeft: r.left,
        absTop: r.top,
      });
    });
  }

  getSnapshotBeforeUpdate(prevProps) {
    const nextKeysSig = (this.props.items || []).map(this.props.getKey).join('|');
    const prevSig = (prevProps.items || []).map(prevProps.getKey).join('|');
    if (nextKeysSig === prevSig) {
      return null;
    }

    const container = this.containerRef.current;
    if (!container) return null;
    const cRect = container.getBoundingClientRect();
    const rects = new Map();

    this.nodeMap.forEach((node, key) => {
      if (!node) return;
      const r = node.getBoundingClientRect();
      const computedOpacity = Number(getComputedStyle(node).opacity);
      rects.set(key, {
        left: r.left - cRect.left,
        top: r.top - cRect.top,
        width: r.width,
        height: r.height,
        absLeft: r.left,
        absTop: r.top,
        opacity: Number.isFinite(computedOpacity) ? computedOpacity : 1,
      });
    });

    return { rects };
  }

  componentDidUpdate(prevProps, _prevState, snapshot) {
    const {
      items = [],
      getKey,
      repositionMs = MOTION_TIMINGS.repositionMs,
      exitMs = MOTION_TIMINGS.exitMs,
      enterMs = MOTION_TIMINGS.enterMs,
      staggerMs = MOTION_TIMINGS.staggerMs,
    } = this.props;

    if (!snapshot) {
      // Keys unchanged (e.g. language toggle, selection ring, accordion expand): refresh cached boxes gently
      if (this.runningAnims.size === 0) {
        this.measureAndCacheCurrentBoxes();
      }
      return;
    }

    const reduced = prefersReducedMotionNow();
    const currentKeySet = new Set(items.map(getKey));
    const container = this.containerRef.current;
    const cRect = container ? container.getBoundingClientRect() : { left: 0, top: 0 };

    if (reduced) {
      // Instant cleanup under reduced motion
      if (this.departingMap.size > 0) {
        this.departingMap.clear();
        this.setState((s) => ({ cleanupTick: s.cleanupTick + 1 }));
      }
      this.measureAndCacheCurrentBoxes();
      return;
    }

    // 1. Animate departing items out in place
    this.departingMap.forEach((dep, key) => {
      if (currentKeySet.has(key)) return;
      const node = this.nodeMap.get(key);
      if (!node || this.exitTimers.has(key)) return;

      const snap = snapshot.rects.get(key) || dep.box;
      if (snap) {
        node.style.position = 'absolute';
        node.style.left = `${snap.left}px`;
        node.style.top = `${snap.top}px`;
        node.style.width = `${snap.width}px`;
        node.style.height = `${snap.height}px`;
        node.style.pointerEvents = 'none';
        node.style.zIndex = '0';
      }

      this.runningAnims.get(key)?.cancel();
      if (typeof node.animate === 'function') {
        const startOpacity = snap?.opacity ?? 1;
        const anim = node.animate(
          [
            { opacity: startOpacity, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(0.96) translate3d(0, 4px, 0)' },
          ],
          {
            duration: exitMs,
            easing: MOTION_TIMINGS.easeIn,
            fill: 'forwards',
          }
        );
        this.runningAnims.set(key, anim);
      }

      const timer = setTimeout(() => {
        this.exitTimers.delete(key);
        this.runningAnims.delete(key);
        if (this.departingMap.has(key)) {
          this.departingMap.delete(key);
          this.cachedBoxes.delete(key);
          this.setState((s) => ({ cleanupTick: s.cleanupTick + 1 }));
        }
      }, exitMs + 15);
      this.exitTimers.set(key, timer);
    });

    // 2. FLIP surviving items + Fade-in newly matching items
    let enterIndex = 0;
    items.forEach((item) => {
      const key = getKey(item);
      const node = this.nodeMap.get(key);
      if (!node) return;

      // Cancel any prior exit timer if item rapidly re-entered!
      if (this.exitTimers.has(key)) {
        clearTimeout(this.exitTimers.get(key));
        this.exitTimers.delete(key);
      }
      this.departingMap.delete(key);

      // Cancel any running WAAPI animation before measuring the clean target ("Last") layout slot
      if (this.runningAnims.has(key)) {
        this.runningAnims.get(key).cancel();
        this.runningAnims.delete(key);
      }

      // Ensure flow styles are clean
      node.style.position = '';
      node.style.left = '';
      node.style.top = '';
      node.style.width = '';
      node.style.height = '';
      node.style.pointerEvents = '';
      node.style.zIndex = '';

      const lastRect = node.getBoundingClientRect();
      this.cachedBoxes.set(key, {
        left: lastRect.left - cRect.left,
        top: lastRect.top - cRect.top,
        width: lastRect.width,
        height: lastRect.height,
        absLeft: lastRect.left,
        absTop: lastRect.top,
      });

      const firstSnap = snapshot.rects.get(key);

      if (firstSnap && firstSnap.opacity > 0.15) {
        // Surviving item (or rapidly rescued item): Invert -> Play from old visual position to new slot!
        const dx = firstSnap.absLeft - lastRect.left;
        const dy = firstSnap.absTop - lastRect.top;
        const needsFadeRestore = firstSnap.opacity < 0.98;

        if ((Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 || needsFadeRestore) && typeof node.animate === 'function') {
          node.style.zIndex = '10';
          const anim = node.animate(
            [
              {
                opacity: firstSnap.opacity,
                transform: `translate3d(${dx}px, ${dy}px, 0)`,
              },
              {
                opacity: 1,
                transform: 'translate3d(0, 0, 0)',
              },
            ],
            {
              duration: repositionMs,
              easing: MOTION_TIMINGS.easeOut,
            }
          );
          this.runningAnims.set(key, anim);
          anim.finished
            .catch(() => {})
            .then(() => {
              if (this.runningAnims.get(key) === anim) {
                this.runningAnims.delete(key);
                node.style.zIndex = '';
              }
            });
        }
      } else if (this.hasMounted && typeof node.animate === 'function') {
        // Newly matching item entering after a filter change
        const delay = Math.min(enterIndex, 6) * staggerMs;
        enterIndex += 1;
        const anim = node.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.97)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          {
            duration: enterMs,
            delay,
            easing: MOTION_TIMINGS.easeOut,
            fill: 'backwards',
          }
        );
        this.runningAnims.set(key, anim);
        anim.finished
          .catch(() => {})
          .then(() => {
            if (this.runningAnims.get(key) === anim) {
              this.runningAnims.delete(key);
            }
          });
      }
    });
  }

  render() {
    const {
      items = [],
      getKey,
      renderItem,
      as: Tag = 'div',
      className = '',
      itemClassName = '',
      staggerOnRouteEnter = true,
      ...rest
    } = this.props;

    const nextKeysSet = new Set(items.map(getKey));
    const nextKeysSig = items.map(getKey).join('|');

    // Detect newly departing items synchronously so they stay mounted in position:absolute while fading out
    if (this.hasMounted && nextKeysSig !== this.prevKeysSig && !prefersReducedMotionNow()) {
      for (const prevItem of this.prevAcceptedItems) {
        const k = getKey(prevItem);
        if (!nextKeysSet.has(k) && !this.departingMap.has(k)) {
          this.departingMap.set(k, {
            item: prevItem,
            box: this.cachedBoxes.get(k) || null,
          });
        }
      }
    }

    // Remove any departing entry that re-entered items
    for (const k of Array.from(this.departingMap.keys())) {
      if (nextKeysSet.has(k)) {
        this.departingMap.delete(k);
      }
    }

    this.prevAcceptedItems = items;
    this.prevKeysSig = nextKeysSig;

    const departingEntries = Array.from(this.departingMap.entries());

    return (
      <Tag ref={this.containerRef} className={`relative ${className}`} {...rest}>
        {items.map((item, index) => {
          const key = getKey(item);
          return (
            <div
              key={key}
              ref={(node) => {
                if (node) this.nodeMap.set(key, node);
                else this.nodeMap.delete(key);
              }}
              data-flip-key={key}
              {...(staggerOnRouteEnter
                ? {
                    'data-stagger-item': '',
                    style: { '--stagger-idx': Math.min(index, 8) },
                  }
                : {})}
              className={itemClassName}
            >
              {renderItem(item, index)}
            </div>
          );
        })}

        {departingEntries.map(([key, dep]) => {
          const box = dep.box;
          const exitStyle = box
            ? {
                position: 'absolute',
                left: `${box.left}px`,
                top: `${box.top}px`,
                width: `${box.width}px`,
                height: `${box.height}px`,
                pointerEvents: 'none',
                zIndex: 0,
              }
            : {
                position: 'absolute',
                opacity: 0,
                pointerEvents: 'none',
              };
          return (
            <div
              key={key}
              ref={(node) => {
                if (node) this.nodeMap.set(key, node);
                else this.nodeMap.delete(key);
              }}
              data-flip-exiting="true"
              aria-hidden="true"
              style={exitStyle}
              className={itemClassName}
            >
              {renderItem(dep.item, -1)}
            </div>
          );
        })}
      </Tag>
    );
  }
}
