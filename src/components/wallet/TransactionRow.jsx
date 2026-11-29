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
 * Quiet statement-style activity row:
 * - Counterparty first, secondary category text ("Personal", "Purpose", or "Cash out") with 16px line icon.
 * - Right-aligned signed ৳ amount in tabular figures; long IDs, notes, and voucher details stay inside the receipt.
 */
export default function TransactionRow({
  transaction,
  onSelect,
  divided = false,
  selected = false,
  showDate = true,
}) {
  const { tr, fmtBDT } = usePurposePay();

  const isIncoming = transaction.direction === 'IN';
  const isPurpose = transaction.walletType === 'PURPOSE';
  const isCashOut = transaction.type === 'CASH_OUT';

  const categoryLabel = isPurpose
    ? tr('Purpose', 'পারপাস')
    : isCashOut
    ? tr('Cash out', 'ক্যাশ আউট')
    : tr('Personal', 'পার্সোনাল');

  const Icon = isPurpose
    ? HeartHandshake
    : isCashOut
    ? Banknote
    : isIncoming
    ? ArrowDownLeft
    : ArrowUpRight;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(transaction)}
      aria-current={selected ? 'true' : undefined}
      className={`press-scale w-full text-left flex items-center justify-between gap-3 min-h-[56px] py-3 px-4 transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink group ${
        selected
          ? 'bg-surface-sunken'
          : divided
          ? 'bg-surface-card hover:bg-surface-canvas/80'
          : 'rounded-row bg-surface-card border border-line hover:bg-surface-canvas/80'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`w-8 h-8 rounded-btn flex items-center justify-center shrink-0 border ${
            isPurpose
              ? 'bg-brand-soft text-brand-ink border-brand/15'
              : isIncoming
              ? 'bg-positive-soft text-positive border-positive/15'
              : 'bg-surface-sunken text-ink-muted border-line'
          }`}
        >
          <Icon className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
        </span>

        <div className="min-w-0">
          <p className="text-card-title text-ink leading-snug truncate">
            {tr(transaction.counterparty, transaction.counterpartyBn)}
          </p>
          <p className="text-micro text-ink-muted leading-snug mt-0.5 flex items-center gap-1.5 flex-wrap">
            <span>{categoryLabel}</span>
            {showDate && (
              <>
                <span aria-hidden="true">·</span>
                <span className="num-tabular">
                  {tr(transaction.timestamp, transaction.timestampBn)}
                </span>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 pl-2">
        <span
          className={`text-amount num-tabular text-right whitespace-nowrap ${
            isIncoming ? 'text-positive' : isPurpose ? 'text-brand-ink' : 'text-ink'
          }`}
        >
          {isIncoming ? '+' : '−'}
          {fmtBDT(transaction.amount)}
        </span>
        <ChevronRight
          className={`w-4 h-4 shrink-0 transition-transform duration-fast ${
            selected
              ? 'text-ink translate-x-0.5'
              : 'text-ink-subtle group-hover:text-ink group-hover:translate-x-0.5'
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
