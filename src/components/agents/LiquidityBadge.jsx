import React from 'react';
import { getLiquidityBandMeta } from '../../utils/formatters';
import { usePurposePay } from '../../context/PurposePayContext';

export default function LiquidityBadge({ band = 'HIGH', showRange = true, size = 'md' }) {
  const { language } = usePurposePay();
  const meta = getLiquidityBandMeta(band, language);
  const activeBars = band === 'HIGH' ? 3 : band === 'MEDIUM' ? 2 : 1;

  const sizeClass =
    size === 'sm'
      ? 'px-2 py-0.5 text-[10px]'
      : 'px-2.5 py-1 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-bold tracking-wide border num-tabular ${meta.badgeClass} ${sizeClass}`}
    >
      <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            style={{ height: `${bar * 3 + 3}px` }}
            className={`w-[2.5px] rounded-full ${
              bar <= activeBars ? meta.dotClass : 'bg-white/20'
            }`}
          />
        ))}
      </span>
      <span>{meta.bandDisplay}</span>
      {showRange && (
        <>
          <span className="opacity-40">•</span>
          <span>{meta.rangeText}</span>
        </>
      )}
    </span>
  );
}
