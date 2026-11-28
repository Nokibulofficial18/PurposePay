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
    <div className="py-12 px-4 text-center rounded-card bg-surface-card border border-dashed border-line-strong flex flex-col items-center justify-center">
      {icon && (
        <div className="w-12 h-12 rounded-full bg-surface-sunken flex items-center justify-center text-ink-muted mb-3">
          {icon}
        </div>
      )}
      <h4 className="text-card-title text-ink">{title}</h4>
      <p className="text-caption text-ink-muted max-w-sm mt-1">{description}</p>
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
