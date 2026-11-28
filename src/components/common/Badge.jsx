import React from 'react';

/*
 * Semantic status pill with comfortable vertical padding so Bengali diacritics never clip.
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
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-micro font-medium leading-snug ${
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
