import React, { useState } from 'react';
import { ShieldCheck, FileText, AlertCircle } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Badge from '../common/Badge';
import { formatBDT } from '../../utils/formatters';
import { usePurposePay } from '../../context/PurposePayContext';

const PAYOUT_METHODS = [
  'Direct Hospital Counter',
  'Cash-Out via Bismillah Telecom Agent',
  'Verified Pharmacy Merchant Counter',
];

const DEMO_REASONS = [
  'Post-Op Cardiac Medication Batch (4-Week Prescription)',
  'Cath-Lab Stent Consumables Partial Settlement',
  'Step-Down Ward Monitoring & Lab Follow-up',
];

export default function WithdrawalRequestModal({ campaign, isOpen, onClose }) {
  const { submitWithdrawalRequest } = usePurposePay();
  const [amount, setAmount] = useState('5000');
  const [method, setMethod] = useState(PAYOUT_METHODS[0]);
  const [reason, setReason] = useState(DEMO_REASONS[0]);
  const [error, setError] = useState('');

  if (!campaign) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const num = Number(amount);
    if (!num || num < 500) {
      setError('Minimum documented disbursement is ৳500.');
      return;
    }
    if (!reason.trim() || reason.trim().length < 8) {
      setError('Every Purpose Wallet withdrawal must state a clear, auditable reason.');
      return;
    }

    const res = submitWithdrawalRequest({
      campaignId: campaign.id,
      amount: num,
      reason,
      method,
    });

    if (res?.error) {
      setError(res.error);
      return;
    }

    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Simulate Organizer Disbursement"
      subtitle="Append a reason-documented, guardian-approved withdrawal to the Public Ledger"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-2xl bg-canvas/80 border border-purpose/30 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-ink-muted">Available Held Purpose Balance</p>
            <p className="text-xl font-extrabold text-sky-electric num-tabular mt-0.5">
              {formatBDT(campaign.heldBalance)}
            </p>
          </div>
          <Badge variant="purpose">2/3 Guardian Multisig</Badge>
        </div>

        {/* Amount */}
        <div>
          <label htmlFor="wd-amount" className="block text-xs font-bold text-ink-primary mb-1.5">
            Disbursement Amount (BDT)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-purpose-light">
              ৳
            </span>
            <input
              id="wd-amount"
              type="number"
              min="500"
              step="500"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-canvas border border-white/15 focus:border-purpose focus:outline-none text-base font-bold text-ink-primary num-tabular"
            />
          </div>
          <div className="flex gap-2 mt-2">
            {[3000, 5000, 10000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAmount(String(preset));
                  setError('');
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] text-ink-muted hover:text-ink-primary border border-white/10 num-tabular"
              >
                {formatBDT(preset)}
              </button>
            ))}
          </div>
        </div>

        {/* Payout Method */}
        <div>
          <label htmlFor="wd-method" className="block text-xs font-bold text-ink-primary mb-1.5">
            Disbursement Channel
          </label>
          <select
            id="wd-method"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-white/15 focus:border-purpose focus:outline-none text-xs sm:text-sm font-medium text-ink-primary"
          >
            {PAYOUT_METHODS.map((m) => (
              <option key={m} value={m} className="bg-sidebar">
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Mandatory Stated Reason */}
        <div>
          <label htmlFor="wd-reason" className="block text-xs font-bold text-ink-primary mb-1.5">
            Mandatory Public Withdrawal Reason
          </label>
          <textarea
            id="wd-reason"
            rows={2}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError('');
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-white/15 focus:border-purpose focus:outline-none text-xs text-ink-primary leading-relaxed"
            placeholder="Describe exact medical/campaign expense..."
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {DEMO_REASONS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setReason(preset)}
                className="text-[11px] px-2 py-1 rounded-lg bg-purpose/10 hover:bg-purpose/20 text-purpose-light border border-purpose/25 truncate max-w-full"
              >
                Preset {idx + 1}: {preset.slice(0, 34)}…
              </button>
            ))}
          </div>
        </div>

        {/* Simulated Voucher + Guardian Signoff Info */}
        <div className="p-3 rounded-xl bg-liquidity-high/[0.08] border border-liquidity-high/25 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-liquidity-high">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Guardian Co-Approval Simulated (2 of 3 Signed)</span>
          </div>
          <p className="text-ink-muted flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-purpose-light shrink-0" />
            <span>Auto-attaches signed Demo Voucher ID to the immutable Public Ledger.</span>
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-liquidity-low/15 border border-liquidity-low/30 flex items-start gap-2 text-xs text-liquidity-low">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth>
          Publish Verified Withdrawal to Ledger
        </Button>
      </form>
    </Modal>
  );
}
