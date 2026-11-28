import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Share2,
  ShieldCheck,
  FileSpreadsheet,
} from 'lucide-react';
import Modal from '../common/Modal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { formatBDT } from '../../utils/formatters';
import { usePurposePay } from '../../context/PurposePayContext';

export default function ReceiptModal({ transaction, isOpen, onClose }) {
  const { addToast } = usePurposePay();

  if (!transaction) return null;

  const isPurpose = transaction.walletType === 'PURPOSE';
  const isIncoming = transaction.direction === 'IN';

  const handleCopyTxn = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(transaction.txnId).catch(() => {});
    }
    addToast({
      title: 'Transaction ID Copied',
      message: `${transaction.txnId} copied to clipboard.`,
      variant: 'info',
    });
  };

  const handleSimulateDownload = () => {
    addToast({
      title: 'Verified Receipt Saved (Demo)',
      message: `Signed digital voucher ${transaction.txnId}.pdf generated in prototype mode.`,
      variant: 'success',
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Official In-App Payment Voucher"
      subtitle="Simulated Demo Receipt — Verified on PurposePay Layer"
    >
      <div className="space-y-4">
        {/* Perforated Digital Ticket Voucher Container */}
        <div className="relative rounded-2xl bg-[#0B101E] border border-white/10 overflow-hidden">
          {/* Top Hero */}
          <div className="p-5 text-center bg-gradient-to-b from-liquidity-high/[0.08] to-transparent">
            <div className="w-12 h-12 rounded-2xl bg-liquidity-high/15 border border-liquidity-high/35 text-liquidity-high shadow-emerald-glow flex items-center justify-center mx-auto mb-2.5">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <Badge variant={isPurpose ? 'purpose' : 'emerald'}>
              {isPurpose ? 'Purpose Wallet · Publicly Audited' : transaction.status}
            </Badge>
            <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-white num-tabular tracking-tight">
              {isIncoming ? '+' : ''}
              {formatBDT(transaction.amount)}
            </p>
            <p className="text-xs text-ink-muted mt-1 num-tabular">{transaction.timestamp}</p>
          </div>

          {/* Perforated Ticket Cutout Divider */}
          <div className="relative flex items-center justify-between my-1">
            <span className="w-5 h-5 rounded-full bg-[#151C2F] border border-white/10 -ml-2.5 shrink-0" />
            <div className="flex-1 border-t border-dashed border-white/15 mx-1" />
            <span className="w-5 h-5 rounded-full bg-[#151C2F] border border-white/10 -mr-2.5 shrink-0" />
          </div>

          {/* Line-item breakdown */}
          <div className="p-5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">Transaction Reference</span>
              <button
                type="button"
                onClick={handleCopyTxn}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-sky-electric/10 border border-sky-electric/25 font-mono font-bold text-sky-electric hover:bg-sky-electric/20 transition-colors num-tabular"
              >
                <span>{transaction.txnId}</span>
                <Copy className="w-3 h-3" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">
                {isIncoming ? 'Verified Sender' : 'Verified Recipient / Agent'}
              </span>
              <span className="font-bold text-ink-primary text-right">
                {transaction.counterparty}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">Account / Counter Ref</span>
              <span className="text-ink-primary font-mono num-tabular">
                {transaction.counterpartyPhone}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">Wallet Routing</span>
              <span className="font-bold text-ink-primary text-right">
                {isPurpose
                  ? `Purpose Vault (${transaction.campaignTitle})`
                  : 'Personal Everyday Wallet'}
              </span>
            </div>

            {isPurpose && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">Donor Identity Mode</span>
                <span className="text-ink-primary">
                  {transaction.isAnonymous ? 'Anonymous Donor' : 'Named Verified Donor'}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">PurposePay Layer Fee</span>
              <span className="text-liquidity-high font-bold num-tabular">৳0 (Free)</span>
            </div>

            <div className="pt-2 border-t border-white/[0.06]">
              <span className="text-ink-muted block mb-1">Attached Note / Purpose</span>
              <p className="text-ink-primary bg-white/[0.03] p-2.5 rounded-xl border border-white/[0.05] italic">
                “{transaction.note}”
              </p>
            </div>
          </div>
        </div>

        {/* Anti-spoofing notice */}
        <div className="p-3 rounded-xl bg-sky-electric/[0.08] border border-sky-electric/25 flex items-center gap-2.5 text-xs text-sky-100">
          <ShieldCheck className="w-4 h-4 text-sky-electric shrink-0" />
          <span>
            <strong>Only in-app receipts confirm payment.</strong> Unverified SMS texts never settle PurposePay balances.
          </span>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
          <Button
            variant="secondary"
            size="md"
            fullWidth
            leftIcon={<Share2 className="w-4 h-4" />}
            onClick={handleSimulateDownload}
          >
            Share / Save Voucher
          </Button>
          {isPurpose && (
            <Link to="/ledger" onClick={onClose} className="w-full">
              <Button
                variant="primary"
                size="md"
                fullWidth
                leftIcon={<FileSpreadsheet className="w-4 h-4" />}
              >
                View on Public Ledger
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Modal>
  );
}
