import React from 'react';
import { X, ShieldAlert, CheckCheck, Sparkles } from 'lucide-react';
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

  if (!isNotificationOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[65] flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={() => setIsNotificationOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={tr('Notifications and Rich Send Alerts', 'নোটিফিকেশন ও রিচ সেন্ড অ্যালার্ট')}
    >
      <div
        className="w-full max-w-md bg-sidebar border-l border-white/10 h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/[0.07] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-ink-primary">
                {tr('Verified Activity Alerts', 'যাচাইকৃত লেনদেন অ্যালার্ট')}
              </h3>
              <Badge variant="purpose">{tr('Rich Send', 'রিচ সেন্ড')}</Badge>
            </div>
            <p className="text-xs text-ink-muted mt-0.5">
              {tr(
                'Authenticated in-app notifications with anti-spoofing protection',
                'প্রতারণা-প্রতিরোধী যাচাইকৃত ইন-অ্যাপ পেমেন্ট নোটিফিকেশন'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsNotificationOpen(false)}
            className="p-2 rounded-xl text-ink-muted hover:text-ink-primary hover:bg-white/[0.06]"
            aria-label={tr('Close notifications', 'নোটিফিকেশন বন্ধ করুন')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Anti-Spoofing Institutional Security Callout */}
        <div className="mx-5 mt-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/25 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-liquidity-medium shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-bold text-amber-200">
              {tr('Anti-Spoofing Protection Active', 'ভুয়া মেসেজ প্রতিরোধ ব্যবস্থা সক্রিয়')}
            </p>
            <p className="text-amber-100/80 mt-0.5">
              {tr(
                'Only in-app receipts confirm payment. Fake SMS messages or edited screenshots never move real MFS wallet balances.',
                'শুধুমাত্র ইন-অ্যাপ রসিদ পেমেন্ট নিশ্চিত করে। ভুয়া SMS বা এডিট করা স্ক্রিনশটে কখনো প্রকৃত ওয়ালেট ব্যালেন্স পরিবর্তন হয় না।'
              )}
            </p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="px-5 pt-4 pb-2 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
            {tr(
              `Recent Rich Notifications (${notifications.length})`,
              `সাম্প্রতিক রিচ নোটিফিকেশন (${bnNum(notifications.length)}টি)`
            )}
          </span>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1 text-xs font-semibold text-purpose-light hover:text-white transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            {tr('Mark all read', 'সব পঠিত করুন')}
          </button>
        </div>

        {/* Feed */}
        <div className="flex-1 overflow-y-auto px-5 pb-6 space-y-3">
          {notifications.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition-colors ${
                item.unread
                  ? 'bg-card border-purpose/35 shadow-purpose-glow'
                  : 'bg-card/70 border-white/[0.07]'
              }`}
            >
              <div className="flex items-start gap-3">
                <UserAvatar
                  name={item.senderName}
                  color={item.senderColor}
                  size="md"
                  verified={item.senderVerified}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-ink-primary truncate">
                      {tr(item.senderName, item.senderNameBn)}
                    </p>
                    {item.amount && (
                      <span className="text-sm font-bold text-liquidity-high num-tabular shrink-0">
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
                    {item.senderVerified && (
                      <span className="text-[11px] text-liquidity-high font-medium">
                        • {tr('KYC Verified', 'কেওয়াইসি যাচাইকৃত')}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-ink-muted mt-2 leading-relaxed">
                    “{tr(item.note, item.noteBn)}”
                  </p>

                  {item.antiSpoofWarning && (
                    <div className="mt-2.5 px-2.5 py-1.5 rounded-lg bg-canvas/80 border border-white/[0.06] flex items-center gap-1.5 text-[11px] text-sky-electric">
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>
                        {tr(
                          'Only in-app receipts confirm payment',
                          'শুধুমাত্র ইন-অ্যাপ রসিদ পেমেন্ট নিশ্চিত করে'
                        )}
                      </span>
                    </div>
                  )}

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-subtle num-tabular">
                    <span>{tr(item.timestamp, item.timestampBn)}</span>
                    {item.txnId && <span className="font-mono">{item.txnId}</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
