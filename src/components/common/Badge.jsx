import React from 'react';

export default function Badge({
  children,
  variant = 'neutral',
  dot = false,
  icon = null,
  className = '',
}) {
  const variants = {
    purpose: 'bg-purpose/15 text-purpose-light border-purpose/30',
    sky: 'bg-sky-electric/15 text-sky-electric border-sky-electric/30',
    emerald: 'bg-liquidity-high/15 text-liquidity-high border-liquidity-high/30',
    amber: 'bg-liquidity-medium/15 text-liquidity-medium border-liquidity-medium/30',
    rose: 'bg-liquidity-low/15 text-liquidity-low border-liquidity-low/30',
    neutral: 'bg-white/[0.05] text-ink-muted border-white/10',
    demo: 'bg-amber-500/10 text-amber-300 border-amber-400/25',
  };

  const dotColors = {
    purpose: 'bg-purpose-light',
    sky: 'bg-sky-electric',
    emerald: 'bg-liquidity-high',
    amber: 'bg-liquidity-medium',
    rose: 'bg-liquidity-low',
    neutral: 'bg-ink-muted',
    demo: 'bg-amber-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border whitespace-nowrap ${
        variants[variant] || variants.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            dotColors[variant] || dotColors.neutral
          }`}
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
