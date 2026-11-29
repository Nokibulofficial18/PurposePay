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
  KeyRound,
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Badge from '../common/Badge';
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
    expireActiveReservation,
    dismissExpiredReservation,
    completeReservationPayout,
  } = usePurposePay();

  const [amount, setAmount] = useState('5000');
  const [pickupCodeInput, setPickupCodeInput] = useState('');
  const [error, setError] = useState('');
  const [payoutError, setPayoutError] = useState('');
  const [isLocking, setIsLocking] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const lockRef = useRef(false);
  const completeLockRef = useRef(false);

  const isHoldForThisAgent = Boolean(
    activeReservation && agent && activeReservation.agent.id === agent.id
  );
  const isActiveHoldForThisAgent = isHoldForThisAgent && activeReservation.status === 'ACTIVE';
  const isExpiredHoldForThisAgent = isHoldForThisAgent && activeReservation.status === 'EXPIRED';

  const { formatted: timerFormatted, progressPercent, isExpired } = useCountdown(
    isActiveHoldForThisAgent ? activeReservation.expiresAt : null,
    900,
    language
  );

  const holdExpiredNow = isExpiredHoldForThisAgent || (isActiveHoldForThisAgent && isExpired);

  useEffect(() => {
    if (!agent) return;
    const requested = Number(defaultAmount);
    if (requested >= 500) {
      setAmount(String(requested));
    } else if (agent.liquidityBand === 'LOW') {
      setAmount('2000');
    } else if (agent.liquidityBand === 'MEDIUM') {
      setAmount('5000');
    } else {
      setAmount('10000');
    }
    setError('');
    setPayoutError('');
    setPickupCodeInput('');
  }, [agent, defaultAmount, isOpen]);

  if (!agent) return null;

  const bandMeta = getLiquidityBandMeta(agent.liquidityBand, language);
  const numericAmount = Number(amount) || 0;

  const presetChips =
    agent.liquidityBand === 'LOW'
      ? [1000, 2000, 3500, 4500]
      : agent.liquidityBand === 'MEDIUM'
      ? [5000, 8000, 12000, 19500]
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
          ? `এই দোকানের প্রকাশ্য ব্যান্ড (${bandMeta.rangeText}) ${fmtBDT(
              numericAmount
            )} কভার করে না। অন্য দোকান বেছে নিন।`
          : `This shop’s public range (${bandMeta.rangeText}) does not cover ${fmtBDT(
              numericAmount
            )}. Try another nearby shop.`
      );
      return;
    }

    lockRef.current = true;
    setIsLocking(true);
    onReservingChange?.(agent.id);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delayMs = prefersReduced ? 0 : 220;

    setTimeout(() => {
      const res = createReservation({ agent, amount: numericAmount });
      lockRef.current = false;
      setIsLocking(false);
      onReservingChange?.(null);

      if (res?.error) {
        setError(res.error);
      } else {
        setPickupCodeInput('');
        setPayoutError('');
      }
    }, delayMs);
  };

  const handleSimulatePickup = (e) => {
    e?.preventDefault?.();
    if (completeLockRef.current || isCompleting) return;
    completeLockRef.current = true;
    setIsCompleting(true);
    setPayoutError('');

    const res = completeReservationPayout({ enteredCode: pickupCodeInput });
    completeLockRef.current = false;
    setIsCompleting(false);

    if (res?.error) {
      setPayoutError(res.error);
      return;
    }

    onClose?.();
  };

  const modalTitle = isHoldForThisAgent
    ? holdExpiredNow
      ? tr('Cash reservation expired', 'ক্যাশ রিজার্ভেশনের মেয়াদ শেষ')
      : tr('Confirmed by demo agent', 'ডেমো এজেন্ট নিশ্চিত করেছেন')
    : tr(agent.shopName, agent.shopNameBn);

  const modalSubtitle = isHoldForThisAgent
    ? holdExpiredNow
      ? tr(
          'This 15-minute hold expired and the reserved cash was released back to the demo shop',
          '১৫ মিনিটের হোল্ডের মেয়াদ শেষ হয়েছে এবং রিজার্ভ করা ক্যাশ ডেমো দোকানে ফিরে গেছে'
        )
      : tr(
          'Physical cash is held at the shop for 15 minutes. Your wallet is debited only when pickup is completed.',
          'দোকানে ১৫ মিনিটের জন্য নগদ ক্যাশ সংরক্ষিত আছে। ক্যাশ সংগ্রহ সম্পন্ন হলেই কেবল ওয়ালেট থেকে টাকা কাটা হবে।'
        )
    : `${tr(agent.area, agent.areaBn)} · ${tr(agent.landmark, agent.landmarkBn)}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={modalTitle}
      subtitle={modalSubtitle}
      maxWidth="max-w-lg"
    >
      {isHoldForThisAgent ? (
        <div className="space-y-4 animate-page-enter">
          {/* Status & Hold Countdown Card */}
          <div className="p-4 rounded-card bg-surface-card shadow-card flex flex-col items-center text-center">
            <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
              <Badge variant={holdExpiredNow ? 'rose' : 'emerald'}>
                {holdExpiredNow
                  ? tr('Hold expired', 'মেয়াদ শেষ')
                  : tr('Confirmed by demo agent', 'ডেমো এজেন্ট নিশ্চিত করেছেন')}
              </Badge>
            </div>

            <span className="text-caption font-medium text-ink-muted">
              {tr('Hold time remaining', 'রিজার্ভেশনের বাকি সময়')}
            </span>
            <p
              className={`hero-balance num-tabular mt-0.5 ${
                holdExpiredNow ? 'text-negative' : 'text-ink'
              }`}
            >
              {holdExpiredNow ? tr('00:00', '০০:০০') : timerFormatted}
            </p>
            <div className="w-full max-w-xs h-2 rounded-full bg-surface-sunken mt-2 overflow-hidden">
              <div
                className="h-full bg-brand-progress transition-all duration-500"
                style={{ width: holdExpiredNow ? '0%' : `${progressPercent}%` }}
              />
            </div>

            <div className="mt-4">
              <StylizedQRCode
                code={activeReservation.qrPayload}
                size={132}
                lang={language}
                showCaption
              />
            </div>

            <div className="mt-3 px-4 py-2.5 rounded-row bg-surface-canvas w-full">
              <p className="text-micro sm:text-caption text-ink-muted">
                {tr('6-digit reservation code', '৬ সংখ্যার রিজার্ভেশন কোড')}
              </p>
              <p
                data-testid="reservation-code-display"
                className="text-title-lg font-mono tracking-[0.2em] text-brand-ink font-bold num-tabular mt-0.5 select-all"
              >
                #{bnNum(activeReservation.code)}
              </p>
            </div>
          </div>

          {/* Summary Details */}
          <div className="p-4 rounded-card bg-surface-card shadow-card space-y-2.5 text-caption">
            <div className="flex justify-between gap-3">
              <span className="text-ink-muted">
                {tr('Held cash amount', 'সংরক্ষিত ক্যাশের পরিমাণ')}
              </span>
              <span className="font-semibold text-ink num-tabular text-right">
                {fmtBDT(activeReservation.amount)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-ink-muted">
                {tr('Current wallet balance', 'বর্তমান ওয়ালেট ব্যালেন্স')}
              </span>
              <span
                className={`font-semibold num-tabular text-right ${
                  user.personalBalance < activeReservation.amount ? 'text-negative' : 'text-positive'
                }`}
              >
                {fmtBDT(user.personalBalance)}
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

          {/* 6-Digit Reservation Code Input for Simulated Pickup */}
          {!holdExpiredNow && (
            <form onSubmit={handleSimulatePickup} className="space-y-3">
              <div className="p-3.5 rounded-row bg-surface-card shadow-card space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="pickup-code-input"
                    className="text-caption font-semibold text-ink inline-flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-brand-ink shrink-0" aria-hidden="true" />
                    <span>
                      {tr(
                        'Enter 6-digit code at counter',
                        'কাউন্টারে ৬ সংখ্যার কোড দিন'
                      )}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setPickupCodeInput(activeReservation.code);
                      setPayoutError('');
                    }}
                    className="press-scale min-h-[32px] px-2.5 rounded-full bg-brand-soft text-brand-ink text-micro font-semibold num-tabular"
                  >
                    {tr(
                      `Use #${activeReservation.code}`,
                      `#${bnNum(activeReservation.code)} বসান`
                    )}
                  </button>
                </div>

                <input
                  id="pickup-code-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pickupCodeInput}
                  onChange={(e) => {
                    setPickupCodeInput(e.target.value);
                    setPayoutError('');
                  }}
                  placeholder={tr('Enter 6-digit code', '৬ সংখ্যার কোড লিখুন')}
                  className="w-full min-h-[44px] px-3.5 rounded-row bg-surface-canvas border border-line-strong focus:border-ink focus:outline-none text-body font-mono tracking-widest text-ink num-tabular"
                />
              </div>

              {payoutError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-row bg-negative-soft flex items-start gap-2 text-caption text-negative font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{payoutError}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="emerald"
                size="lg"
                fullWidth
                disabled={isCompleting}
                leftIcon={<CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
              >
                {tr('Complete pickup (debit wallet)', 'ক্যাশ সংগ্রহ সম্পন্ন করুন (ওয়ালেট ডেবিট)')}
              </Button>
            </form>
          )}

          {holdExpiredNow && payoutError && (
            <div
              role="alert"
              className="p-3.5 rounded-row bg-negative-soft flex items-start gap-2 text-caption text-negative font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{payoutError}</span>
            </div>
          )}

          <div className="space-y-2 pt-0.5">
            {holdExpiredNow ? (
              <Button
                variant="primary"
                size="md"
                fullWidth
                onClick={() => {
                  dismissExpiredReservation();
                  setPayoutError('');
                }}
              >
                {tr('Dismiss expired hold & request again', 'মেয়াদোত্তীর্ণ হোল্ড সরিয়ে নতুন অনুরোধ করুন')}
              </Button>
            ) : (
              <>
                <Button
                  variant="danger"
                  size="md"
                  fullWidth
                  onClick={() => {
                    cancelReservation();
                    setPayoutError('');
                    onClose?.();
                  }}
                >
                  {tr('Cancel reservation & release cash', 'রিজার্ভেশন বাতিল করে ক্যাশ ছেড়ে দিন')}
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    expireActiveReservation();
                    setPayoutError('');
                  }}
                  className="w-full min-h-[38px] text-micro font-medium text-ink-muted hover:text-ink underline"
                >
                  {tr('Simulate 15-min expiry (demo)', '১৫ মিনিটের মেয়াদ শেষ সিমুলেট করুন (ডেমো)')}
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleConfirmReserve} className="space-y-4">
          <div className="p-4 rounded-card bg-surface-card shadow-card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <LiquidityBadge band={agent.liquidityBand} showRange />
                <Badge variant="neutral">
                  {tr('May be available', 'পাওয়া যেতে পারে')}
                </Badge>
              </div>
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
                {tr('How much cash to request?', 'কত টাকা ক্যাশ অনুরোধ করবেন?')}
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
              className="p-3.5 rounded-row bg-negative-soft flex items-start gap-2 text-caption text-negative font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* One concise line explaining the physical cash hold vs. wallet debit rule */}
          <div className="p-3.5 rounded-row bg-surface-card shadow-card flex items-start gap-2.5 text-caption text-ink-muted">
            <ShieldCheck className="w-4 h-4 text-positive shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {tr(
                'A confirmed hold reserves physical cash at this demo shop. Your wallet is debited only when pickup is completed.',
                'নিশ্চিত হোল্ড এই ডেমো দোকানে নগদ ক্যাশ সংরক্ষণ করে। ক্যাশ সংগ্রহ সম্পন্ন হলেই কেবল আপনার ওয়ালেট থেকে টাকা কাটা হবে।'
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
              ? tr('Asking demo agent to confirm...', 'ডেমো এজেন্টের নিশ্চয়তা যাচাই হচ্ছে...')
              : tr('Request 15-min hold from demo agent', 'ডেমো এজেন্টের কাছে ১৫ মিনিটের হোল্ড চান')}
          </Button>
        </form>
      )}
    </Modal>
  );
}
