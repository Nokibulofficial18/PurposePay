import React from 'react';
import { Sparkles } from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';

export default function DemoBanner({ label, labelBn, compact = false, className = '' }) {
  const { t, isBn } = usePurposePay();

  const text = isBn ? labelBn || t('demoBadge') : label || t('demoBadge');

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-micro font-medium bg-caution-soft text-caution ${className}`}
      >
        <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{text}</span>
      </span>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-pill text-caption font-medium bg-caution-soft text-caution ${className}`}
    >
      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
