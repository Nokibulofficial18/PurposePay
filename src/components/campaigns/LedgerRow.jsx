import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  FileCheck2,
  ShieldCheck,
  EyeOff,
} from 'lucide-react';
import Badge from '../common/Badge';
import { usePurposePay } from '../../context/PurposePayContext';

export default function LedgerRow({ entry, onInspectProof }) {
  const { tr, fmtBDT } = usePurposePay();
  const isDonation = entry.type === 'DONATION';

  return (
    <div className="relative overflow-hidden p-4 sm:px-5 rounded-2xl surface-elevated hover:bg-card-hover hover:border-white/15 transition-all">
      <span
        aria-hidden="true"
        className={`absolute left-0 inset-y-3 w-1 rounded-r-full ${
          isDonation ? 'bg-liquidity-high/75' : 'bg-sky-electric/80'
        }`}
      />

      <div className="flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-3">
        {/* Col 1-3: Entry Type & Timestamp */}
        <div className="lg:col-span-3 flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border shadow-specular ${
              isDonation
                ? 'bg-liquidity-high/15 border-liquidity-high/35 text-liquidity-high'
                : 'bg-sky-electric/15 border-sky-electric/35 text-sky-electric'
            }`}
          >
            {isDonation ? (
              <ArrowDownLeft className="w-4 h-4" />
            ) : (
              <ArrowUpRight className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Badge variant={isDonation ? 'emerald' : 'sky'}>
                {isDonation
                  ? tr('DONATION IN', 'অনুদান জমা')
                  : tr('WITHDRAWAL OUT', 'অর্থ উত্তোলন')}
              </Badge>
            </div>
            <p className="text-[11px] text-ink-muted num-tabular mt-1">
              {tr(entry.timestamp, entry.timestampBn)}
            </p>
            <p className="text-[10px] font-mono text-ink-subtle num-tabular">{entry.txnId}</p>
          </div>
        </div>

        {/* Col 4-6: Actor & Method */}
        <div className="lg:col-span-3 min-w-0">
          <p className="text-xs sm:text-sm font-bold text-ink-primary flex items-center gap-1.5 truncate">
            {entry.isAnonymous && <EyeOff className="w-3.5 h-3.5 text-ink-muted shrink-0" />}
            <span className="truncate">{tr(entry.actorName, entry.actorNameBn)}</span>
          </p>
          <p className="text-[11px] text-ink-muted mt-0.5 truncate">
            {tr(entry.method, entry.methodBn)}
          </p>
        </div>

        {/* Col 7-10: Stated Reason & Status */}
        <div className="lg:col-span-4 min-w-0">
          <p className="text-xs text-ink-primary leading-relaxed">
            {tr(entry.reason, entry.reasonBn)}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-liquidity-high">
              <ShieldCheck className="w-3.5 h-3.5" />
              {tr(entry.status, entry.statusBn)}
            </span>
            {entry.guardianBadge && (
              <Badge variant="purpose">
                {tr(entry.guardianBadge, entry.guardianBadgeBn)}
              </Badge>
            )}
          </div>
        </div>

        {/* Col 11-12: Amount & Proof Voucher Button */}
        <div className="lg:col-span-2 flex items-center lg:flex-col lg:items-end justify-between gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/[0.06]">
          <span
            className={`text-base sm:text-lg font-extrabold num-tabular ${
              isDonation ? 'text-liquidity-high' : 'text-sky-electric'
            }`}
          >
            {isDonation ? '+' : '-'}
            {fmtBDT(entry.amount)}
          </span>

          <button
            type="button"
            onClick={() => onInspectProof?.(entry)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-canvas/80 hover:bg-white/[0.1] border border-white/10 text-[11px] font-mono font-semibold text-ink-primary transition-colors num-tabular"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-purpose-light" />
            <span>{entry.proofCode}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
