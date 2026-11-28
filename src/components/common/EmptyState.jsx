import React from 'react';
import Button from './Button';

export default function EmptyState({
  icon,
  title = 'No results found',
  description = 'Try adjusting your filters or search query.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="py-12 px-4 text-center rounded-2xl bg-canvas/50 border border-dashed border-white/10 flex flex-col items-center justify-center">
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-ink-muted mb-3">
          {icon}
        </div>
      )}
      <h4 className="text-sm font-bold text-ink-primary">{title}</h4>
      <p className="text-xs text-ink-muted max-w-sm mt-1 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
