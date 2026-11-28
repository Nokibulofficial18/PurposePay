import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Clock,
  Star,
  BadgeCheck,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import LiquidityBadge from './LiquidityBadge';
import { StylizedQRCode } from '../../assets/BrandAssets';
import { canBandCoverAmount, getLiquidityBandMeta } from '../../utils/formatters';
import { usePurposePay } from '../../context/PurposePayContext';
import { useCountdown } from '../../hooks/useCountdown';

export default function ReservationModal({
  agent,
  isOpen,
  onClose,
  defaultAmount = '',
  onReservingChange,
}) {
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
  const [isLocking, setIsLocking] = useState(false);
  const lockRef = useRef(false);

  const isReservedForThisAgent =
    activeReservation && agent && activeReservation.agent.id === agent.id;

  const { formatted: timerFormatted, progressPercent } = useCountdown(
    activeReservation?.expiresAt,
    900,
    language
  );

  useEffect(() => {
    if (!agent) return;
    const requested = Number(defaultAmount);
    if (requested >= 500 && canBandCoverAmount(agent.liquidityBand, requested)) {
      setAmount(String(Math.min(requested, user.personalBalance)));
    } else if (agent.liquidityBand === 'LOW') {
      setAmount('2000');
    } else if (agent.liquidityBand === 'MEDIUM') {
      setAmount('8000');
    } else {
      setAmount('10000');
    }
    setError('');
  }, [agent, defaultAmount, user.personalBalance]);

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
    if (lockRef.current || isLocking) return;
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
          ? `চাহিদাকৃত ক্যাশ-আউট আপনার ব্যবহারযোগ্য ব্যালেন্সের (${fmtBDT(
              user.personalBalance
            )}) চেয়ে বেশি।`
          : `Requested cash-out exceeds your available balance (${fmtBDT(
              user.personalBalance
            )}).`
      );
      return;
    }

    lockRef.current = true;
    setIsLocking(true);
    onReservingChange?.(agent.id);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delayMs = prefersReduced ? 0 : 240;

    setTimeout(() => {
      const res = createReservation({ agent, amount: numericAmount });
      lockRef.current = false;
      setIsLocking(false);
      onReservingChange?.(null);

      if (res?.error) {
        setError(res.error);
      }
    }, delayMs);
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
          ? tr('Cash reservation confirmed', 'ক্যাশ রিজার্ভেশন নিশ্চিত হয়েছে')
          : tr(agent.shopName, agent.shopNameBn)
      }
      subtitle={
        isReservedForThisAgent
          ? tr(
              'Show this reservation code or QR at the agent counter within 15 minutes',
              '১৫ মিনিটের মধ্যে এজেন্ট কাউন্টারে এই কোড বা কিউআর কোড দেখান'
            )
          : `${tr(agent.area, agent.areaBn)} · ${tr(agent.landmark, agent.landmarkBn)}`
      }
      maxWidth="max-w-lg"
    >
      {isReservedForThisAgent ? (
        <div className="space-y-4 animate-page-enter">
          <div className="p-4 rounded-card bg-surface-card shadow-card flex flex-col items-center text-center">
            <span className="text-caption font-medium text-ink-muted">
              {tr('Hold time remaining', 'রিজার্ভেশনের বাকি সময়')}
            </span>
            <p className="hero-balance text-ink num-tabular mt-1">{timerFormatted}</p>
            <div className="w-full max-w-xs h-2 rounded-full bg-surface-sunken mt-2.5 overflow-hidden">
              <div
                className="h-full bg-brand-progress transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="mt-4">
              <StylizedQRCode code={activeReservation.qrPayload} size={140} />
            </div>

            <div className="mt-3">
              <p className="text-caption text-ink-muted">
                {tr('6-digit counter code', '৬ সংখ্যার কাউন্টার কোড')}
              </p>
              <p className="text-title-lg font-mono tracking-widest text-brand-ink num-tabular mt-0.5">
                #{bnNum(activeReservation.code)}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-card bg-surface-card shadow-card space-y-2.5 text-caption">
            <div className="flex justify-between gap-3">
              <span className="text-ink-muted">
                {tr('Reserved cash amount', 'রিজার্ভ করা পরিমাণ')}
              </span>
              <span className="font-semibold text-ink num-tabular text-right">
                {fmtBDT(activeReservation.amount)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-ink-muted">{tr('Agent counter', 'এজেন্ট কাউন্টার')}</span>
              <span className="font-semibold text-ink text-right">
                {tr(agent.shopName, agent.shopNameBn)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-ink-muted">{tr('Distance', 'দূরত্ব')}</span>
              <span className="text-ink num-tabular text-right">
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
              leftIcon={<CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
              onClick={handleSimulatePayout}
            >
              {tr('Confirm cash collected (demo)', 'ক্যাশ গ্রহণ নিশ্চিত করুন (ডেমো)')}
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
              {tr('Cancel reservation', 'রিজার্ভেশন বাতিল করুন')}
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleConfirmReserve} className="space-y-4">
          <div className="p-4 rounded-card bg-surface-card shadow-card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <LiquidityBadge band={agent.liquidityBand} showRange />
              <span className="inline-flex items-center gap-1 text-caption text-ink-muted num-tabular">
                <Clock className="w-3.5 h-3.5 text-ink-subtle" aria-hidden="true" />
                {tr(agent.freshness, agent.freshnessBn)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-caption pt-1">
              <div className="p-3 rounded-row bg-surface-canvas">
                <span className="text-ink-muted block">
                  {tr('Distance & walk', 'দূরত্ব ও সময়')}
                </span>
                <span className="font-semibold text-ink num-tabular mt-0.5 block">
                  {isBn
                    ? `${bnNum(agent.distanceMeters)} মি. · ${bnNum(agent.walkMinutes)} মিনিট`
                    : `${agent.distanceMeters}m · ${agent.walkMinutes} min walk`}
                </span>
              </div>
              <div className="p-3 rounded-row bg-surface-canvas">
                <span className="text-ink-muted block">{tr('Rating', 'রেটিং')}</span>
                <span className="font-semibold text-ink inline-flex items-center gap-1 mt-0.5 num-tabular">
                  <Star className="w-3.5 h-3.5 text-brand fill-brand" aria-hidden="true" />
                  {bnNum(agent.rating)} ({bnNum(agent.reviewsCount)})
                  {agent.isVerified && (
                    <BadgeCheck className="w-3.5 h-3.5 text-positive" aria-hidden="true" />
                  )}
                </span>
              </div>
            </div>

            <div className="text-caption text-ink-muted flex items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand-ink shrink-0" aria-hidden="true" />
                {tr(agent.hours, agent.hoursBn)}
              </span>
              <span className="font-semibold text-ink text-right">
                {agent.supportedRails.join(' · ')}
              </span>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-2">
              <label htmlFor="reserve-bdt" className="text-caption font-semibold text-ink">
                {tr('How much cash to reserve?', 'কত টাকা রিজার্ভ করবেন?')}
              </label>
              <span className="text-caption text-ink-muted num-tabular">
                {tr('Available:', 'ব্যালেন্স:')}{' '}
                <strong className="font-semibold text-ink">{fmtBDT(user.personalBalance)}</strong>
              </span>
            </div>

            <div className="relative">
              <span
                className="absolute left-4 top-1/2 -translate-y-1/2 text-title font-semibold text-ink-muted"
                aria-hidden="true"
              >
                ৳
              </span>
              <input
                id="reserve-bdt"
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                enterKeyHint="done"
                min="500"
                step="100"
                disabled={isLocking}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                className="w-full min-h-[52px] pl-10 pr-4 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-title font-semibold text-ink placeholder:text-ink-muted placeholder:font-normal num-tabular"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2.5">
              {presetChips.map((val) => (
                <button
                  key={val}
                  type="button"
                  disabled={isLocking}
                  onClick={() => {
                    setAmount(String(val));
                    setError('');
                  }}
                  aria-pressed={Number(amount) === val}
                  className={`press-scale min-h-[42px] px-2 py-1.5 rounded-full text-caption font-medium border num-tabular ${
                    Number(amount) === val
                      ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                      : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                  }`}
                >
                  {fmtBDT(val)}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-row bg-negative-soft flex items-start gap-2 text-caption text-negative"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-3.5 rounded-row bg-surface-card shadow-card flex items-start gap-2.5 text-caption text-ink-muted">
            <ShieldCheck className="w-4 h-4 text-positive shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {tr(
                'Locks physical cash for 15 minutes at ৳0 hold fee without exposing exact drawer figures.',
                'দোকানের সঠিক ক্যাশ ড্রয়ার হিসাব প্রকাশ না করেই ৳০ ফিতে ১৫ মিনিটের জন্য ক্যাশ লক রাখে।'
              )}
            </span>
          </div>

          <Button
            type="submit"
            variant="sky"
            size="lg"
            fullWidth
            disabled={!agent.isOpen || isLocking}
            leftIcon={
              isLocking ? <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> : null
            }
          >
            {isLocking
              ? tr('Locking 15-minute hold...', '১৫ মিনিটের হোল্ড নিশ্চিত হচ্ছে...')
              : tr('Reserve cash for 15 minutes', '১৫ মিনিটের জন্য ক্যাশ রিজার্ভ করুন')}
          </Button>
        </form>
      )}
    </Modal>
  );
}
