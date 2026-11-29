import React from 'react';
import {
  Clock,
  BadgeCheck,
  Footprints,
  ArrowRight,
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
 * Easy-to-compare Agent Card:
 * 1. Row 1: Shop name (natural wrap for long Bengali names) + Distance
 * 2. Row 2: Address (area · landmark)
 * 3. Row 3: Estimated cash range, open status, and last update
 * 4. Bottom row (mt-auto): Supported providers + bottom-aligned Reserve Cash action across every grid row
 */
export default function AgentCard({
  agent,
  isSelected,
  isHighlighted = false,
  isReserving = false,
  assistanceMode = null,
  onSelect,
  onReserve,
}) {
  const { language, tr, bnNum, fmtBDT, isBn, activeReservation } = usePurposePay();

  const isReservedHere = assistanceMode
    ? assistanceMode.allocation?.status === 'RESERVED' &&
      assistanceMode.allocation?.reservation?.agent?.id === agent.id
    : activeReservation?.status === 'ACTIVE' && activeReservation?.agent?.id === agent.id;
  const activeHoldExpiresAt = assistanceMode
    ? isReservedHere
      ? assistanceMode.allocation.reservation.expiresAt
      : null
    : isReservedHere
    ? activeReservation.expiresAt
    : null;
  const { formatted: holdTimer, isExpired } = useCountdown(
    activeHoldExpiresAt,
    900,
    language
  );
  const hasLiveHoldHere = isReservedHere && !isExpired;
  const isRequestedHere =
    Boolean(assistanceMode) &&
    assistanceMode.allocation?.status === 'REQUESTED_AT_AGENT' &&
    assistanceMode.allocation?.pendingAgentRequest?.agent?.id === agent.id;
  const isAssistanceBlocked =
    Boolean(assistanceMode) &&
    ['AWAITING_RECIPIENT_CONFIRMATION', 'NEEDS_REVIEW', 'COLLECTED'].includes(
      assistanceMode.allocation?.status
    );

  return (
    <article
      id={`agent-card-${agent.id}`}
      data-agent-id={agent.id}
      data-selected={isSelected ? 'true' : 'false'}
      onClick={() => onSelect?.(agent, 'CARD')}
      tabIndex={0}
      aria-label={`${tr(agent.shopName, agent.shopNameBn)} — ${
        isBn ? `${bnNum(agent.distanceMeters)} মি.` : `${agent.distanceMeters}m`
      }`}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(agent, 'CARD');
        }
      }}
      className={`press-scale relative h-full flex flex-col overflow-hidden p-4 rounded-card bg-surface-card border cursor-pointer transition-colors duration-fast focus:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
        isSelected
          ? 'border-ink shadow-raised'
          : 'border-line shadow-card hover:border-line-strong'
      } ${isHighlighted ? 'ring-2 ring-brand' : ''}`}
    >
      {isSelected && (
        <span
          aria-hidden="true"
          className="absolute left-0 inset-y-4 w-1 rounded-r-full bg-brand"
        />
      )}

      {/* 1. First Row: Shop Name (natural wrap) + Distance */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-card-title text-ink leading-snug break-words min-w-0 flex-1">
          <span>{tr(agent.shopName, agent.shopNameBn)}</span>
          {agent.isVerified && (
            <BadgeCheck
              className="inline-block w-4 h-4 text-positive ml-1.5 -mt-0.5 align-middle shrink-0"
              aria-label={tr('Verified MFS Agent', 'ভেরিফায়েড এমএফএস এজেন্ট')}
            />
          )}
        </h3>

        <div className="text-right shrink-0 num-tabular">
          <span className="inline-flex items-center gap-1 text-caption font-semibold text-ink whitespace-nowrap">
            <Footprints className="w-3.5 h-3.5 text-brand-ink shrink-0" aria-hidden="true" />
            {isBn ? `${bnNum(agent.distanceMeters)} মি.` : `${agent.distanceMeters}m`}
          </span>
          <p className="text-micro text-ink-muted whitespace-nowrap">
            {isBn ? `${bnNum(agent.walkMinutes)} মিনিট হাঁটা` : `${agent.walkMinutes} min walk`}
          </p>
        </div>
      </div>

      {/* 2. Address */}
      <p className="mt-1.5 text-caption text-ink-muted leading-snug break-words">
        {tr(agent.area, agent.areaBn)} · {tr(agent.landmark, agent.landmarkBn)}
      </p>

      {/* 3. Estimated Cash Range ("May be available"), Open Status & Last Update */}
      <div
        className={`mt-3 rounded-row px-3.5 py-2.5 space-y-1.5 ${
          BAND_PILL[agent.liquidityBand] || BAND_PILL.LOW
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <LiquidityBadge band={agent.liquidityBand} showRange />
          {agent.isOpen && !hasLiveHoldHere && (
            <span className="text-[11px] font-medium text-ink/75">
              {tr('May be available', 'পাওয়া যেতে পারে')}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-micro sm:text-caption text-ink num-tabular">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full shrink-0 ${
                agent.isOpen ? 'bg-positive' : 'bg-ink-muted'
              }`}
            />
            {agent.isOpen ? tr('Open', 'খোলা') : tr('Closed', 'বন্ধ')}
          </span>
          <span className="inline-flex items-center gap-1 text-ink/85">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {tr(agent.freshness, agent.freshnessBn)}
          </span>
        </div>
      </div>

      {/* Reservation Checking Progress or Confirmed Hold Timer */}
      {isReserving && (
        <div className="mt-2.5 px-3.5 py-2 rounded-pill bg-brand-soft text-brand-ink text-caption font-medium flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          <span>
            {tr('Checking with demo agent...', 'ডেমো এজেন্টের কাছে যাচাই করা হচ্ছে...')}
          </span>
        </div>
      )}

      {!isReserving && hasLiveHoldHere && (
        <div className="mt-2.5 px-3.5 py-2 rounded-pill bg-surface-ink text-ink-inverse text-micro sm:text-caption font-medium flex items-center justify-between gap-2 num-tabular">
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <Clock className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
            <span className="truncate">
              {tr('Confirmed by demo agent', 'ডেমো এজেন্ট নিশ্চিত করেছেন')}
            </span>
          </span>
          <span className="font-semibold text-brand shrink-0">
            {tr(`${holdTimer} left`, `${holdTimer} বাকি`)}
          </span>
        </div>
      )}

      {/* 4. Bottom-Aligned Providers + Reserve Cash Action */}
      <div className="mt-auto pt-3 border-t border-line flex items-end justify-between gap-2">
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
          variant={
            hasLiveHoldHere || isRequestedHere
              ? 'sky'
              : agent.isOpen && !isAssistanceBlocked
              ? 'primary'
              : 'secondary'
          }
          size="sm"
          disabled={!agent.isOpen || isAssistanceBlocked}
          className="shrink-0"
          rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
          onClick={(e) => {
            e.stopPropagation();
            if (assistanceMode) {
              assistanceMode.onRequestPickup?.(agent);
            } else {
              onReserve?.(agent);
            }
          }}
        >
          {assistanceMode
            ? isRequestedHere
              ? tr('Awaiting agent', 'এজেন্টের অপেক্ষায়')
              : hasLiveHoldHere
              ? tr('Hold confirmed', 'হোল্ড নিশ্চিত')
              : !agent.isOpen
              ? tr('Closed', 'বন্ধ')
              : isAssistanceBlocked
              ? tr('Handover open', 'হস্তান্তর চলমান')
              : tr(
                  `Request ${fmtBDT(assistanceMode.allocation.amount)}`,
                  `${fmtBDT(assistanceMode.allocation.amount)} পিকআপ`
                )
            : hasLiveHoldHere
            ? tr('View hold code', 'হোল্ড কোড দেখুন')
            : agent.isOpen
            ? tr('Reserve cash', 'ক্যাশ রিজার্ভ')
            : tr('Closed', 'বন্ধ')}
        </Button>
      </div>
    </article>
  );
}
