import React, { useState } from 'react';
import { Clock, QrCode, CheckCircle2, XCircle } from 'lucide-react';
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
    completeReservationPayout,
  } = usePurposePay();
  const [qrOpen, setQrOpen] = useState(false);

  const { formatted, isExpired } = useCountdown(
    activeReservation?.expiresAt,
    900,
    language
  );

  if (!activeReservation || isExpired) return null;

  return (
    <>
      <div className="rounded-stat bg-stat-card text-ink-inverse shadow-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center text-ink-inverse shrink-0">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-micro font-medium bg-brand text-ink">
                {tr('Active Cash Reservation', 'সক্রিয় ক্যাশ রিজার্ভেশন')}
              </span>
              <span className="text-body font-semibold text-ink-inverse num-tabular">
                {tr(`Expires in ${formatted}`, `মেয়াদ বাকি ${formatted}`)}
              </span>
              <span className="text-caption font-mono font-medium text-white/80 num-tabular">
                {tr(`Code #${activeReservation.code}`, `কোড #${bnNum(activeReservation.code)}`)}
              </span>
            </div>
            <p className="text-caption text-white/70 mt-1.5">
              {isBn ? (
                <>
                  <strong className="font-semibold text-ink-inverse">
                    {tr(activeReservation.agent.shopName, activeReservation.agent.shopNameBn)}
                  </strong>{' '}
                  ({tr(activeReservation.agent.area, activeReservation.agent.areaBn)})-এ{' '}
                  <strong className="font-semibold text-ink-inverse num-tabular">
                    {fmtBDT(activeReservation.amount)}
                  </strong>{' '}
                  রিজার্ভ করা হয়েছে
                </>
              ) : (
                <>
                  <strong className="font-semibold text-ink-inverse num-tabular">
                    {fmtBDT(activeReservation.amount)}
                  </strong>{' '}
                  reserved at{' '}
                  <strong className="font-semibold text-ink-inverse">
                    {activeReservation.agent.shopName}
                  </strong>{' '}
                  ({activeReservation.agent.area})
                </>
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<QrCode className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => setQrOpen(true)}
          >
            {tr('View QR', 'কিউআর দেখুন')}
          </Button>
          <Button
            variant="emerald"
            size="sm"
            leftIcon={<CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={completeReservationPayout}
          >
            {tr('Simulate Payout', 'ক্যাশ গ্রহণ নিশ্চিত')}
          </Button>
          <Button
            variant="danger"
            size="sm"
            className="col-span-2 sm:col-span-1"
            leftIcon={<XCircle className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={cancelReservation}
          >
            {tr('Cancel', 'বাতিল')}
          </Button>
        </div>
      </div>

      <ReservationModal
        agent={activeReservation.agent}
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
      />
    </>
  );
}
