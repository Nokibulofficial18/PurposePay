import React from 'react';
import {
  Clock,
  BadgeCheck,
  Footprints,
  ArrowRight,
  Store,
  Loader2,
} from 'lucide-react';
import LiquidityBadge from './LiquidityBadge';
import Button from '../common/Button';
import { usePurposePay } from '../../context/PurposePayContext';
import { useCountdown } from '../../hooks/useCountdown';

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

/*
 * Scannable Agent Card:
 * - Agent name + distance/walk time on the top line
 * - Availability band + Open/Closed + last update in one clear strip
 * - Shows reservation locking progress or live hold timer when reserved
 */
export default function AgentCard({
  agent,
  isSelected,
  isReserving = false,
  onSelect,
  onReserve,
}) {
  const { language, tr, bnNum, isBn, activeReservation } = usePurposePay();

  const isReservedHere = activeReservation?.agent?.id === agent.id;
  const { formatted: holdTimer } = useCountdown(
    isReservedHere ? activeReservation.expiresAt : null,
    900,
    language
  );

  return (
    <div
      onClick={() => onSelect?.(agent, 'LIST')}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(agent, 'LIST');
        }
      }}
      className={`press-scale relative overflow-hidden p-4 rounded-card bg-surface-card cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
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

      {/* Top Row: Name + Distance */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-full bg-brand-soft text-brand-ink flex items-center justify-center shrink-0 mt-0.5"
          >
            <Store className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <h3 className="text-card-title text-ink leading-snug break-words">
                {tr(agent.shopName, agent.shopNameBn)}
              </h3>
              {agent.isVerified && (
                <BadgeCheck
                  className="w-4 h-4 text-positive shrink-0"
                  aria-label={tr('Verified MFS Agent', 'ভেরিফায়েড এমএফএস এজেন্ট')}
                />
              )}
            </div>
            <p className="text-caption text-ink-muted mt-0.5 leading-snug">
              {tr(agent.area, agent.areaBn)} · {tr(agent.landmark, agent.landmarkBn)}
            </p>
          </div>
        </div>

        <div className="text-right shrink-0 num-tabular">
          <span className="inline-flex items-center gap-1 text-caption font-semibold text-ink">
            <Footprints className="w-3.5 h-3.5 text-brand-ink shrink-0" aria-hidden="true" />
            {isBn ? `${bnNum(agent.distanceMeters)} মি.` : `${agent.distanceMeters}m`}
          </span>
          <p className="text-micro text-ink-muted">
            {isBn ? `${bnNum(agent.walkMinutes)} মিনিট হাঁটা` : `${agent.walkMinutes} min walk`}
          </p>
        </div>
      </div>

      {/* Availability Band + Open Status + Last Update */}
      <div
        className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-pill px-3.5 py-2.5 ${
          BAND_PILL[agent.liquidityBand] || BAND_PILL.LOW
        }`}
      >
        <LiquidityBadge band={agent.liquidityBand} showRange />
        <div className="flex items-center gap-2 text-micro sm:text-caption text-ink num-tabular">
          <span className="font-semibold">
            {agent.isOpen ? tr('Open', 'খোলা') : tr('Closed', 'বন্ধ')}
          </span>
          <span aria-hidden="true" className="opacity-40">•</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {tr(agent.freshness, agent.freshnessBn)}
          </span>
        </div>
      </div>

      {/* Reservation Locking Progress or Live Hold Timer on Card */}
      {isReserving && (
        <div className="mt-2.5 px-3.5 py-2 rounded-pill bg-brand-soft text-brand-ink text-caption font-medium flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          <span>{tr('Locking 15-minute cash hold...', '১৫ মিনিটের ক্যাশ হোল্ড লক হচ্ছে...')}</span>
        </div>
      )}

      {!isReserving && isReservedHere && (
        <div className="mt-2.5 px-3.5 py-2 rounded-pill bg-surface-ink text-ink-inverse text-caption font-medium flex items-center justify-between gap-2 num-tabular">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
            {tr('Cash reserved', 'ক্যাশ রিজার্ভকৃত')}
          </span>
          <span className="font-semibold text-brand">
            {tr(`${holdTimer} left`, `${holdTimer} বাকি`)}
          </span>
        </div>
      )}

      {/* Rails + Primary Reservation Action */}
      <div className="mt-3 pt-3 border-t border-line flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {agent.supportedRails.map((rail) => (
            <span
              key={rail}
              className="px-2.5 py-0.5 rounded-full text-micro font-medium bg-surface-sunken text-ink-muted"
            >
              {isBn ? RAIL_BN[rail] || rail : rail}
            </span>
          ))}
        </div>

        <Button
          variant={isReservedHere ? 'sky' : agent.isOpen ? 'primary' : 'secondary'}
          size="sm"
          disabled={!agent.isOpen}
          className="shrink-0"
          rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
          onClick={(e) => {
            e.stopPropagation();
            onReserve?.(agent);
          }}
        >
          {isReservedHere
            ? tr('View hold QR', 'হোল্ড কিউআর')
            : agent.isOpen
            ? tr('Reserve cash', 'ক্যাশ রিজার্ভ')
            : tr('Closed', 'বন্ধ')}
        </Button>
      </div>
    </div>
  );
}
