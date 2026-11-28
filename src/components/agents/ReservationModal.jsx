import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Clock,
  Star,
  BadgeCheck,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import LiquidityBadge from './LiquidityBadge';
import { StylizedQRCode } from '../../assets/BrandAssets';
import {
  canBandCoverAmount,
  getLiquidityBandMeta,
} from '../../utils/formatters';
import { usePurposePay } from '../../context/PurposePayContext';
import { useCountdown } from '../../hooks/useCountdown';

export default function ReservationModal({ agent, isOpen, onClose }) {
  const {
    language,
    isBn,
    tr,
    bnNum,
    fmtBDT,
    user,
    activeReservation,
    createReservation,
    cancelReservation,
    completeReservationPayout,
  } = usePurposePay();

  const [amount, setAmount] = useState('5000');
  const [error, setError] = useState('');

  const isReservedForThisAgent =
    activeReservation && agent && activeReservation.agent.id === agent.id;

  const { formatted: timerFormatted, progressPercent } = useCountdown(
    activeReservation?.expiresAt,
    900,
    language
  );

  useEffect(() => {
    if (!agent) return;
    if (agent.liquidityBand === 'LOW') {
      setAmount('2000');
    } else if (agent.liquidityBand === 'MEDIUM') {
      setAmount('8000');
    } else {
      setAmount('10000');
    }
    setError('');
  }, [agent]);

  if (!agent) return null;

  const bandMeta = getLiquidityBandMeta(agent.liquidityBand, language);
  const numericAmount = Number(amount) || 0;

  const presetChips =
    agent.liquidityBand === 'LOW'
      ? [1000, 2000, 3500, 4500]
      : agent.liquidityBand === 'MEDIUM'
      ? [5000, 8000, 12000, 15000]
      : [5000, 10000, 15000, 18000];

  const handleConfirmReserve = (e) => {
    e.preventDefault();
    setError('');

    if (numericAmount < 500) {
      setError(
        tr(
          'Minimum cash reservation amount is ৳500.',
          'সর্বনিম্ন ক্যাশ রিজার্ভেশন পরিমাণ ৳৫০০।'
        )
      );
      return;
    }
    if (!canBandCoverAmount(agent.liquidityBand, numericAmount)) {
      setError(
        isBn
          ? `এই এজেন্ট ${bandMeta.label} সীমার (${bandMeta.rangeText}) অন্তর্ভুক্ত এবং ${fmtBDT(
              numericAmount
            )} প্রদানের নিশ্চয়তা দিতে পারছেন না।`
          : `This agent is in the ${bandMeta.label} band (${bandMeta.rangeText}) and cannot guarantee ${fmtBDT(
              numericAmount
            )}.`
      );
      return;
    }
    if (numericAmount > user.personalBalance) {
      setError(
        isBn
          ? `চাহিদাকৃত ক্যাশ-আউট আপনার পার্সোনাল ওয়ালেট ব্যালেন্সের (${fmtBDT(
              user.personalBalance
            )}) চেয়ে বেশি।`
          : `Requested cash-out exceeds your Personal Wallet balance (${fmtBDT(
              user.personalBalance
            )}).`
      );
      return;
    }

    const res = createReservation({ agent, amount: numericAmount });
    if (res?.error) {
      setError(res.error);
    }
  };

  const handleSimulatePayout = () => {
    completeReservationPayout();
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isReservedForThisAgent
          ? tr('Active 15-Min Cash Reservation', 'সক্রিয় ১৫ মিনিটের ক্যাশ রিজার্ভেশন')
          : tr(agent.shopName, agent.shopNameBn)
      }
      subtitle={
        isReservedForThisAgent
          ? tr(
              'Show this Reservation Code or QR at the agent counter',
              'এজেন্ট কাউন্টারে এই রিজার্ভেশন কোড বা কিউআর কোড দেখান'
            )
          : `${tr(agent.area, agent.areaBn)} · ${tr(agent.landmark, agent.landmarkBn)}`
      }
      maxWidth="max-w-lg"
    >
      {isReservedForThisAgent ? (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-canvas/90 border border-sky-electric/30 flex flex-col items-center text-center">
            <span className="text-[11px] font-bold uppercase tracking-widest text-sky-electric">
              {tr('Physical Cash Float Locked For', 'নগদ ক্যাশ লক করা থাকবে আরও')}
            </span>
            <p className="text-4xl font-extrabold text-white num-tabular mt-1">
              {timerFormatted}
            </p>
            <div className="w-full max-w-xs h-1.5 rounded-full bg-white/10 mt-2.5 overflow-hidden">
              <div
                className="h-full bg-sky-electric transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="mt-4">
              <StylizedQRCode code={activeReservation.qrPayload} size={142} />
            </div>

            <div className="mt-3">
              <p className="text-[11px] text-ink-muted uppercase tracking-wider">
                {tr('6-Digit Agent Counter Code', '৬ সংখ্যার এজেন্ট কাউন্টার কোড')}
              </p>
              <p className="text-2xl font-mono font-bold tracking-widest text-purpose-light num-tabular mt-0.5">
                #{bnNum(activeReservation.code)}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-canvas/60 border border-white/[0.07] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-ink-muted">
                {tr('Reserved Payout Amount', 'রিজার্ভ করা টাকার পরিমাণ')}
              </span>
              <span className="font-bold text-ink-primary num-tabular">
                {fmtBDT(activeReservation.amount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">{tr('Agent Counter', 'এজেন্ট কাউন্টার')}</span>
              <span className="font-semibold text-ink-primary">
                {tr(agent.shopName, agent.shopNameBn)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">{tr('Walking Distance', 'হাঁটার দূরত্ব')}</span>
              <span className="text-ink-primary num-tabular">
                {isBn
                  ? `${bnNum(agent.distanceMeters)} মি. (~${bnNum(agent.walkMinutes)} মিনিট হাঁটা)`
                  : `${agent.distanceMeters}m (~${agent.walkMinutes} min walk)`}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <Button
              variant="emerald"
              size="lg"
              fullWidth
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
              onClick={handleSimulatePayout}
            >
              {tr(
                'Simulate Agent Payout Confirmation',
                'এজেন্ট ক্যাশ প্রদান নিশ্চিত করুন (ডেমো)'
              )}
            </Button>
            <Button
              variant="danger"
              size="md"
              fullWidth
              onClick={() => {
                cancelReservation();
                onClose?.();
              }}
            >
              {tr('Cancel Cash Reservation', 'ক্যাশ রিজার্ভেশন বাতিল করুন')}
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleConfirmReserve} className="space-y-4">
          <div className="p-4 rounded-2xl bg-canvas/70 border border-white/[0.07] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <LiquidityBadge band={agent.liquidityBand} showRange />
              <span className="inline-flex items-center gap-1 text-xs text-ink-muted num-tabular">
                <Clock className="w-3.5 h-3.5 text-sky-electric" />
                {tr(agent.freshness, agent.freshnessBn)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs pt-1">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                <span className="text-ink-muted block">
                  {tr('Distance & Walk', 'দূরত্ব ও সময়')}
                </span>
                <span className="font-bold text-ink-primary num-tabular mt-0.5 block">
                  {isBn
                    ? `${bnNum(agent.distanceMeters)} মি. · ${bnNum(agent.walkMinutes)} মিনিট হাঁটা`
                    : `${agent.distanceMeters}m · ${agent.walkMinutes} min walk`}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                <span className="text-ink-muted block">
                  {tr('Trust & Rating', 'আস্থা ও রেটিং')}
                </span>
                <span className="font-bold text-ink-primary inline-flex items-center gap-1 mt-0.5 num-tabular">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  {bnNum(agent.rating)} ({bnNum(agent.reviewsCount)})
                  {agent.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-liquidity-high" />}
                </span>
              </div>
            </div>

            <div className="text-xs text-ink-muted flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-purpose-light" />
                {tr(agent.hours, agent.hoursBn)}
              </span>
              <span className="font-semibold text-ink-primary">
                {agent.supportedRails.join(' · ')}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="reserve-bdt" className="text-xs font-bold text-ink-primary">
                {tr(
                  'Withdrawal Amount to Reserve (BDT)',
                  'রিজার্ভ করতে চাওয়া ক্যাশ-আউট পরিমাণ (টাকা)'
                )}
              </label>
              <span className="text-xs text-ink-muted num-tabular">
                {tr('Wallet:', 'ওয়ালেট:')}{' '}
                <strong className="text-ink-primary">{fmtBDT(user.personalBalance)}</strong>
              </span>
            </div>

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-sky-electric">
                ৳
              </span>
              <input
                id="reserve-bdt"
                type="number"
                min="500"
                step="100"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                className="w-full pl-9 pr-4 py-3 rounded-2xl bg-canvas border border-white/15 focus:border-sky-electric focus:outline-none text-lg font-bold text-ink-primary num-tabular"
                placeholder={tr('Enter amount', 'টাকার পরিমাণ লিখুন')}
              />
            </div>

            <div className="grid grid-cols-4 gap-2 mt-2.5">
              {presetChips.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setAmount(String(val));
                    setError('');
                  }}
                  className={`py-1.5 rounded-xl text-xs font-bold border num-tabular transition-colors ${
                    Number(amount) === val
                      ? 'bg-sky-electric/20 text-sky-electric border-sky-electric/45'
                      : 'bg-white/[0.04] text-ink-muted hover:text-ink-primary border-white/10'
                  }`}
                >
                  {fmtBDT(val)}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-liquidity-low/15 border border-liquidity-low/30 flex items-start gap-2 text-xs text-liquidity-low">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-start gap-2.5 text-xs text-ink-muted">
            <ShieldCheck className="w-4 h-4 text-liquidity-high shrink-0 mt-0.5" />
            <span>
              {isBn ? (
                <>
                  দোকানদারের ক্যাশ ড্রয়ারের সঠিক হিসাব প্রকাশ না করেই <strong>১৫ মিনিটের জন্য</strong>{' '}
                  ৳০ হোল্ড ফিতে নগদ টাকা রিজার্ভ রাখা হয়।
                </>
              ) : (
                <>
                  Reserving locks physical float for <strong>15 minutes</strong> at ৳0 hold fee
                  without exposing the shop’s exact drawer cash.
                </>
              )}
            </span>
          </div>

          <Button
            type="submit"
            variant="sky"
            size="lg"
            fullWidth
            disabled={!agent.isOpen}
          >
            {tr('Lock 15-Minute Cash Reservation', '১৫ মিনিটের ক্যাশ রিজার্ভেশন নিশ্চিত করুন')}
          </Button>
        </form>
      )}
    </Modal>
  );
}
