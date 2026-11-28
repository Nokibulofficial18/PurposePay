import React from 'react';
import { Sparkles } from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';

export default function DemoBanner({ label, labelBn, compact = false, className = '' }) {
  const { t, isBn } = usePurposePay();

  const text = isBn
    ? labelBn || t('demoBadge')
    : label || t('demoBadge');

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide bg-amber-500/10 text-amber-300 border border-amber-400/25 ${className}`}
      >
        <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
        <span className="truncate">{text}</span>
      </span>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium bg-amber-500/[0.08] text-amber-200/90 border border-amber-400/20 ${className}`}
    >
      <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>{text}</span>
    </div>
  );
}
