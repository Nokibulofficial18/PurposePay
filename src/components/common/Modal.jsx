import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/*
 * Responsive Sheet / Dialog:
 * - Mobile (<640px): opens as a bottom sheet (animate-sheet-up) with handle bar.
 * - Desktop (>=640px): opens as a centered dialog (animate-dialog-in).
 * - Preserves scroll position and restores keyboard focus to the triggering element on close.
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}) {
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    triggerRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);

    // Move focus to close button on open without scrolling the page
    const timer = requestAnimationFrame(() => {
      const closeBtn = dialogRef.current?.querySelector('[data-modal-close]');
      closeBtn?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(timer);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
        requestAnimationFrame(() => {
          triggerRef.current?.focus({ preventScroll: true });
        });
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={typeof title === 'string' ? title : undefined}
    >
      <div
        ref={dialogRef}
        className={`w-full ${maxWidth} bg-surface-canvas text-ink shadow-raised rounded-t-sheet sm:rounded-sheet max-h-[90vh] flex flex-col overflow-hidden animate-sheet-up sm:animate-dialog-in`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile bottom-sheet handle indicator */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-ink/20" />
        </div>

        <div className="flex items-start justify-between gap-3 px-5 sm:px-6 pt-3 sm:pt-5 pb-3 shrink-0">
          <div className="min-w-0">
            {title && <h3 className="text-title text-ink">{title}</h3>}
            {subtitle && <p className="text-caption text-ink-muted mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            data-modal-close
            onClick={onClose}
            aria-label="Close dialog"
            className="press-scale w-11 h-11 shrink-0 rounded-full bg-surface-card hover:bg-surface-sunken text-ink flex items-center justify-center shadow-card"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 pb-6 pt-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
