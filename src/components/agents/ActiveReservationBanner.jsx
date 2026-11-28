import React, { useState } from 'react';
import { Clock, QrCode, CheckCircle2, XCircle } from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';
import { useCountdown } from '../../hooks/useCountdown';
import { formatBDT } from '../../utils/formatters';
import Button from '../common/Button';
import ReservationModal from './ReservationModal';

export default function ActiveReservationBanner() {
  const { activeReservation, cancelReservation, completeReservationPayout } = usePurposePay();
  const [qrOpen, setQrOpen] = useState(false);

  const { formatted, isExpired } = useCountdown(activeReservation?.expiresAt);

  if (!activeReservation || isExpired) return null;

  return (
    <>
      <div className="rounded-2xl bg-gradient-to-r from-[#102238] via-[#152036] to-[#1A1836] border border-sky-electric/35 p-4 shadow-sky-glow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-sky-electric/15 border border-sky-electric/35 flex items-center justify-center text-sky-electric shrink-0">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-sky-electric/20 text-sky-electric border border-sky-electric/30">
                Active Cash Reservation
              </span>
              <span className="text-sm font-extrabold text-white num-tabular">
                Expires in {formatted}
              </span>
              <span className="text-xs font-mono font-bold text-purpose-light num-tabular">
                Code #{activeReservation.code}
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-1">
              <strong className="text-ink-primary num-tabular">
                {formatBDT(activeReservation.amount)}
              </strong>{' '}
              reserved at <strong className="text-ink-primary">{activeReservation.agent.shopName}</strong> (
              {activeReservation.agent.area})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<QrCode className="w-3.5 h-3.5 text-sky-electric" />}
            onClick={() => setQrOpen(true)}
          >
            View QR
          </Button>
          <Button
            variant="emerald"
            size="sm"
            leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
            onClick={completeReservationPayout}
          >
            Simulate Payout
          </Button>
          <Button
            variant="danger"
            size="sm"
            leftIcon={<XCircle className="w-3.5 h-3.5" />}
            onClick={cancelReservation}
          >
            Cancel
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
