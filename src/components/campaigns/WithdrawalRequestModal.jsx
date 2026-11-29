import React, { useState, useEffect } from 'react';
import { ShieldCheck, Clock, AlertCircle } from 'lucide-react';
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

export default function WithdrawalRequestModal({ campaign, isOpen, onClose, onSubmitted }) {
  const { isBn, tr, bnNum, fmtBDT, submitWithdrawalRequest } = usePurposePay();
  const [amount, setAmount] = useState('5000');
  const [methodIdx, setMethodIdx] = useState(0);
  const [reason, setReason] = useState(DEMO_REASONS[0].en);
  const [error, setError] = useState('');

  useEffect(() => {
    setReason(isBn ? DEMO_REASONS[0].bn : DEMO_REASONS[0].en);
  }, [isBn]);

  useEffect(() => {
    if (isOpen) setError('');
  }, [isOpen, campaign?.id]);

  if (!campaign) return null;

  const totalGuardians = (campaign.guardians || []).length || 3;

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
          'Every Purpose Wallet withdrawal request must state a clear, auditable purpose.',
          'পারপাস ওয়ালেট থেকে প্রতিটি উত্তোলনের অনুরোধের জন্য সুনির্দিষ্ট ও যাচাইযোগ্য কারণ উল্লেখ করা বাধ্যতামূলক।'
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

    onSubmitted?.(res.request);
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={tr('Request Organizer Disbursement (Demo)', 'সংগঠকের অর্থ উত্তোলনের অনুরোধ (ডেমো)')}
      subtitle={tr(
        'Creates a pending 0/3 request — two distinct demo guardians must approve before funds post to the ledger',
        'এটি ০/৩ অপেক্ষমাণ অনুরোধ তৈরি করে — ২ জন ভিন্ন ডেমো অভিভাবক অনুমোদন করলেই কেবল লেজারে যুক্ত হবে'
      )}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 rounded-card bg-surface-card shadow-raised flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-caption text-ink">
              {tr('Remaining Campaign Funds', 'ক্যাম্পেইনের অবশিষ্ট তহবিল')}
            </p>
            <p className="text-display text-positive num-tabular mt-0.5">
              {fmtBDT(campaign.heldBalance)}
            </p>
          </div>
          <Badge variant="purpose">
            {tr(`Starts at 0/${totalGuardians} approvals`, `শুরু ০/${bnNum(totalGuardians)} অনুমোদনে`)}
          </Badge>
        </div>

        <div>
          <label htmlFor="wd-amount" className="block text-caption font-medium text-ink mb-1.5">
            {tr('Requested Amount (BDT)', 'অনুরোধকৃত পরিমাণ (টাকা)')}
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-body font-semibold text-ink-muted">
              ৳
            </span>
            <input
              id="wd-amount"
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              enterKeyHint="next"
              min="500"
              step="500"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              className="w-full min-h-[44px] pl-9 pr-4 py-2.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body font-semibold text-ink placeholder:text-ink-muted num-tabular"
            />
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {[3000, 5000, 10000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAmount(String(preset));
                  setError('');
                }}
                className="min-h-[44px] px-3.5 rounded-full text-caption font-medium bg-surface-card hover:bg-surface-sunken text-ink border border-line-strong num-tabular transition-colors"
              >
                {fmtBDT(preset)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="wd-method" className="block text-caption font-medium text-ink mb-1.5">
            {tr('Disbursement Channel', 'অর্থ প্রদানের মাধ্যম')}
          </label>
          <select
            id="wd-method"
            value={methodIdx}
            onChange={(e) => setMethodIdx(Number(e.target.value))}
            className="w-full min-h-[44px] px-4 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink"
          >
            {PAYOUT_METHODS.map((m, idx) => (
              <option key={m.en} value={idx} className="bg-surface-card text-ink">
                {isBn ? m.bn : m.en}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="wd-reason" className="block text-caption font-medium text-ink mb-1.5">
            {tr(
              'Mandatory Public Withdrawal Purpose',
              'উত্তোলনের বাধ্যতামূলক প্রকাশ্য উদ্দেশ্য'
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
            className="w-full min-h-[44px] px-4 py-2.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink placeholder:text-ink-muted leading-relaxed"
            placeholder={tr(
              'Describe exact medical/campaign expense...',
              'সুনির্দিষ্ট চিকিৎসা বা ক্যাম্পেইন খরচের বিবরণ লিখুন...'
            )}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {DEMO_REASONS.map((preset, idx) => {
              const labelText = isBn ? preset.bn : preset.en;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setReason(labelText)}
                  className="min-h-[44px] text-caption font-medium px-3.5 rounded-full bg-brand-soft hover:brightness-95 text-brand-ink truncate max-w-full transition"
                >
                  {tr(`Preset ${idx + 1}`, `নমুনা ${bnNum(idx + 1)}`)}: {labelText.slice(0, 34)}…
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-3.5 py-3 rounded-pill bg-caution-soft space-y-1.5 text-caption">
          <div className="flex items-center gap-2 font-semibold text-caution">
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {tr(
                `Pending Request Only (0/${totalGuardians} Approvals)`,
                `শুধু অপেক্ষমাণ অনুরোধ (০/${bnNum(totalGuardians)} অনুমোদন)`
              )}
            </span>
          </div>
          <p className="text-ink flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-caution shrink-0" aria-hidden="true" />
            <span>
              {tr(
                'Spent and remaining totals will not change until 2 distinct demo guardians approve this request.',
                '২ জন ভিন্ন ডেমো অভিভাবক অনুমোদন না করা পর্যন্ত ব্যয় ও অবশিষ্ট তহবিলের হিসাব পরিবর্তন হবে না।'
              )}
            </span>
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="px-3.5 py-3 rounded-pill bg-negative-soft flex items-start gap-2 text-caption font-medium text-negative"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth>
          {tr(
            `Create pending request (0/${totalGuardians})`,
            `অপেক্ষমাণ অনুরোধ তৈরি করুন (০/${bnNum(totalGuardians)})`
          )}
        </Button>
      </form>
    </Modal>
  );
}
