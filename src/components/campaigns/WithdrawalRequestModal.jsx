import React, { useState, useEffect } from 'react';
import { ShieldCheck, FileText, AlertCircle } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Badge from '../common/Badge';
import { usePurposePay } from '../../context/PurposePayContext';

const PAYOUT_METHODS = [
  {
    en: 'Direct Hospital Counter',
    bn: 'সরাসরি হাসপাতাল বিলিং কাউন্টার',
  },
  {
    en: 'Cash-Out via Bismillah Telecom Agent',
    bn: 'বিসমিল্লাহ টেলিকম এজেন্টের মাধ্যমে ক্যাশ-আউট',
  },
  {
    en: 'Verified Pharmacy Merchant Counter',
    bn: 'ভেরিফায়েড ফার্মেসি মার্চেন্ট কাউন্টার',
  },
];

const DEMO_REASONS = [
  {
    en: 'Post-Op Cardiac Medication Batch (4-Week Prescription)',
    bn: 'অপারেশন-পরবর্তী হৃদরোগের ওষুধ ক্রয় (৪ সপ্তাহের প্রেসক্রিপশন)',
  },
  {
    en: 'Cath-Lab Stent Consumables Partial Settlement',
    bn: 'ক্যাথ-ল্যাব স্টেন্ট সামগ্রীর আংশিক বিল পরিশোধ',
  },
  {
    en: 'Step-Down Ward Monitoring & Lab Follow-up',
    bn: 'স্টেপ-ডাউন ওয়ার্ড পর্যবেক্ষণ ও ফলো-আপ ল্যাব পরীক্ষা',
  },
];

export default function WithdrawalRequestModal({ campaign, isOpen, onClose }) {
  const { isBn, tr, bnNum, fmtBDT, submitWithdrawalRequest } = usePurposePay();
  const [amount, setAmount] = useState('5000');
  const [methodIdx, setMethodIdx] = useState(0);
  const [reason, setReason] = useState(DEMO_REASONS[0].en);
  const [error, setError] = useState('');

  useEffect(() => {
    setReason(isBn ? DEMO_REASONS[0].bn : DEMO_REASONS[0].en);
  }, [isBn]);

  if (!campaign) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const num = Number(amount);
    if (!num || num < 500) {
      setError(
        tr(
          'Minimum documented disbursement is ৳500.',
          'প্রমাণসহ সর্বনিম্ন অর্থ উত্তোলনের পরিমাণ ৳৫০০।'
        )
      );
      return;
    }
    if (!reason.trim() || reason.trim().length < 6) {
      setError(
        tr(
          'Every Purpose Wallet withdrawal must state a clear, auditable reason.',
          'পারপাস ওয়ালেট থেকে প্রতিটি উত্তোলনের জন্য সুনির্দিষ্ট ও যাচাইযোগ্য কারণ উল্লেখ করা বাধ্যতামূলক।'
        )
      );
      return;
    }

    const chosen = PAYOUT_METHODS[methodIdx] || PAYOUT_METHODS[0];
    const res = submitWithdrawalRequest({
      campaignId: campaign.id,
      amount: num,
      reason,
      method: chosen.en,
      methodBn: chosen.bn,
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
      title={tr('Simulate Organizer Disbursement', 'সংগঠকের অর্থ উত্তোলন সিমুলেট করুন')}
      subtitle={tr(
        'Append a reason-documented, guardian-approved withdrawal to the Public Ledger',
        'কারণ ও অভিভাবক অনুমোদনসহ একটি অর্থ উত্তোলন পাবলিক লেজারে যুক্ত করুন'
      )}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-2xl bg-canvas/80 border border-purpose/30 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-ink-muted">
              {tr('Available Held Purpose Balance', 'ভল্টে বর্তমান জমা ব্যালেন্স')}
            </p>
            <p className="text-xl font-extrabold text-sky-electric num-tabular mt-0.5">
              {fmtBDT(campaign.heldBalance)}
            </p>
          </div>
          <Badge variant="purpose">{tr('2/3 Guardian Multisig', '২/৩ অভিভাবক মাল্টি-সিগ')}</Badge>
        </div>

        <div>
          <label htmlFor="wd-amount" className="block text-xs font-bold text-ink-primary mb-1.5">
            {tr('Disbursement Amount (BDT)', 'উত্তোলনের পরিমাণ (টাকা)')}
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
                {fmtBDT(preset)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="wd-method" className="block text-xs font-bold text-ink-primary mb-1.5">
            {tr('Disbursement Channel', 'অর্থ প্রদানের মাধ্যম')}
          </label>
          <select
            id="wd-method"
            value={methodIdx}
            onChange={(e) => setMethodIdx(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-white/15 focus:border-purpose focus:outline-none text-xs sm:text-sm font-medium text-ink-primary"
          >
            {PAYOUT_METHODS.map((m, idx) => (
              <option key={m.en} value={idx} className="bg-sidebar">
                {isBn ? m.bn : m.en}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="wd-reason" className="block text-xs font-bold text-ink-primary mb-1.5">
            {tr(
              'Mandatory Public Withdrawal Reason',
              'উত্তোলনের বাধ্যতামূলক প্রকাশ্য কারণ'
            )}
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
            placeholder={tr(
              'Describe exact medical/campaign expense...',
              'সুনির্দিষ্ট চিকিৎসা বা ক্যাম্পেইন খরচের বিবরণ লিখুন...'
            )}
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {DEMO_REASONS.map((preset, idx) => {
              const labelText = isBn ? preset.bn : preset.en;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setReason(labelText)}
                  className="text-[11px] px-2 py-1 rounded-lg bg-purpose/10 hover:bg-purpose/20 text-purpose-light border border-purpose/25 truncate max-w-full"
                >
                  {tr(`Preset ${idx + 1}`, `নমুনা ${bnNum(idx + 1)}`)}: {labelText.slice(0, 34)}…
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-liquidity-high/[0.08] border border-liquidity-high/25 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-liquidity-high">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {tr(
                'Guardian Co-Approval Simulated (2 of 3 Signed)',
                'অভিভাবক যৌথ অনুমোদন সিমুলেটেড (৩ জনের মধ্যে ২ জন স্বাক্ষরিত)'
              )}
            </span>
          </div>
          <p className="text-ink-muted flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-purpose-light shrink-0" />
            <span>
              {tr(
                'Auto-attaches signed Demo Voucher ID to the immutable Public Ledger.',
                'স্বাক্ষরিত ডেমো ভাউচার আইডি স্বয়ংক্রিয়ভাবে অপরিবর্তনীয় পাবলিক লেজারে যুক্ত হবে।'
              )}
            </span>
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-liquidity-low/15 border border-liquidity-low/30 flex items-start gap-2 text-xs text-liquidity-low">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth>
          {tr('Publish Verified Withdrawal to Ledger', 'যাচাইকৃত উত্তোলন পাবলিক লেজারে প্রকাশ করুন')}
        </Button>
      </form>
    </Modal>
  );
}
