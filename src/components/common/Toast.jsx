import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';

export default function ToastViewport() {
  const { toasts, dismissToast, tr } = usePurposePay();

  if (!toasts.length) return null;

  const iconMap = {
    success: <CheckCircle2 className="w-4 h-4 text-liquidity-high shrink-0 mt-0.5" />,
    info: <Info className="w-4 h-4 text-sky-electric shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-4 h-4 text-liquidity-medium shrink-0 mt-0.5" />,
  };

  const borderMap = {
    success: 'border-liquidity-high/35',
    info: 'border-sky-electric/35',
    warning: 'border-liquidity-medium/35',
  };

  return (
    <div
      aria-live="polite"
      className="fixed top-16 sm:top-20 right-3 left-3 sm:left-auto sm:w-96 z-[75] flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto bg-[#13192B]/95 backdrop-blur-md border ${
            borderMap[toast.variant] || 'border-white/15'
          } rounded-2xl p-3.5 shadow-2xl flex items-start gap-3`}
        >
          {iconMap[toast.variant] || iconMap.success}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-ink-primary">
              {tr(toast.title, toast.titleBn)}
            </p>
            <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
              {tr(toast.message, toast.messageBn)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="p-1 rounded-lg text-ink-muted hover:text-ink-primary"
            aria-label={tr('Dismiss notification', 'বার্তা বন্ধ করুন')}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
