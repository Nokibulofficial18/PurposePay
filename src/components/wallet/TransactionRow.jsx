import React from 'react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  HeartHandshake,
  Banknote,
  ChevronRight,
} from 'lucide-react';
import Badge from '../common/Badge';
import Card from '../common/Card';
import { usePurposePay } from '../../context/PurposePayContext';

export default function TransactionRow({ transaction, onSelect }) {
  const { tr, fmtBDT } = usePurposePay();

  const isIncoming = transaction.direction === 'IN';
  const isPurpose = transaction.walletType === 'PURPOSE';
  const isCashOut = transaction.type === 'CASH_OUT';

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
      className="w-full text-left rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink group"
    >
      <Card interactive padding="p-4" className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3.5 min-w-0">
        {renderIcon()}
        <div className="min-w-0">
          <div className="flex items-center gap-x-2 gap-y-1 flex-wrap">
            <span className="text-body font-medium text-ink truncate">
              {tr(transaction.counterparty, transaction.counterpartyBn)}
            </span>
            <Badge variant={isPurpose ? 'purpose' : isCashOut ? 'sky' : 'neutral'}>
              {isPurpose
                ? tr('Purpose Wallet', 'পারপাস ওয়ালেট')
                : isCashOut
                ? tr('Agent Cash-Out', 'এজেন্ট ক্যাশ-আউট')
                : tr('Personal', 'পার্সোনাল')}
            </Badge>
          </div>
          <p className="text-caption text-ink-muted truncate mt-0.5">
            {tr(transaction.note, transaction.noteBn)}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-ink-muted num-tabular mt-1">
            <span className="whitespace-nowrap">{tr(transaction.timestamp, transaction.timestampBn)}</span>
            <span className="opacity-40" aria-hidden="true">•</span>
            <span className="font-mono text-micro whitespace-nowrap px-1.5 py-0.5 rounded-md bg-surface-sunken text-ink-muted">
              {transaction.txnId}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <div className="text-right">
          <p
            className={`text-amount num-tabular ${
              isIncoming
                ? 'text-positive'
                : isPurpose
                ? 'text-brand-ink'
                : 'text-ink'
            }`}
          >
            {isIncoming ? '+' : '-'}
            {fmtBDT(transaction.amount)}
          </p>
          <p className="text-micro font-medium text-brand-ink group-hover:underline">
            {tr('View Voucher', 'ভাউচার দেখুন')}
          </p>
        </div>
        <ChevronRight
          className="w-4 h-4 text-ink group-hover:translate-x-0.5 transition-transform"
          aria-hidden="true"
        />
      </div>
      </Card>
    </button>
  );
}
