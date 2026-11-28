import React from 'react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  HeartHandshake,
  Banknote,
  ChevronRight,
} from 'lucide-react';
import Badge from '../common/Badge';
import { formatBDT } from '../../utils/formatters';

export default function TransactionRow({ transaction, onSelect }) {
  const isIncoming = transaction.direction === 'IN';
  const isPurpose = transaction.walletType === 'PURPOSE';
  const isCashOut = transaction.type === 'CASH_OUT';

  const renderIcon = () => {
    if (isPurpose) {
      return (
        <div className="w-10 h-10 rounded-xl bg-purpose/15 border border-purpose/35 shadow-specular text-purpose-light flex items-center justify-center shrink-0">
          <HeartHandshake className="w-4 h-4" />
        </div>
      );
    }
    if (isCashOut) {
      return (
        <div className="w-10 h-10 rounded-xl bg-sky-electric/15 border border-sky-electric/35 shadow-specular text-sky-electric flex items-center justify-center shrink-0">
          <Banknote className="w-4 h-4" />
        </div>
      );
    }
    if (isIncoming) {
      return (
        <div className="w-10 h-10 rounded-xl bg-liquidity-high/15 border border-liquidity-high/35 shadow-specular text-liquidity-high flex items-center justify-center shrink-0">
          <ArrowDownLeft className="w-4 h-4" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 shadow-specular text-ink-primary flex items-center justify-center shrink-0">
        <ArrowUpRight className="w-4 h-4" />
      </div>
    );
  };

  return (
    <button
      type="button"
      onClick={() => onSelect?.(transaction)}
      className="w-full text-left p-3.5 sm:px-4 rounded-2xl bg-canvas/65 hover:bg-card-hover border border-white/[0.06] hover:border-white/15 transition-all duration-150 flex items-center justify-between gap-3 group"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        {renderIcon()}
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-ink-primary truncate">
              {transaction.counterparty}
            </span>
            <Badge variant={isPurpose ? 'purpose' : isCashOut ? 'sky' : 'neutral'}>
              {isPurpose ? 'Purpose Wallet' : isCashOut ? 'Agent Cash-Out' : 'Personal'}
            </Badge>
          </div>
          <p className="text-xs text-ink-muted truncate mt-0.5">{transaction.note}</p>
          <div className="flex items-center gap-2 text-[11px] text-ink-subtle num-tabular mt-1">
            <span>{transaction.timestamp}</span>
            <span className="opacity-40">•</span>
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] text-ink-muted">
              {transaction.txnId}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <div className="text-right">
          <p
            className={`text-sm sm:text-base font-extrabold num-tabular ${
              isIncoming
                ? 'text-liquidity-high'
                : isPurpose
                ? 'text-purpose-light'
                : 'text-ink-primary'
            }`}
          >
            {isIncoming ? '+' : '-'}
            {formatBDT(transaction.amount)}
          </p>
          <p className="text-[10px] font-semibold text-sky-electric/80 group-hover:text-sky-electric">
            View Voucher
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-ink-subtle group-hover:text-ink-primary group-hover:translate-x-0.5 transition-all" />
      </div>
    </button>
  );
}
