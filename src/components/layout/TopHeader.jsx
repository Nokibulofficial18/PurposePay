import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, BookOpen } from 'lucide-react';
import { PurposePayLogo, UserAvatar } from '../../assets/BrandAssets';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Quiet 56px Top Bar:
 * - Warm off-white background with hairline bottom border (no oversized orange gradient).
 * - Holds the single visible "Demo data" indicator in the shell, EN/বাং switcher, notifications, and profile.
 * - Mobile controls use 44px touch targets.
 */
export default function TopHeader() {
  const {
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
    <header className="sticky top-0 z-30 pt-safe bg-surface-canvas/95 backdrop-blur-sm border-b border-line">
      <div className="w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Left: Mobile Brand Mark + Single Shell "Demo data" Indicator */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            to="/"
            className="lg:hidden shrink-0 rounded-btn py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
            aria-label="PurposePay home"
          >
            <span className="sm:hidden">
              <PurposePayLogo size={28} showWordmark={false} lang={language} />
            </span>
            <span className="hidden sm:inline-flex">
              <PurposePayLogo size={26} compact lang={language} />
            </span>
          </Link>

          <span
            data-testid="shell-demo-indicator"
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-pill bg-surface-sunken border border-line text-[11px] sm:text-micro font-medium text-ink-muted shrink-0 whitespace-nowrap"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" aria-hidden="true" />
            <span>{tr('Demo data', 'ডেমো ডেটা')}</span>
          </span>
        </div>

        {/* Right Controls: Walkthrough (mobile/tablet), Language Switch, Notifications, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsDemoWalkthroughOpen(true)}
            aria-label={tr('Open demo walkthrough', 'ডেমো গাইড খুলুন')}
            className="press-scale inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-2.5 sm:px-3 rounded-btn bg-surface-card hover:bg-surface-sunken border border-line-strong text-caption font-medium text-ink"
          >
            <BookOpen className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden sm:inline">{tr('Demo walkthrough', 'ডেমো গাইড')}</span>
          </button>

          {/* Segmented Language Switch EN | বাং */}
          <div
            role="group"
            aria-label={tr('Interface language switcher', 'ভাষা পরিবর্তন করুন')}
            className="relative inline-grid grid-cols-2 p-0.5 rounded-btn bg-surface-sunken border border-line"
          >
            <span
              aria-hidden="true"
              style={{
                transform: language === 'bn' ? 'translateX(100%)' : 'translateX(0%)',
              }}
              className="motion-spatial pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-[6px] bg-surface-ink transition-transform duration-state ease-out"
            />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`relative z-10 min-w-[38px] min-h-[38px] sm:min-h-[30px] px-2.5 rounded-[6px] text-micro font-medium transition-colors duration-fast ${
                language === 'en' ? 'text-ink-inverse' : 'text-ink-muted hover:text-ink'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('bn')}
              aria-pressed={language === 'bn'}
              className={`relative z-10 min-w-[38px] min-h-[38px] sm:min-h-[30px] px-2.5 rounded-[6px] text-micro font-medium transition-colors duration-fast ${
                language === 'bn' ? 'text-ink-inverse' : 'text-ink-muted hover:text-ink'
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
            className="press-scale relative w-11 h-11 sm:w-9 sm:h-9 rounded-btn bg-surface-card hover:bg-surface-sunken border border-line text-ink flex items-center justify-center"
          >
            <Bell className="w-4 h-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-surface-ink text-[11px] font-medium text-ink-inverse flex items-center justify-center num-tabular">
                {bnNum(unreadNotificationsCount)}
              </span>
            )}
          </button>

          {/* Profile Link */}
          <Link
            to="/profile"
            className="press-scale flex items-center gap-2 rounded-btn min-h-[44px] sm:min-h-[34px] px-1.5 sm:px-2 hover:bg-surface-sunken"
          >
            <span className="sr-only md:hidden">{tr(user.name, user.nameBn)}</span>
            <UserAvatar
              name={user.name}
              color={user.avatarColor}
              size="sm"
              verified={user.kycVerified}
            />
            <span className="hidden md:inline text-caption font-medium text-ink">
              {tr(user.name, user.nameBn)}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
