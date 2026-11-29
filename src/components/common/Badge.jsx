import React from 'react';

/*
 * Quiet semantic status tag: sentence case, subtle tinted surface + hairline, comfortable vertical padding for Bengali script.
 */
export default function Badge({
  children,
  variant = 'neutral',
  dot = false,
  icon = null,
  className = '',
}) {
  const variants = {
    purpose: 'bg-brand-soft text-brand-ink border border-brand/15',
    sky: 'bg-surface-ink text-ink-inverse border border-surface-ink',
    emerald: 'bg-positive-soft text-positive border border-positive/15',
    amber: 'bg-caution-soft text-caution border border-caution/20',
    rose: 'bg-negative-soft text-negative border border-negative/15',
    neutral: 'bg-surface-sunken text-ink-muted border border-line',
    demo: 'bg-surface-sunken text-ink-muted border border-line',
  };

  const dotColors = {
    purpose: 'bg-brand',
    sky: 'bg-ink-inverse',
    emerald: 'bg-positive',
    amber: 'bg-caution',
    rose: 'bg-negative',
    neutral: 'bg-ink-subtle',
    demo: 'bg-ink-subtle',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill text-micro font-medium leading-snug ${
        variants[variant] || variants.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColors[variant] || dotColors.neutral}`}
        />
      )}
      {icon && <span className="shrink-0 inline-flex">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
