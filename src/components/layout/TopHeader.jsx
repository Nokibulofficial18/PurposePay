import React from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { PurposePayLogo, UserAvatar } from '../../assets/BrandAssets';
import DemoBanner from '../common/DemoBanner';
import { usePurposePay } from '../../context/PurposePayContext';

/* Header sits on the orange band (design: brand lockup left, bell + avatar right). */
export default function TopHeader() {
  const {
    t,
    tr,
    bnNum,
    language,
    setLanguage,
    user,
    unreadNotificationsCount,
    setIsNotificationOpen,
  } = usePurposePay();

  const langBtn = (code, label) => (
    <button
      type="button"
      onClick={() => setLanguage(code)}
      aria-pressed={language === code}
      className={`min-w-[40px] h-9 px-2.5 rounded-full text-caption font-medium transition-colors ${
        language === code ? 'bg-surface-ink text-ink-inverse' : 'text-ink hover:bg-white/40'
      }`}
    >
      {label}
    </button>
  );

  return (
    <header className="relative z-20">
      <div className="max-w-[1200px] mx-auto h-[72px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/" className="lg:hidden shrink-0 rounded-btn" aria-label="PurposePay home">
            <PurposePayLogo size={34} compact lang={language} />
          </Link>

          <p className="hidden lg:block text-body font-medium text-ink truncate">{t('tagline')}</p>

          <div className="hidden sm:block">
            <DemoBanner compact />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div
            role="group"
            aria-label={tr('Interface language switcher', 'ভাষা পরিবর্তন করুন')}
            className="inline-flex items-center p-1 rounded-full bg-white/30"
          >
            {langBtn('en', 'EN')}
            {langBtn('bn', 'বাং')}
          </div>

          <button
            type="button"
            onClick={() => setIsNotificationOpen(true)}
            aria-label={tr('Open notifications panel', 'নোটিফিকেশন প্যানেল খুলুন')}
            className="relative w-11 h-11 rounded-full bg-white/30 hover:bg-white/45 text-ink flex items-center justify-center transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-surface-ink text-micro font-semibold text-ink-inverse flex items-center justify-center num-tabular">
                {bnNum(unreadNotificationsCount)}
              </span>
            )}
          </button>

          <Link
            to="/profile"
            className="flex items-center gap-2.5 rounded-full md:pr-3 md:bg-white/30 md:hover:bg-white/45 transition-colors"
          >
            <span className="sr-only md:hidden">{tr(user.name, user.nameBn)}</span>
            <span className="rounded-full ring-2 ring-white/70 inline-flex">
              <UserAvatar
                name={user.name}
                color={user.avatarColor}
                size="md"
                verified={user.kycVerified}
              />
            </span>
            <span className="hidden md:flex flex-col text-left leading-tight">
              <span className="text-caption font-semibold text-ink">{tr(user.name, user.nameBn)}</span>
              <span className="text-micro text-ink/75 num-tabular">
                {tr(user.tier, user.tierBn)} · {bnNum(user.trustScore)}%
              </span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
