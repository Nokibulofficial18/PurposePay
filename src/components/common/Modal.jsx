import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

/*
 * Mobile-first Sheet / Desktop Dialog:
 * - Mobile (<640px): bottom sheet using max-h-[88dvh], bottom safe-area inset, overscroll-contain,
 *   and touch drag-down-to-dismiss on the top sheet handle / header.
 * - Desktop (>=640px): centered dialog.
 * - Restores scroll position and trigger focus on close.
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
  const dragStartYRef = useRef(null);
  const [dragOffset, setDragOffset] = useState(0);

  useEffect(() => {
    if (!isOpen) return undefined;
    setDragOffset(0);

    triggerRef.current = document.activeElement;
    const savedScrollY = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);

    const timer = requestAnimationFrame(() => {
      const closeBtn = dialogRef.current?.querySelector('[data-modal-close]');
      closeBtn?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(timer);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      if (Math.abs(window.scrollY - savedScrollY) > 1) {
        window.scrollTo({ top: savedScrollY, behavior: 'instant' });
      }
      if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
        requestAnimationFrame(() => {
          triggerRef.current?.focus({ preventScroll: true });
        });
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTouchStart = (e) => {
    if (e.touches?.length === 1) {
      dragStartYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e) => {
    if (dragStartYRef.current === null || !e.touches?.length) return;
    const delta = e.touches[0].clientY - dragStartYRef.current;
    if (delta > 0) {
      setDragOffset(delta);
    }
  };

  const handleTouchEnd = () => {
    if (dragOffset > 72) {
      setDragOffset(0);
      dragStartYRef.current = null;
      onClose?.();
      return;
    }
    setDragOffset(0);
    dragStartYRef.current = null;
  };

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
        style={dragOffset > 0 ? { transform: `translateY(${dragOffset}px)` } : undefined}
        className={`w-full ${maxWidth} bg-surface-canvas text-ink shadow-raised rounded-t-sheet sm:rounded-sheet max-h-[88dvh] sm:max-h-[90vh] flex flex-col overflow-hidden overscroll-contain ${
          dragOffset > 0 ? '' : 'animate-sheet-up sm:animate-dialog-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Touch drag-to-dismiss zone on mobile bottom sheet */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="shrink-0 touch-none sm:touch-auto"
        >
          <div className="sm:hidden pt-2.5 pb-1 flex justify-center" aria-hidden="true">
            <span className="w-11 h-1.5 rounded-full bg-ink/20" />
          </div>

          <div className="flex items-start justify-between gap-3 px-4 sm:px-6 pt-2.5 sm:pt-5 pb-3">
            <div className="min-w-0">
              {title && <h3 className="text-title text-ink leading-snug">{title}</h3>}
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
        </div>

        <div className="px-4 sm:px-6 pb-safe-sheet sm:pb-6 pt-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </div>
    </div>
  );
}
