import React from 'react';
import {
  MapPin,
  Clock,
  Star,
  BadgeCheck,
  Footprints,
  ArrowRight,
  Store,
} from 'lucide-react';
import LiquidityBadge from './LiquidityBadge';
import Button from '../common/Button';
import { usePurposePay } from '../../context/PurposePayContext';

// Status summary pill tint per liquidity band (HIGH = positive, MEDIUM = caution, LOW = negative)
const BAND_PILL = {
  HIGH: 'bg-positive-soft',
  MEDIUM: 'bg-caution-soft',
  LOW: 'bg-negative-soft',
};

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
      className={`relative overflow-hidden p-4 rounded-card bg-surface-card cursor-pointer transition-shadow duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
        isSelected
          ? 'shadow-raised ring-2 ring-surface-ink'
          : 'shadow-card hover:shadow-raised'
      }`}
    >
      {isSelected && (
        <span
          aria-hidden="true"
          className="absolute left-0 inset-y-4 w-1 rounded-r-full bg-brand"
        />
      )}

      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-full bg-brand-soft text-brand-ink flex items-center justify-center shrink-0"
          >
            <Store className="w-5 h-5" />
          </span>
          <div className="min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="text-card-title text-ink truncate">
              {tr(agent.shopName, agent.shopNameBn)}
            </h3>
            {agent.isVerified && (
              <BadgeCheck
                className="w-4 h-4 text-positive shrink-0"
                aria-label={tr('Verified MFS Agent', 'ভেরিফায়েড এমএফএস এজেন্ট')}
              />
            )}
          </div>
          <p className="text-caption text-ink-muted flex items-center gap-1 mt-0.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-ink-subtle shrink-0" aria-hidden="true" />
            <span className="truncate">
              {tr(agent.area, agent.areaBn)} — {tr(agent.landmark, agent.landmarkBn)}
            </span>
          </p>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-micro font-medium whitespace-nowrap shrink-0 ${
            agent.isOpen
              ? 'bg-positive-soft text-positive'
              : 'bg-settled-soft text-settled'
          }`}
        >
          {agent.isOpen ? tr('Open Now', 'এখন খোলা') : tr('Closed', 'বন্ধ')}
        </span>
      </div>

      {/* Liquidity Band & Mandatory Freshness Stamp */}
      <div
        className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-pill px-3.5 py-2.5 ${
          BAND_PILL[agent.liquidityBand] || BAND_PILL.LOW
        }`}
      >
        <LiquidityBadge band={agent.liquidityBand} showRange />
        <span className="inline-flex items-center gap-1 text-caption text-ink num-tabular">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{tr(agent.freshness, agent.freshnessBn)}</span>
        </span>
      </div>

      {/* Supported MFS Rails Pills */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {agent.supportedRails.map((rail) => (
          <span
            key={rail}
            className="px-2.5 py-1 rounded-full text-micro font-medium bg-surface-sunken text-ink-muted"
          >
            {isBn ? RAIL_BN[rail] || rail : rail}
          </span>
        ))}
      </div>

      {/* Metrics Footer */}
      <div className="mt-3 pt-3 border-t border-line flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-caption text-ink-muted num-tabular min-w-0">
          <span className="inline-flex items-center gap-1 text-ink font-semibold">
            <Footprints className="w-3.5 h-3.5 text-brand-ink shrink-0" aria-hidden="true" />
            {isBn
              ? `${bnNum(agent.distanceMeters)} মি. (${bnNum(agent.walkMinutes)} মিনিট)`
              : `${agent.distanceMeters}m (${agent.walkMinutes} min)`}
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <Star className="w-3.5 h-3.5 text-brand fill-brand shrink-0" aria-hidden="true" />
            {bnNum(agent.rating)}
          </span>
        </div>

        <Button
          variant={agent.isOpen ? 'primary' : 'secondary'}
          size="md"
          disabled={!agent.isOpen}
          className="shrink-0"
          rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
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
