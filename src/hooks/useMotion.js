import { useState, useEffect } from 'react';

export const MOTION_TIMINGS = {
  exitMs: 160,
  enterMs: 285,
  repositionMs: 280,
  staggerMs: 38,
  easeOut: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easeIn: 'cubic-bezier(0.32, 0, 0.67, 0)',
};

export function prefersReducedMotionNow() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotionNow);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
}
