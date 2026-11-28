import React from 'react';

/*
 * Status pill. Variant names are kept for existing call-sites and mapped to the design's pairs:
 * emerald → "You are owed" (green), rose → "You owe" (red), neutral → "Settled up" (cream),
 * amber/demo → caution (derived), purpose → brand tint, sky → dark chip.
 */
export default function Badge({
  children,
  variant = 'neutral',
  dot = false,
  icon = null,
  className = '',
}) {
  const variants = {
    purpose: 'bg-brand-soft text-brand-ink',
    sky: 'bg-surface-ink text-ink-inverse',
    emerald: 'bg-positive-soft text-positive',
    amber: 'bg-caution-soft text-caution',
    rose: 'bg-negative-soft text-negative',
    neutral: 'bg-settled-soft text-settled',
    demo: 'bg-caution-soft text-caution',
  };

  const dotColors = {
    purpose: 'bg-brand-ink',
    sky: 'bg-ink-inverse',
    emerald: 'bg-positive',
    amber: 'bg-caution',
    rose: 'bg-negative',
    neutral: 'bg-settled',
    demo: 'bg-caution',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-micro font-medium whitespace-nowrap ${
        variants[variant] || variants.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColors[variant] || dotColors.neutral}`}
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
