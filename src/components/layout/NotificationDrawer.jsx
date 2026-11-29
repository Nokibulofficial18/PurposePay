import React, { useEffect, useRef } from 'react';
import { X, ShieldAlert, CheckCheck, ShieldCheck } from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';
import { UserAvatar } from '../../assets/BrandAssets';
import Badge from '../common/Badge';

export default function NotificationDrawer() {
  const {
    tr,
    bnNum,
    fmtBDT,
    isNotificationOpen,
    setIsNotificationOpen,
    notifications,
    markAllNotificationsRead,
  } = usePurposePay();

  const triggerRef = useRef(null);

  useEffect(() => {
    if (!isNotificationOpen) return undefined;
    triggerRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') setIsNotificationOpen(false);
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
        requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
      }
    };
  }, [isNotificationOpen, setIsNotificationOpen]);

  if (!isNotificationOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[65] flex justify-end bg-ink/50 backdrop-blur-[2px]"
      onClick={() => setIsNotificationOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={tr('Notifications and Rich Send Alerts', 'নোটিফিকেশন ও রিচ সেন্ড অ্যালার্ট')}
    >
      <div
        className="w-full max-w-md bg-surface-canvas text-ink h-full flex flex-col shadow-raised sm:rounded-l-sheet overflow-hidden animate-drawer-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-safe pb-4 bg-surface-card border-b border-line">
          <div className="pt-2 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-title text-ink">
                  {tr('Activity alerts', 'লেনদেন অ্যালার্ট')}
                </h3>
                <Badge variant="neutral">{tr('In-app', 'ইন-অ্যাপ')}</Badge>
              </div>
              <p className="text-caption text-ink-muted mt-0.5">
                {tr(
                  'In-app payment alerts with anti-spoofing guidance',
                  'প্রতারণা-প্রতিরোধী ইন-অ্যাপ পেমেন্ট নোটিফিকেশন'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsNotificationOpen(false)}
              className="press-scale w-11 h-11 sm:w-9 sm:h-9 shrink-0 rounded-btn bg-surface-sunken hover:bg-surface-canvas border border-line text-ink flex items-center justify-center"
              aria-label={tr('Close notifications', 'নোটিফিকেশন বন্ধ করুন')}
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0 bg-surface-canvas">
          <div className="mx-5 mt-5 p-3.5 rounded-row bg-caution-soft flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-caution shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-caption">
              <p className="font-semibold text-caution">
                {tr('Anti-Spoofing Protection Active', 'ভুয়া মেসেজ প্রতিরোধ ব্যবস্থা সক্রিয়')}
              </p>
              <p className="text-ink mt-0.5">
                {tr(
                  'Only in-app receipts confirm payment. Fake SMS messages or edited screenshots never move real MFS wallet balances.',
                  'শুধুমাত্র ইন-অ্যাপ রসিদ পেমেন্ট নিশ্চিত করে। ভুয়া SMS বা এডিট করা স্ক্রিনশটে কখনো প্রকৃত ওয়ালেট ব্যালেন্স পরিবর্তন হয় না।'
                )}
              </p>
            </div>
          </div>

          <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
            <span className="text-caption text-ink-muted">
              {tr(
                `Recent alerts (${notifications.length})`,
                `সাম্প্রতিক অ্যালার্ট (${bnNum(notifications.length)}টি)`
              )}
            </span>
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="press-scale inline-flex items-center gap-1 min-h-[38px] px-2.5 rounded-full text-caption font-medium text-brand-ink hover:bg-brand-soft"
            >
              <CheckCheck className="w-4 h-4" aria-hidden="true" />
              {tr('Mark all read', 'সব পঠিত করুন')}
            </button>
          </div>

          <ul className="flex-1 overflow-y-auto overscroll-contain px-5 pb-safe-sheet space-y-3">
            {notifications.map((item) => (
              <li key={item.id} className="relative p-4 rounded-card bg-surface-card shadow-card">
                {item.unread && (
                  <span
                    className="absolute top-4 right-4 w-2 h-2 rounded-full bg-brand"
                    aria-label={tr('Unread', 'অপঠিত')}
                  />
                )}
                <div className="flex items-start gap-3">
                  <UserAvatar
                    name={item.senderName}
                    color={item.senderColor}
                    size="md"
                    verified={Boolean(item.senderVerified)}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 pr-4">
                      <p className="text-card-title text-ink leading-snug break-words">
                        {tr(item.senderName, item.senderNameBn)}
                      </p>
                      {item.amount && (
                        <span className="text-amount text-positive num-tabular shrink-0">
                          {fmtBDT(item.amount)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <Badge
                        variant={
                          item.kind === 'LEDGER_UPDATE'
                            ? 'purpose'
                            : item.kind === 'LIQUIDITY_ALERT'
                            ? 'sky'
                            : 'emerald'
                        }
                      >
                        {tr(item.walletLabel, item.walletLabelBn)}
                      </Badge>
                      {item.senderVerified === true && (
                        <span className="text-micro text-positive font-medium">
                          • {tr('KYC Verified', 'কেওয়াইসি যাচাইকৃত')}
                        </span>
                      )}
                      {item.senderVerified === false && (
                        <span className="text-micro text-caution font-semibold">
                          • {tr('Unverified recipient', 'পরিচয় যাচাই হয়নি')}
                        </span>
                      )}
                    </div>

                    <p className="text-caption text-ink-muted mt-2">“{tr(item.note, item.noteBn)}”</p>

                    {item.antiSpoofWarning && (
                      <div className="mt-2.5 px-2.5 py-1.5 rounded-pill bg-surface-canvas border border-line flex items-center gap-1.5 text-micro text-ink-muted">
                        <ShieldCheck className="w-3.5 h-3.5 text-positive shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        <span>
                          {tr(
                            'Only in-app receipts confirm payment',
                            'শুধুমাত্র ইন-অ্যাপ রসিদ পেমেন্ট নিশ্চিত করে'
                          )}
                        </span>
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2 text-micro text-ink-muted num-tabular">
                      <span>{tr(item.timestamp, item.timestampBn)}</span>
                      {item.txnId && <span className="font-mono truncate">{item.txnId}</span>}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
