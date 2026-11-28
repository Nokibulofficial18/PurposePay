import React from 'react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  HeartHandshake,
  Banknote,
  ChevronRight,
} from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Chronological activity row:
 * - Left: icon, counterparty name + clear transaction direction, date underneath.
 * - Right: right-aligned tabular amount + subtle chevron.
 * - Transaction IDs and voucher details live inside ReceiptModal when selected.
 */
export default function TransactionRow({ transaction, onSelect, divided = false }) {
  const { tr, fmtBDT } = usePurposePay();

  const isIncoming = transaction.direction === 'IN';
  const isPurpose = transaction.walletType === 'PURPOSE';
  const isCashOut = transaction.type === 'CASH_OUT';

  const directionLabel = isPurpose
    ? tr(
        `Campaign donation · ${transaction.campaignTitle || 'Purpose campaign'}`,
        `ক্যাম্পেইন অনুদান · ${transaction.campaignTitleBn || transaction.campaignTitle || 'পারপাস ক্যাম্পেইন'}`
      )
    : isCashOut
    ? tr('Cash out · Agent counter', 'ক্যাশ আউট · এজেন্ট কাউন্টার')
    : isIncoming
    ? tr('Received · Personal wallet', 'প্রাপ্তি · পার্সোনাল ওয়ালেট')
    : tr('Sent · Personal wallet', 'প্রেরিত · পার্সোনাল ওয়ালেট');

  const renderIcon = () => {
    if (isPurpose) {
      return (
        <div className="w-10 h-10 rounded-full bg-brand-soft text-brand-ink flex items-center justify-center shrink-0">
          <HeartHandshake className="w-4 h-4" aria-hidden="true" />
        </div>
      );
    }
    if (isCashOut) {
      return (
        <div className="w-10 h-10 rounded-full bg-surface-sunken text-ink flex items-center justify-center shrink-0">
          <Banknote className="w-4 h-4" aria-hidden="true" />
        </div>
      );
    }
    if (isIncoming) {
      return (
        <div className="w-10 h-10 rounded-full bg-positive-soft text-positive flex items-center justify-center shrink-0">
          <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-full bg-surface-sunken text-ink flex items-center justify-center shrink-0">
        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
      </div>
    );
  };

  return (
    <button
      type="button"
      onClick={() => onSelect?.(transaction)}
      className={`press-scale w-full text-left flex items-center justify-between gap-3 py-3.5 px-4 sm:px-5 transition-colors hover:bg-surface-sunken/70 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink group ${
        divided ? '' : 'rounded-row bg-surface-card shadow-card'
      }`}
    >
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        {renderIcon()}
        <div className="min-w-0">
          <p className="text-card-title text-ink leading-snug break-words">
            {tr(transaction.counterparty, transaction.counterpartyBn)}
          </p>
          <p className="text-caption text-ink-muted leading-snug mt-0.5">
            {directionLabel}
          </p>
          <p className="text-micro sm:text-caption text-ink-muted/90 num-tabular mt-0.5">
            {tr(transaction.timestamp, transaction.timestampBn)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 pl-2">
        <span
          className={`text-amount num-tabular text-right whitespace-nowrap ${
            isIncoming
              ? 'text-positive'
              : isPurpose
              ? 'text-brand-ink'
              : 'text-ink'
          }`}
        >
          {isIncoming ? '+' : '−'}
          {fmtBDT(transaction.amount)}
        </span>
        <ChevronRight
          className="w-4 h-4 text-ink-muted group-hover:text-ink group-hover:translate-x-0.5 transition-transform shrink-0"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
