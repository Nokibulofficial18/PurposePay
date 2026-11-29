import React, { useState, useRef } from 'react';
import { Clock, KeyRound, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';
import { useCountdown } from '../../hooks/useCountdown';
import Button from '../common/Button';
import ReservationModal from './ReservationModal';

export default function ActiveReservationBanner() {
  const {
    language,
    isBn,
    tr,
    bnNum,
    fmtBDT,
    activeReservation,
    cancelReservation,
    dismissExpiredReservation,
    completeReservationPayout,
  } = usePurposePay();

  const [qrOpen, setQrOpen] = useState(false);
  const [bannerError, setBannerError] = useState('');
  const completingRef = useRef(false);

  const isMarkedExpired = activeReservation?.status === 'EXPIRED';
  const { formatted, isExpired } = useCountdown(
    activeReservation && !isMarkedExpired ? activeReservation.expiresAt : null,
    900,
    language
  );

  if (!activeReservation) return null;

  const holdExpired = isMarkedExpired || isExpired;

  const handleQuickPickup = () => {
    if (completingRef.current) return;
    completingRef.current = true;
    setBannerError('');
    const res = completeReservationPayout();
    completingRef.current = false;
    if (res?.error) {
      setBannerError(res.error);
    }
  };

  return (
    <>
      <div className="rounded-stat bg-stat-card text-ink-inverse shadow-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center text-ink-inverse shrink-0">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-micro font-medium ${
                    holdExpired ? 'bg-negative-soft text-negative' : 'bg-brand text-ink'
                  }`}
                >
                  {holdExpired
                    ? tr('Reservation Expired', 'রিজার্ভেশনের মেয়াদ শেষ')
                    : tr('Confirmed by demo agent', 'ডেমো এজেন্ট নিশ্চিত করেছেন')}
                </span>
                {!holdExpired && (
                  <span className="text-body font-semibold text-ink-inverse num-tabular">
                    {tr(`Expires in ${formatted}`, `মেয়াদ বাকি ${formatted}`)}
                  </span>
                )}
                <span className="text-caption font-mono font-semibold text-white num-tabular">
                  {tr(`Code #${activeReservation.code}`, `কোড #${bnNum(activeReservation.code)}`)}
                </span>
              </div>
              <p className="text-caption text-white/80 mt-1.5">
                {holdExpired ? (
                  tr(
                    `Hold for ${fmtBDT(activeReservation.amount)} at ${activeReservation.agent.shopName} expired and reserved cash was released.`,
                    `${activeReservation.agent.shopNameBn || activeReservation.agent.shopName}-এ ${fmtBDT(activeReservation.amount)} হোল্ডের মেয়াদ শেষ হয়েছে এবং ক্যাশ ছেড়ে দেওয়া হয়েছে।`
                  )
                ) : isBn ? (
                  <>
                    <strong className="font-semibold text-ink-inverse">
                      {tr(activeReservation.agent.shopName, activeReservation.agent.shopNameBn)}
                    </strong>
                    -এ{' '}
                    <strong className="font-semibold text-ink-inverse num-tabular">
                      {fmtBDT(activeReservation.amount)}
                    </strong>{' '}
                    সংরক্ষিত · ক্যাশ সংগ্রহ সম্পন্ন হলেই ওয়ালেট থেকে টাকা কাটা হবে।
                  </>
                ) : (
                  <>
                    <strong className="font-semibold text-ink-inverse num-tabular">
                      {fmtBDT(activeReservation.amount)}
                    </strong>{' '}
                    held at{' '}
                    <strong className="font-semibold text-ink-inverse">
                      {activeReservation.agent.shopName}
                    </strong>{' '}
                    · Wallet is debited only when pickup is completed.
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
            {holdExpired ? (
              <Button
                variant="secondary"
                size="sm"
                className="col-span-2 sm:col-span-1"
                onClick={() => {
                  setBannerError('');
                  dismissExpiredReservation();
                }}
              >
                {tr('Dismiss', 'বন্ধ করুন')}
              </Button>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<KeyRound className="w-3.5 h-3.5" aria-hidden="true" />}
                  onClick={() => {
                    setBannerError('');
                    setQrOpen(true);
                  }}
                >
                  {tr('Code & pickup', 'কোড ও সংগ্রহ')}
                </Button>
                <Button
                  variant="emerald"
                  size="sm"
                  leftIcon={<CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  onClick={handleQuickPickup}
                >
                  {tr('Complete pickup', 'ক্যাশ সংগ্রহ সম্পন্ন')}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  className="col-span-2 sm:col-span-1"
                  leftIcon={<XCircle className="w-3.5 h-3.5" aria-hidden="true" />}
                  onClick={() => {
                    setBannerError('');
                    cancelReservation();
                  }}
                >
                  {tr('Cancel', 'বাতিল')}
                </Button>
              </>
            )}
          </div>
        </div>

        {bannerError && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-row bg-negative-soft text-negative text-caption font-medium flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{bannerError}</span>
          </div>
        )}
      </div>

      <ReservationModal
        agent={activeReservation.agent}
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
      />
    </>
  );
}
