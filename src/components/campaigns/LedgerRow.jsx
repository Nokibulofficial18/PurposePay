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
    <div
      className={`p-3.5 sm:px-4 rounded-row transition-shadow hover:shadow-raised ${
        isDonation ? 'bg-positive-soft' : 'bg-negative-soft'
      }`}
    >
      <div className="flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-3">
        {/* Col 1-3: Entry Type & Timestamp */}
        <div className="lg:col-span-3 flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full bg-surface-card flex items-center justify-center shrink-0 ${
              isDonation ? 'text-positive' : 'text-negative'
            }`}
          >
            {isDonation ? (
              <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Badge variant={isDonation ? 'emerald' : 'rose'}>
                {isDonation
                  ? tr('DONATION IN', 'অনুদান জমা')
                  : tr('WITHDRAWAL OUT', 'অর্থ উত্তোলন')}
              </Badge>
            </div>
            <p className="text-caption text-ink num-tabular mt-1">
              {tr(entry.timestamp, entry.timestampBn)}
            </p>
            <p className="text-micro font-mono text-ink num-tabular break-all">{entry.txnId}</p>
          </div>
        </div>

        {/* Col 4-6: Actor & Method */}
        <div className="lg:col-span-3 min-w-0">
          <p className="text-body font-medium text-ink flex items-center gap-1.5 truncate">
            {entry.isAnonymous && <EyeOff className="w-3.5 h-3.5 text-ink shrink-0" aria-hidden="true" />}
            <span className="truncate">{tr(entry.actorName, entry.actorNameBn)}</span>
          </p>
          <p className="text-caption text-ink mt-0.5 truncate">
            {tr(entry.method, entry.methodBn)}
          </p>
        </div>

        {/* Col 7-10: Stated Reason & Status */}
        <div className="lg:col-span-4 min-w-0">
          <p className="text-caption text-ink leading-relaxed">
            {tr(entry.reason, entry.reasonBn)}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <span
              className={`inline-flex items-center gap-1 text-micro font-medium ${
                isDonation ? 'text-positive' : 'text-ink'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
        <div className="lg:col-span-2 flex items-center lg:flex-col lg:items-end justify-between gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-line">
          <span
            className={`text-amount num-tabular ${
              isDonation ? 'text-positive' : 'text-negative'
            }`}
          >
            {isDonation ? '+' : '-'}
            {fmtBDT(entry.amount)}
          </span>

          <button
            type="button"
            onClick={() => onInspectProof?.(entry)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-full bg-surface-card hover:shadow-raised text-micro font-mono font-medium text-ink transition-shadow num-tabular"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-brand-ink shrink-0" aria-hidden="true" />
            <span>{entry.proofCode}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
