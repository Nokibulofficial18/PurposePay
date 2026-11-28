import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  FileCheck2,
  ShieldCheck,
  ChevronDown,
  Copy,
} from 'lucide-react';
import Badge from '../common/Badge';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * In-place expandable Ledger Entry:
 * - Collapsed: leads with stated reason + right-aligned amount, then date & receipt code underneath.
 * - Expanded in place (220ms accordion): reveals TXN hash, settlement channel, guardian approval status, and full voucher trigger.
 */
export default function LedgerRow({ entry, onInspectProof }) {
  const { tr, fmtBDT, addToast } = usePurposePay();
  const [expanded, setExpanded] = useState(false);

  const isDonation = entry.type === 'DONATION';

  const handleCopyHash = (e) => {
    e.stopPropagation();
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(entry.txnId).catch(() => {});
    }
    addToast({
      title: 'Ledger Hash Copied',
      titleBn: 'লেজার হ্যাশ কপি হয়েছে',
      message: `${entry.txnId} copied to clipboard.`,
      messageBn: `${entry.txnId} ক্লিপবোর্ডে কপি হয়েছে।`,
      variant: 'info',
    });
  };

  return (
    <div
      className={`rounded-row overflow-hidden transition-shadow duration-fast ${
        isDonation ? 'bg-positive-soft' : 'bg-negative-soft'
      } ${expanded ? 'shadow-raised' : 'hover:shadow-card'}`}
    >
      {/* Summary Header (leads with Reason + Amount, then Date + Receipt) */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="press-scale w-full p-4 text-left flex items-start justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0">
          <span
            className={`w-10 h-10 rounded-full bg-surface-card flex items-center justify-center shrink-0 mt-0.5 ${
              isDonation ? 'text-positive' : 'text-negative'
            }`}
          >
            {isDonation ? (
              <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0 space-y-1">
            <p className="text-card-title text-ink leading-snug break-words">
              {tr(entry.reason, entry.reasonBn)}
            </p>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-caption text-ink/80 num-tabular">
              <span>{tr(entry.timestamp, entry.timestampBn)}</span>
              <span aria-hidden="true" className="opacity-40">•</span>
              <span>{tr(entry.actorName, entry.actorNameBn)}</span>
              <span aria-hidden="true" className="opacity-40">•</span>
              <span className="inline-flex items-center gap-1 font-mono text-micro px-2 py-0.5 rounded-full bg-surface-card/85 text-ink">
                <FileCheck2 className="w-3 h-3 text-brand-ink shrink-0" aria-hidden="true" />
                {entry.proofCode}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 pl-2">
          <div className="text-right">
            <span
              className={`text-amount num-tabular whitespace-nowrap block ${
                isDonation ? 'text-positive' : 'text-negative'
              }`}
            >
              {isDonation ? '+' : '−'}
              {fmtBDT(entry.amount)}
            </span>
            <span className="text-micro text-ink/75 font-medium">
              {isDonation ? tr('Donation', 'অনুদান') : tr('Spent', 'ব্যয়')}
            </span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-ink/75 transition-transform duration-state ease-out shrink-0 ${
              expanded ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {/* In-Place Expanded Proof, Hash & Approval Details */}
      <div className="collapse-grid" data-open={expanded}>
        <div className="collapse-inner">
          <div className="px-4 pb-4 pt-3 mx-4 mb-3 rounded-row bg-surface-card/90 space-y-2.5 text-caption">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-ink-muted">
                {tr('Ledger transaction hash', 'লেজার লেনদেন হ্যাশ')}
              </span>
              <button
                type="button"
                onClick={handleCopyHash}
                className="press-scale inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-full bg-surface-sunken hover:bg-brand-soft font-mono text-micro font-medium text-ink num-tabular"
              >
                <span>{entry.txnId}</span>
                <Copy className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-ink-muted">{tr('Channel', 'নিষ্পত্তির মাধ্যম')}</span>
              <span className="font-medium text-ink">{tr(entry.method, entry.methodBn)}</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-ink-muted">{tr('Proof document', 'প্রমাণপত্র')}</span>
              <span className="font-medium text-ink text-right">
                {tr(entry.proofTitle, entry.proofTitleBn)}
              </span>
            </div>

            <div className="pt-2 border-t border-line flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-micro font-semibold text-positive">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {tr(entry.status, entry.statusBn)}
                </span>
                {entry.guardianBadge && (
                  <Badge variant="purpose">
                    {tr(entry.guardianBadge, entry.guardianBadgeBn)}
                  </Badge>
                )}
              </div>

              {onInspectProof && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onInspectProof(entry);
                  }}
                  className="press-scale inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-btn bg-surface-ink text-ink-inverse text-micro font-medium"
                >
                  <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tr('Open voucher', 'পূর্ণ ভাউচার খুলুন')}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
