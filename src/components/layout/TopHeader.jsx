import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Sparkles } from 'lucide-react';
import { PurposePayLogo, UserAvatar } from '../../assets/BrandAssets';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Mobile-optimized compact header inside the orange gradient band:
 * - Safe-area top inset respected on notched phones.
 * - Full user greeting shown cleanly on Home without truncating the user's name on 360px–390px screens.
 * - Subpages stay ultra-compact on mobile so task headings and inputs appear immediately.
 */
export default function TopHeader() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isWideRoute = pathname === '/campaigns' || pathname === '/agents';

  const {
    t,
    tr,
    bnNum,
    language,
    setLanguage,
    user,
    unreadNotificationsCount,
    setIsNotificationOpen,
    setIsDemoWalkthroughOpen,
  } = usePurposePay();

  return (
    <header className="relative z-20 pt-safe">
      <div
        className={`${
          isWideRoute
            ? 'w-full px-4 sm:px-6 lg:pl-[28px] lg:pr-[40px]'
            : 'max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8'
        } pt-1.5 sm:pt-3 pb-1`}
      >
        <div className="flex items-center justify-between gap-2">
          {/* Left: Mobile Brand OR Desktop Greeting */}
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/"
              className="lg:hidden shrink-0 rounded-btn py-1"
              aria-label="PurposePay home"
            >
              <PurposePayLogo size={28} compact lang={language} />
            </Link>

            <div className="hidden lg:flex items-center gap-2.5 min-w-0">
              <p className="text-body text-ink truncate">
                <span className="text-ink/80">{t('welcomeBack')}</span>{' '}
                <strong className="font-semibold text-ink">{tr(user.name, user.nameBn)}</strong>
              </p>
            </div>
          </div>

          {/* Right Controls: Demo Walkthrough, Language Switch, Bell, Profile */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Subpages on mobile get a compact Demo icon/pill in row 1; sm+ always shows Demo walkthrough */}
            <button
              type="button"
              onClick={() => setIsDemoWalkthroughOpen(true)}
              aria-label={tr('Open demo walkthrough', 'ডেমো গাইড খুলুন')}
              title={tr('Demo walkthrough', 'ডেমো গাইড')}
              className={`press-scale items-center justify-center gap-1.5 min-h-[36px] sm:min-h-[38px] px-2 sm:px-3 rounded-full bg-caution-soft hover:brightness-95 text-caution text-micro sm:text-caption font-semibold ${
                isHome ? 'hidden sm:inline-flex' : 'inline-flex'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{tr('Demo walkthrough', 'ডেমো গাইড')}</span>
              <span className="hidden min-[400px]:inline sm:hidden">{tr('Demo', 'ডেমো')}</span>
            </button>

            {/* Segmented Language Switch EN | বাং */}
            <div
              role="group"
              aria-label={tr('Interface language switcher', 'ভাষা পরিবর্তন করুন')}
              className="relative inline-grid grid-cols-2 p-0.5 rounded-full bg-white/35"
            >
              <span
                aria-hidden="true"
                style={{
                  transform: language === 'bn' ? 'translateX(100%)' : 'translateX(0%)',
                }}
                className="motion-spatial pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-surface-ink transition-transform duration-state ease-out"
              />
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`relative z-10 min-w-[34px] min-h-[34px] px-2 rounded-full text-micro sm:text-caption font-semibold transition-colors duration-fast ${
                  language === 'en' ? 'text-ink-inverse' : 'text-ink hover:text-ink/75'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('bn')}
                aria-pressed={language === 'bn'}
                className={`relative z-10 min-w-[34px] min-h-[34px] px-2 rounded-full text-micro sm:text-caption font-semibold transition-colors duration-fast ${
                  language === 'bn' ? 'text-ink-inverse' : 'text-ink hover:text-ink/75'
                }`}
              >
                বাং
              </button>
            </div>

            {/* Notification Bell (40x40+ hit area) */}
            <button
              type="button"
              onClick={() => setIsNotificationOpen(true)}
              aria-label={tr('Open notifications panel', 'নোটিফিকেশন প্যানেল খুলুন')}
              className="press-scale relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/35 hover:bg-white/50 text-ink flex items-center justify-center"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-surface-ink text-micro font-semibold text-ink-inverse flex items-center justify-center num-tabular">
                  {bnNum(unreadNotificationsCount)}
                </span>
              )}
            </button>

            {/* Profile Link */}
            <Link
              to="/profile"
              className="press-scale flex items-center gap-2 rounded-full p-0.5 md:pr-3 md:bg-white/35 md:hover:bg-white/50"
            >
              <span className="sr-only md:hidden">{tr(user.name, user.nameBn)}</span>
              <span className="rounded-full ring-2 ring-white/75 inline-flex">
                <UserAvatar
                  name={user.name}
                  color={user.avatarColor}
                  size="sm"
                  verified={user.kycVerified}
                />
              </span>
              <span className="hidden md:flex flex-col text-left leading-tight">
                <span className="text-caption font-semibold text-ink">
                  {tr(user.name, user.nameBn)}
                </span>
                <span className="text-micro text-ink/75 num-tabular">
                  {tr(user.tier, user.tierBn)}
                </span>
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Home Greeting + Single Demo Walkthrough Pill (unclipped full name even on 360px) */}
        {isHome && (
          <div className="lg:hidden mt-2 flex items-center justify-between gap-2">
            <p className="text-caption text-ink min-w-0 leading-snug">
              <span className="text-ink/80">{t('welcomeBack')}</span>{' '}
              <strong className="font-semibold text-ink">{tr(user.name, user.nameBn)}</strong>
            </p>
            <button
              type="button"
              onClick={() => setIsDemoWalkthroughOpen(true)}
              className="press-scale sm:hidden inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-full bg-caution-soft text-caution text-micro font-semibold shrink-0"
            >
              <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{tr('Demo guide', 'ডেমো গাইড')}</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
