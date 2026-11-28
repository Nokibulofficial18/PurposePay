import React, { useState, useRef, useLayoutEffect, useMemo } from 'react';
import {
  Plus,
  Minus,
  Navigation,
  BadgeCheck,
  Clock,
  ArrowDown,
  Footprints,
  Compass,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import LiquidityBadge from './LiquidityBadge';
import Button from '../common/Button';
import { getLiquidityBandMeta } from '../../utils/formatters';
import { usePurposePay } from '../../context/PurposePayContext';

const USER_SVG_X = 460;
const USER_SVG_Y = 312;

// Fixed neighborhood corridor bounds (Mohakhali – Gulshan – Badda) so map zoom & position stay steady while filtering!
const CORRIDOR_BOUNDS = {
  minX: 250,
  maxX: 840,
  minY: 182,
  maxY: 455,
};

/*
 * Full-width interactive Dhaka Cash-Out Agent map:
 * - Spans 100% content width: ~304px height on desktop, compact 180px on mobile with an Expand/Collapse toggle.
 * - ResizeObserver recalculates control-safe bounds whenever the viewport or map height changes so nearby pins
 *   remain visible and the selected pin stays clear of top/bottom controls.
 * - Exploring pins keeps the camera and page scroll steady while offering a "View agent" action to jump to the card.
 */
export default function InteractiveMapCanvas({
  agents = [],
  selectedAgent,
  onSelectAgent,
  onViewAgent,
  mobileExpanded = false,
  onToggleMobileExpanded,
}) {
  const { language, isBn, tr, bnNum, agents: allAgents } = usePurposePay();
  const [zoom, setZoom] = useState(1);
  const viewportRef = useRef(null);
  const [viewportSize, setViewportSize] = useState({ width: 1092, height: 304 });
  const matchedIds = useMemo(() => new Set(agents.map((a) => a.id)), [agents]);

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewportSize((prev) =>
          Math.abs(prev.width - rect.width) < 0.5 && Math.abs(prev.height - rect.height) < 0.5
            ? prev
            : { width: rect.width, height: rect.height }
        );
      }
    };

    updateSize();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mobileExpanded]);

  const handleZoomIn = () => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))));
  const handleReset = () => setZoom(1);

  // Compute resize-aware world-to-screen projection inside the control-safe inner box
  const camera = useMemo(() => {
    const W = Math.max(280, viewportSize.width);
    const H = Math.max(180, viewportSize.height);
    const isDesktopOverlay = W >= 650;

    // Safe pixel insets clear the top-left badge, top-right controls, bottom legend, and desktop selected-agent card
    const safeLeft = W < 500 ? 46 : 58;
    const safeRight = W < 500 ? 46 : 58;
    const safeTop = 64;
    const safeBottom = isDesktopOverlay ? 76 : 50;

    const usableW = Math.max(160, W - safeLeft - safeRight);
    const usableH = Math.max(72, H - safeTop - safeBottom);

    // Frame the full Mohakhali–Gulshan–Badda neighborhood consistently so filtering pins preserves zoom & position!
    const spanX = CORRIDOR_BOUNDS.maxX - CORRIDOR_BOUNDS.minX + 40;
    const spanY = CORRIDOR_BOUNDS.maxY - CORRIDOR_BOUNDS.minY + 32;
    const baseCx = (CORRIDOR_BOUNDS.minX + CORRIDOR_BOUNDS.maxX) / 2;
    const baseCy = (CORRIDOR_BOUNDS.minY + CORRIDOR_BOUNDS.maxY) / 2;

    const fitScale = Math.min(usableW / spanX, usableH / spanY, 0.95);
    const scale = fitScale * zoom;

    const safeCenterX = safeLeft + usableW / 2;
    const safeCenterY = safeTop + usableH / 2;

    // Convert safeCenter offset into world center so the cluster sits centered inside the safe box
    let worldCenterX = baseCx - (safeCenterX - W / 2) / scale;
    let worldCenterY = baseCy - (safeCenterY - H / 2) / scale;

    // Only nudge camera when manually zoomed in > 1 so default zoom & position remain 100% locked across filters & pin clicks
    if (selectedAgent && zoom > 1.01) {
      const selWx = selectedAgent.mapCoords.x * 10;
      const selWy = selectedAgent.mapCoords.y * 6.5;
      const selSx = (selWx - worldCenterX) * scale + W / 2;
      const selSy = (selWy - worldCenterY) * scale + H / 2;

      const pinHalfW = 38;
      const pinHalfH = 16;
      const minSx = safeLeft + pinHalfW - 24;
      const maxSx = W - safeRight - pinHalfW + 24;
      const minSy = safeTop + pinHalfH - 8;
      const maxSy = H - safeBottom - pinHalfH + 6;

      if (selSx < minSx) worldCenterX -= (minSx - selSx) / scale;
      else if (selSx > maxSx) worldCenterX += (selSx - maxSx) / scale;

      if (selSy < minSy) worldCenterY -= (minSy - selSy) / scale;
      else if (selSy > maxSy) worldCenterY += (selSy - maxSy) / scale;
    }

    const viewW = W / scale;
    const viewH = H / scale;
    const viewX = worldCenterX - viewW / 2;
    const viewY = worldCenterY - viewH / 2;

    const project = (wx, wy) => ({
      x: (wx - worldCenterX) * scale + W / 2,
      y: (wy - worldCenterY) * scale + H / 2,
    });

    return { W, H, scale, viewBox: `${viewX} ${viewY} ${viewW} ${viewH}`, project };
  }, [viewportSize, selectedAgent, zoom]);

  const targetSvgX = selectedAgent ? selectedAgent.mapCoords.x * 10 : null;
  const targetSvgY = selectedAgent ? selectedAgent.mapCoords.y * 6.5 : null;
  const midSvgX = targetSvgX !== null ? (USER_SVG_X + targetSvgX) / 2 : 0;
  const midSvgY = targetSvgY !== null ? (USER_SVG_Y + targetSvgY) / 2 : 0;

  return (
    <div className="w-full rounded-card bg-surface-card shadow-card overflow-hidden select-none border border-line">
      {/* Interactive Map Viewport: compact 204px on mobile (expandable to 300px), 272px on tablet, 304px on desktop */}
      <div
        ref={viewportRef}
        data-testid="agent-map-viewport"
        className={`relative w-full bg-surface-canvas overflow-hidden transition-[height] duration-panel ease-out ${
          mobileExpanded ? 'h-[300px]' : 'h-[204px]'
        } sm:h-[272px] lg:h-[304px]`}
      >
        {/* Top Bar: Location Pill (Left) + Mobile Expand/Collapse & Zoom Controls (Right) */}
        <div
          data-map-control="top-bar"
          className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none"
        >
          <span className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-micro font-medium bg-surface-card text-ink shadow-card truncate max-w-[62%] sm:max-w-none">
            <Compass className="w-3.5 h-3.5 text-brand-ink shrink-0" aria-hidden="true" />
            <span className="truncate">
              {tr(
                'Dhaka · Mohakhali – Gulshan – Badda',
                'ঢাকা · মহাখালী – গুলশান – বাড্ডা'
              )}
            </span>
          </span>

          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            {/* Mobile Compact / Expand Toggle */}
            <button
              type="button"
              onClick={() => onToggleMobileExpanded?.()}
              aria-expanded={mobileExpanded}
              className="press-scale sm:hidden inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-surface-ink text-ink-inverse text-micro font-semibold shadow-card"
            >
              {mobileExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{tr('Collapse map', 'ম্যাপ ছোট করুন')}</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{tr('Expand map', 'ম্যাপ বড় করুন')}</span>
                </>
              )}
            </button>

            {/* Zoom & Recenter Controls (always visible on sm+; visible on mobile when expanded) */}
            <div
              className={`${
                mobileExpanded ? 'flex' : 'hidden sm:flex'
              } items-center gap-1 p-0.5 rounded-full bg-surface-card/95 shadow-card`}
            >
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label={tr('Zoom in map', 'ম্যাপ বড় করুন')}
                className="press-scale w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-surface-sunken flex items-center justify-center text-ink"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label={tr('Zoom out map', 'ম্যাপ ছোট করুন')}
                className="press-scale w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-surface-sunken flex items-center justify-center text-ink"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label={tr('Recenter map', 'নিজের অবস্থানে ফিরুন')}
                title={tr('Recenter map', 'নিজের অবস্থানে ফিরুন')}
                className="press-scale w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-surface-sunken flex items-center justify-center text-brand-ink"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Aspect-Locked Dhaka Vector Map */}
        <svg
          viewBox={camera.viewBox}
          className="w-full h-full block"
          role="img"
          aria-label={tr(
            'Interactive Dhaka Cash-Out Agent Map',
            'ঢাকার ইন্টারেক্টিভ ক্যাশ-আউট এজেন্ট ম্যাপ'
          )}
        >
          <defs>
            <pattern id="dhaka_grid" width="44" height="44" patternUnits="userSpaceOnUse">
              <path
                d="M 44 0 L 0 0 0 44"
                fill="none"
                stroke="rgba(30,30,30,0.035)"
                strokeWidth="1"
              />
            </pattern>
            <radialGradient id="user_radius" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FE754D" stopOpacity="0.14" />
              <stop offset="65%" stopColor="#FE754D" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#FE754D" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Extended panoramic canvas so wide viewports fill seamlessly */}
          <rect x="-1200" y="-600" width="3400" height="2000" fill="#F5F1E8" />
          <rect x="-1200" y="-600" width="3400" height="2000" fill="url(#dhaka_grid)" />

          {/* Urban Blocks across the wider corridor */}
          <g fill="#EEE8DB" stroke="#E9E2D5" strokeWidth="1">
            <rect x="-420" y="80" width="210" height="135" rx="12" />
            <rect x="-175" y="92" width="205" height="125" rx="12" />
            <rect x="-400" y="252" width="195" height="150" rx="12" />
            <rect x="-170" y="255" width="215" height="148" rx="12" />
            <rect x="-360" y="438" width="225" height="138" rx="12" />
            <rect x="-105" y="432" width="185" height="140" rx="12" />
            <rect x="65" y="75" width="185" height="125" rx="12" />
            <rect x="285" y="90" width="215" height="120" rx="12" />
            <rect x="85" y="240" width="175" height="150" rx="12" />
            <rect x="300" y="248" width="205" height="152" rx="12" />
            <rect x="115" y="428" width="215" height="145" rx="12" />
            <rect x="368" y="435" width="192" height="140" rx="12" />
            <rect x="698" y="88" width="225" height="155" rx="12" />
            <rect x="712" y="282" width="220" height="168" rx="12" />
            <rect x="688" y="478" width="235" height="125" rx="12" />
            <rect x="965" y="85" width="230" height="145" rx="12" />
            <rect x="975" y="275" width="240" height="162" rx="12" />
            <rect x="960" y="472" width="225" height="130" rx="12" />
            <rect x="1235" y="95" width="220" height="145" rx="12" />
            <rect x="1250" y="280" width="220" height="160" rx="12" />
          </g>

          {/* Gulshan-Badda Lake */}
          <path
            d="M 555 -300 C 585 -80, 565 60, 580 140 C 590 200, 565 245, 595 315 C 630 405, 585 510, 540 650 L 510 950 L 625 950 L 648 650 C 682 515, 708 405, 670 305 C 635 215, 668 110, 642 0 C 630 -110, 650 -200, 635 -300 Z"
            fill="#DCE8EE"
            stroke="#C9DAE3"
            strokeWidth="1.5"
          />

          {/* Secondary Roads */}
          <g stroke="#E9E2D5" strokeWidth="8" fill="none" strokeLinecap="round">
            <path d="M -800 190 L 1750 278" />
            <path d="M -210 -200 L -145 850" />
            <path d="M 140 -200 L 210 850" />
            <path d="M 382 -200 L 340 850" />
            <path d="M 790 -200 L 822 850" />
            <path d="M 1215 -200 L 1235 850" />
            <path d="M -800 405 L 1750 475" />
          </g>
          <g stroke="#FFFFFF" strokeWidth="5.5" fill="none" strokeLinecap="round">
            <path d="M -800 190 L 1750 278" />
            <path d="M -210 -200 L -145 850" />
            <path d="M 140 -200 L 210 850" />
            <path d="M 382 -200 L 340 850" />
            <path d="M 790 -200 L 822 850" />
            <path d="M 1215 -200 L 1235 850" />
            <path d="M -800 405 L 1750 475" />
          </g>

          {/* Arterial Highways */}
          <g stroke="#E9E2D5" strokeWidth="16" fill="none" strokeLinecap="round">
            <path d="M 285 -300 L 230 950" />
            <path d="M -800 310 L 1750 225" />
            <path d="M 752 -300 L 802 950" />
          </g>
          <g stroke="#FFFFFF" strokeWidth="12" fill="none" strokeLinecap="round">
            <path d="M 285 -300 L 230 950" />
            <path d="M -800 310 L 1750 225" />
            <path d="M 752 -300 L 802 950" />
          </g>
          <g stroke="#E9E2D5" strokeWidth="1.8" strokeDasharray="7 8" fill="none">
            <path d="M 285 -300 L 230 950" />
            <path d="M -800 310 L 1750 225" />
            <path d="M 752 -300 L 802 950" />
          </g>

          {/* Link Road Bridge */}
          <line x1="572" y1="264" x2="665" y2="259" stroke="#E9E2D5" strokeWidth="18" />
          <line x1="572" y1="264" x2="665" y2="259" stroke="#FFFFFF" strokeWidth="14" />

          {/* Neighborhood Labels in Inter + Noto Sans Bengali */}
          <g
            fill="#636360"
            fontSize={isBn ? '14' : '12.5'}
            fontWeight="600"
            letterSpacing={isBn ? '0.2' : '1.1'}
            fontFamily="Inter, 'Noto Sans Bengali', sans-serif"
          >
            <text x="-135" y="175">
              {tr('BANANI · CHAIRMAN BARI', 'বনানী · চেয়ারম্যান বাড়ি')}
            </text>
            <text x="298" y="180">
              {tr('MOHAKHALI WIRELESS', 'মহাখালী ওয়্যারলেস')}
            </text>
            <text x="95" y="152">
              {tr('TB GATE · ICDDR,B', 'টিবি গেট · আইসিডিডিআর,বি')}
            </text>
            <text x="452" y="502">
              {tr('NIKETAN', 'নিকেতন')}
            </text>
            <text x="135" y="520">
              {tr('TEJGAON LINK', 'তেজগাঁও লিংক')}
            </text>
            <text x="805" y="172">
              {tr('MIDDLE BADDA', 'মধ্য বাড্ডা')}
            </text>
            <text x="808" y="382">
              {tr('MERUL BADDA · BRACU', 'মেরুল বাড্ডা · ব্র্যাকইউ')}
            </text>
            <text x="1015" y="210">
              {tr('PRAGATI SARANI', 'প্রগতি সরণি')}
            </text>
            <text x="582" y="190" fill="#3F6273" fontSize={isBn ? '12.5' : '11.5'}>
              {tr('GULSHAN LAKE', 'গুলশান লেক')}
            </text>
          </g>

          {/* Walking Radius Rings */}
          <circle cx={USER_SVG_X} cy={USER_SVG_Y} r="205" fill="url(#user_radius)" />
          <circle
            cx={USER_SVG_X}
            cy={USER_SVG_Y}
            r="105"
            fill="none"
            stroke="#FE754D"
            strokeOpacity="0.35"
            strokeWidth="1.2"
            strokeDasharray="4 5"
          />
          <circle
            cx={USER_SVG_X}
            cy={USER_SVG_Y}
            r="205"
            fill="none"
            stroke="#FE754D"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeDasharray="6 6"
          />

          {/* Walking Route Line to Selected Agent */}
          {selectedAgent && targetSvgX !== null && (
            <g fontFamily="Inter, 'Noto Sans Bengali', sans-serif">
              <line
                x1={USER_SVG_X}
                y1={USER_SVG_Y}
                x2={targetSvgX}
                y2={targetSvgY}
                stroke="#1E1E1E"
                strokeOpacity="0.12"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <line
                x1={USER_SVG_X}
                y1={USER_SVG_Y}
                x2={targetSvgX}
                y2={targetSvgY}
                stroke="#1E1E1E"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                className="animate-dash-flow"
              />
              <g transform={`translate(${midSvgX}, ${midSvgY})`}>
                <rect
                  x="-58"
                  y="-13"
                  width="116"
                  height="26"
                  rx="13"
                  fill="#FFFFFF"
                  stroke="rgba(30,30,30,0.16)"
                />
                <text
                  x="0"
                  y="4.5"
                  textAnchor="middle"
                  fill="#1E1E1E"
                  fontSize="12.5"
                  fontWeight="600"
                >
                  {isBn
                    ? `${bnNum(selectedAgent.walkMinutes)} মি. · ${bnNum(
                        selectedAgent.distanceMeters
                      )} মি.`
                    : `${selectedAgent.walkMinutes}m · ${selectedAgent.distanceMeters}m`}
                </text>
              </g>
            </g>
          )}

          {/* User Live Pin */}
          <g
            transform={`translate(${USER_SVG_X}, ${USER_SVG_Y})`}
            fontFamily="Inter, 'Noto Sans Bengali', sans-serif"
          >
            <circle r="22" fill="#FE754D" fillOpacity="0.2" />
            <circle r="9.5" fill="#FE754D" stroke="#FFFFFF" strokeWidth="3.5" />
            <rect x="-50" y="14" width="100" height="24" rx="12" fill="#1E1E1E" />
            <text
              x="0"
              y="30"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11.5"
              fontWeight="600"
            >
              {tr('YOU · LIVE', 'আপনি · লাইভ')}
            </text>
          </g>
        </svg>

        {/* Agent Pins (all neighborhood pins stay at fixed geographic coordinates; filtered-out pins fade/scale out smoothly) */}
        {(allAgents || agents).map((agent) => {
          const isMatched = matchedIds.has(agent.id);
          const meta = getLiquidityBandMeta(agent.liquidityBand, language);
          const active = isMatched && selectedAgent?.id === agent.id;
          const pos = camera.project(agent.mapCoords.x * 10, agent.mapCoords.y * 6.5);

          return (
            <button
              key={agent.id}
              type="button"
              data-pin-id={isMatched ? agent.id : undefined}
              data-pin-matched={isMatched ? 'true' : 'false'}
              tabIndex={isMatched ? 0 : -1}
              aria-hidden={!isMatched}
              onClick={() => {
                if (isMatched) onSelectAgent?.(agent, 'MAP');
              }}
              style={{
                left: `${pos.x}px`,
                top: `${pos.y}px`,
              }}
              aria-pressed={active}
              aria-label={`${tr(agent.shopName, agent.shopNameBn)} — ${meta.label}`}
              className={`motion-spatial absolute -translate-x-1/2 -translate-y-1/2 min-h-[38px] sm:min-h-[42px] px-0.5 flex items-center justify-center rounded-full focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink transition-[transform,opacity] duration-[180ms] ease-out ${
                !isMatched
                  ? 'opacity-0 scale-75 pointer-events-none z-0'
                  : active
                  ? 'opacity-100 z-30 scale-110'
                  : 'opacity-100 z-10 hover:scale-105'
              }`}
            >
              <div
                className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors duration-fast ${
                  active
                    ? 'bg-surface-ink text-ink-inverse ring-4 ring-white shadow-raised'
                    : `${meta.badgeClass} ring-2 ring-white shadow-card`
                } ${!agent.isOpen ? 'opacity-70' : ''}`}
              >
                <span
                  aria-hidden="true"
                  className="relative w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white"
                  style={{ backgroundColor: meta.colorHex }}
                />
                <span className="relative text-micro font-semibold num-tabular whitespace-nowrap">
                  {agent.liquidityBand === 'HIGH'
                    ? tr('>৳20k', '>৳২০হা.')
                    : agent.liquidityBand === 'MEDIUM'
                    ? tr('৳5k–20k', '৳৫–২০হা.')
                    : tr('<৳5k', '<৳৫হা.')}
                </span>
              </div>
            </button>
          );
        })}

        {/* Empty Map Pill when filters match 0 agents */}
        {agents.length === 0 && (
          <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none px-4">
            <span className="px-3.5 py-2 rounded-full bg-surface-card/95 shadow-card text-caption font-medium text-ink-muted">
              {tr('No matching pins for current filter', 'বর্তমান ফিল্টারে কোনো এজেন্ট পিন নেই')}
            </span>
          </div>
        )}

        {/* Bottom Overlay Bar: Legend (Left) + Desktop Selected Agent "View agent" Callout (Right) */}
        <div
          data-map-control="bottom-bar"
          className="absolute bottom-2.5 sm:bottom-3 left-2.5 sm:left-3 right-2.5 sm:right-3 z-20 flex items-end justify-between gap-2.5 pointer-events-none"
        >
          <div className="pointer-events-auto px-2.5 sm:px-3 py-1.5 rounded-pill bg-surface-card/95 shadow-card flex items-center gap-2 sm:gap-2.5 text-micro whitespace-nowrap shrink-0">
            <span className="inline-flex items-center gap-1.5 text-ink font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-positive shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">{tr('High (>৳20k)', 'উচ্চ (>৳২০হা.)')}</span>
              <span className="xl:hidden">{tr('High >৳20k', 'উচ্চ >৳২০হা.')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-ink font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-caution shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">{tr('Med (৳5k–20k)', 'মাঝারি (৳৫–২০হা.)')}</span>
              <span className="xl:hidden">{tr('Med ৳5k–20k', 'মাঝারি')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-ink font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-negative shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">{tr('Low (<৳5k)', 'স্বল্প (<৳৫হা.)')}</span>
              <span className="xl:hidden">{tr('Low <৳5k', 'স্বল্প')}</span>
            </span>
          </div>

          {/* Wide-screen floating Selected Agent card with "View agent" action */}
          {selectedAgent && (
            <div
              key={selectedAgent.id}
              data-testid="map-selected-desktop"
              className="hidden lg:flex pointer-events-auto max-w-[390px] px-3.5 py-2.5 rounded-row bg-surface-card shadow-raised items-center justify-between gap-3 border border-line"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <p className="text-caption font-semibold text-ink truncate">
                    {tr(selectedAgent.shopName, selectedAgent.shopNameBn)}
                  </p>
                  {selectedAgent.isVerified && (
                    <BadgeCheck className="w-4 h-4 text-positive shrink-0" aria-hidden="true" />
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-micro num-tabular">
                  <LiquidityBadge band={selectedAgent.liquidityBand} showRange={false} size="sm" />
                  <span className="text-ink font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <Footprints className="w-3 h-3 text-brand-ink shrink-0" aria-hidden="true" />
                    {isBn
                      ? `${bnNum(selectedAgent.distanceMeters)} মি.`
                      : `${selectedAgent.distanceMeters}m`}
                  </span>
                  <span className="text-ink-muted inline-flex items-center gap-1 truncate">
                    <Clock className="w-3 h-3 text-ink-subtle shrink-0" aria-hidden="true" />
                    {tr(selectedAgent.freshness, selectedAgent.freshnessBn)}
                  </span>
                </div>
              </div>

              <Button
                variant="primary"
                size="xs"
                className="shrink-0"
                rightIcon={<ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />}
                onClick={() => onViewAgent?.(selectedAgent)}
              >
                {tr('View agent', 'এজেন্ট দেখুন')}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile & Tablet Selected Agent Footer Bar (keeps compact mobile map completely unobstructed) */}
      {selectedAgent && (
        <div
          data-testid="map-selected-compact"
          className="lg:hidden px-3.5 py-2.5 bg-surface-card border-t border-line flex items-center justify-between gap-2.5"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <p className="text-caption font-semibold text-ink truncate">
                {tr(selectedAgent.shopName, selectedAgent.shopNameBn)}
              </p>
              {selectedAgent.isVerified && (
                <BadgeCheck className="w-3.5 h-3.5 text-positive shrink-0" aria-hidden="true" />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-0.5 text-micro num-tabular">
              <LiquidityBadge band={selectedAgent.liquidityBand} showRange={false} size="sm" />
              <span className="text-ink font-semibold inline-flex items-center gap-1">
                <Footprints className="w-3 h-3 text-brand-ink shrink-0" aria-hidden="true" />
                {isBn
                  ? `${bnNum(selectedAgent.distanceMeters)} মি.`
                  : `${selectedAgent.distanceMeters}m`}
              </span>
              <span className="text-ink-muted truncate">
                {tr(selectedAgent.freshness, selectedAgent.freshnessBn)}
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            size="xs"
            className="shrink-0"
            rightIcon={<ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => onViewAgent?.(selectedAgent)}
          >
            {tr('View agent', 'এজেন্ট দেখুন')}
          </Button>
        </div>
      )}
    </div>
  );
}
