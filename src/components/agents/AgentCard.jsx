import React from 'react';
import {
  MapPin,
  Clock,
  Star,
  BadgeCheck,
  Footprints,
  ArrowRight,
} from 'lucide-react';
import LiquidityBadge from './LiquidityBadge';
import Button from '../common/Button';
import { usePurposePay } from '../../context/PurposePayContext';

const RAIL_BN = {
  bKash: 'বিকাশ',
  Nagad: 'নগদ',
  Rocket: 'রকেট',
  Upay: 'উপায়',
};

export default function AgentCard({ agent, isSelected, onSelect, onReserve }) {
  const { tr, bnNum, isBn } = usePurposePay();

  return (
    <div
      onClick={() => onSelect?.(agent)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(agent);
        }
      }}
      className={`relative overflow-hidden p-4 rounded-2xl border transition-all duration-150 cursor-pointer ${
        isSelected
          ? 'bg-[#1B243B] border-sky-electric/55 shadow-sky-glow'
          : 'surface-elevated hover:bg-card-hover hover:border-white/15'
      }`}
    >
      {isSelected && (
        <span
          aria-hidden="true"
          className="absolute left-0 inset-y-3 w-1 rounded-r-full bg-sky-electric shadow-[0_0_10px_#38BDF8]"
        />
      )}

      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="text-sm font-extrabold tracking-tight text-ink-primary truncate">
              {tr(agent.shopName, agent.shopNameBn)}
            </h3>
            {agent.isVerified && (
              <BadgeCheck
                className="w-4 h-4 text-liquidity-high shrink-0"
                aria-label={tr('Verified MFS Agent', 'ভেরিফায়েড এমএফএস এজেন্ট')}
              />
            )}
          </div>
          <p className="text-xs text-ink-muted flex items-center gap-1 mt-0.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-sky-electric shrink-0" />
            <span className="truncate">
              {tr(agent.area, agent.areaBn)} — {tr(agent.landmark, agent.landmarkBn)}
            </span>
          </p>
        </div>

        <span
          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shrink-0 border ${
            agent.isOpen
              ? 'bg-liquidity-high/10 text-liquidity-high border-liquidity-high/25'
              : 'bg-white/[0.05] text-ink-muted border-white/10'
          }`}
        >
          {agent.isOpen ? tr('Open Now', 'এখন খোলা') : tr('Closed', 'বন্ধ')}
        </span>
      </div>

      {/* Liquidity Band & Mandatory Freshness Stamp */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <LiquidityBadge band={agent.liquidityBand} showRange />
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-canvas/60 border border-white/[0.06] text-[11px] text-ink-muted num-tabular">
          <Clock className="w-3 h-3 text-sky-electric" />
          <span>{tr(agent.freshness, agent.freshnessBn)}</span>
        </span>
      </div>

      {/* Supported MFS Rails Pills */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {agent.supportedRails.map((rail) => (
          <span
            key={rail}
            className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white/[0.04] text-ink-muted border border-white/[0.06]"
          >
            {isBn ? RAIL_BN[rail] || rail : rail}
          </span>
        ))}
      </div>

      {/* Metrics Footer */}
      <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs text-ink-muted num-tabular">
          <span className="inline-flex items-center gap-1 text-ink-primary font-bold">
            <Footprints className="w-3.5 h-3.5 text-purpose-light" />
            {isBn
              ? `${bnNum(agent.distanceMeters)} মি. (${bnNum(agent.walkMinutes)} মিনিট)`
              : `${agent.distanceMeters}m (${agent.walkMinutes} min)`}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            {bnNum(agent.rating)}
          </span>
        </div>

        <Button
          variant={agent.isOpen ? 'sky' : 'secondary'}
          size="xs"
          disabled={!agent.isOpen}
          rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
          onClick={(e) => {
            e.stopPropagation();
            onReserve?.(agent);
          }}
        >
          {agent.isOpen ? tr('Reserve Cash', 'ক্যাশ রিজার্ভ') : tr('Closed', 'বন্ধ')}
        </Button>
      </div>
    </div>
  );
}
