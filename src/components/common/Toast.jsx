import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';

export default function ToastViewport() {
  const { toasts, dismissToast, tr } = usePurposePay();

  if (!toasts.length) return null;

  const iconMap = {
    success: <CheckCircle2 className="w-4 h-4 text-positive shrink-0 mt-0.5" />,
    info: <Info className="w-4 h-4 text-ink shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-4 h-4 text-caution shrink-0 mt-0.5" />,
  };

  const accentMap = {
    success: 'bg-positive-soft',
    info: 'bg-surface-sunken',
    warning: 'bg-caution-soft',
  };

  return (
    <div
      aria-live="polite"
      className="fixed top-16 sm:top-20 right-3 left-3 sm:left-auto sm:w-96 z-[75] flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-surface-card text-ink rounded-card p-3.5 shadow-raised flex items-start gap-3"
        >
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              accentMap[toast.variant] || accentMap.success
            }`}
          >
            {iconMap[toast.variant] || iconMap.success}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-body font-medium text-ink">
              {tr(toast.title, toast.titleBn)}
            </p>
            <p className="text-caption text-ink-muted mt-0.5">
              {tr(toast.message, toast.messageBn)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface-sunken"
            aria-label={tr('Dismiss notification', 'বার্তা বন্ধ করুন')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
