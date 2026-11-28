import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Shield } from 'lucide-react';
import { PurposePayLogo, UserAvatar } from '../../assets/BrandAssets';
import DemoBanner from '../common/DemoBanner';
import { usePurposePay } from '../../context/PurposePayContext';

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

  return (
    <header className="sticky top-0 z-30 h-16 surface-glass">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left: Mobile Brand OR Desktop Tagline Pill */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link to="/" className="lg:hidden shrink-0">
            <PurposePayLogo size={32} compact lang={language} />
          </Link>

          <div className="hidden lg:flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-white/[0.035] text-ink-muted border border-white/[0.08] shadow-specular truncate">
              <Shield className="w-3.5 h-3.5 text-purpose-light shrink-0" />
              <span className="truncate">{t('tagline')}</span>
            </span>
          </div>

          <div className="hidden sm:block">
            <DemoBanner compact />
          </div>
        </div>

        {/* Right Controls: Segmented Language Switcher, Notification Bell, Profile Chip */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Segmented Language Pill EN | বাং */}
          <div
            role="group"
            aria-label={tr('Interface language switcher', 'ভাষা পরিবর্তন করুন')}
            className="inline-flex items-center p-0.5 rounded-xl bg-card border border-white/10 shadow-specular"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                language === 'en'
                  ? 'bg-purpose text-white shadow-sm'
                  : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('bn')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                language === 'bn'
                  ? 'bg-purpose text-white shadow-sm'
                  : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              বাং
            </button>
          </div>

          {/* Notification Bell */}
          <button
            type="button"
            onClick={() => setIsNotificationOpen(true)}
            aria-label={tr('Open notifications panel', 'নোটিফিকেশন প্যানেল খুলুন')}
            className="relative p-2 rounded-xl bg-card hover:bg-card-hover border border-white/10 shadow-specular text-ink-muted hover:text-ink-primary transition-all"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-purpose text-[10px] font-bold text-white flex items-center justify-center ring-2 ring-canvas num-tabular">
                {bnNum(unreadNotificationsCount)}
              </span>
            )}
          </button>

          {/* User Profile Link */}
          <Link
            to="/profile"
            className="flex items-center gap-2.5 pl-1 pr-2 sm:pr-3 py-1 rounded-xl bg-card hover:bg-card-hover border border-white/10 shadow-specular transition-all"
          >
            <UserAvatar
              name={user.name}
              color={user.avatarColor}
              size="sm"
              verified={user.kycVerified}
            />
            <div className="hidden md:flex flex-col text-left leading-tight">
              <span className="text-xs font-bold text-ink-primary">
                {tr(user.name, user.nameBn)}
              </span>
              <span className="text-[10px] text-liquidity-high font-semibold num-tabular">
                {tr(user.tier, user.tierBn)} · {bnNum(user.trustScore)}%
              </span>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
