import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Globe,
  Lock,
  Smartphone,
  Eye,
  History,
  ArrowRight,
  User,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import { UserAvatar } from '../assets/BrandAssets';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

function PreferenceToggle({ label, description, checked, onChange, meta }) {
  return (
    <label className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 cursor-pointer">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-body font-medium text-ink leading-snug">{label}</p>
          {meta && <Badge variant="neutral">{meta}</Badge>}
        </div>
        <p className="text-caption text-ink-muted mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="press-scale relative inline-flex items-center justify-center min-h-[44px] w-14 shrink-0 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
      >
        <span
          aria-hidden="true"
          className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors duration-state ${
            checked ? 'bg-surface-ink' : 'bg-line-strong'
          }`}
        >
          <span
            className={`motion-spatial inline-block h-4 w-4 transform rounded-full bg-surface-card transition-transform duration-state ease-out ${
              checked ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </span>
      </button>
    </label>
  );
}

/*
 * Profile & Settings:
 * - Compact identity summary, then three focused tasks:
 *   1. Choose a language
 *   2. Control what recipients see (with live Sender-Card Preview bound to profile state)
 *   3. Manage simulated demo security settings
 * - Replaces repeated transaction history with a single link to Activity.
 */
export default function ProfileSettings() {
  const { tr, bnNum, fmtBDT, user, language, setLanguage, updatePreferences, transactions } =
    usePurposePay();

  return (
    <div className="space-y-6 w-full">
      {/* Page Heading */}
      <div data-stage="heading">
        <h1 className="page-heading text-ink">{tr('Profile & settings', 'প্রোফাইল ও সেটিংস')}</h1>
        <p className="text-caption text-ink-muted mt-1">
          {tr(
            'Choose a language, control what recipients see, and review simulated demo security settings',
            'ভাষা নির্বাচন করুন, প্রাপকের কাছে আপনার তথ্য নিয়ন্ত্রণ করুন এবং সিমুলেটেড নিরাপত্তা সেটিংস দেখুন'
          )}
        </p>
      </div>

      {/* Compact Identity Summary */}
      <div data-stage="controls">
        <Card padding="p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <UserAvatar
                name={user.name}
                color={user.avatarColor}
                size="lg"
                verified={user.kycVerified}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-title text-ink">{tr(user.name, user.nameBn)}</h2>
                  <Badge
                    variant="emerald"
                    icon={<ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />}
                  >
                    {tr(user.tier, user.tierBn)}
                  </Badge>
                </div>
                <p className="text-caption text-ink-muted num-tabular mt-0.5">
                  {user.phone} · {tr('NID', 'জাতীয় পরিচয়পত্র')} {user.nidMasked}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-caption num-tabular shrink-0">
              <div className="px-3.5 py-2 rounded-row bg-surface-canvas border border-line">
                <span className="text-micro text-ink-muted block">
                  {tr('Trust score', 'আস্থা স্কোর')}
                </span>
                <span className="font-semibold text-positive">
                  {bnNum(user.trustScore)}/{bnNum(100)}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Task 1: Choose a Language */}
      <Card padding="p-5" data-stage="primary">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <Globe className="w-4 h-4 text-ink-muted shrink-0 mt-1" strokeWidth={1.5} aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-card-title text-ink">{tr('Language', 'ভাষা নির্বাচন')}</h2>
              <p className="text-caption text-ink-muted mt-0.5">
                {tr(
                  'Applies immediately across balances, forms, maps, receipts, and ledgers',
                  'ব্যালেন্স, ফর্ম, ম্যাপ, রসিদ এবং লেজারে তাৎক্ষণিকভাবে প্রযোজ্য হয়'
                )}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label={tr('Select language', 'ভাষা নির্বাচন')}
            className="relative inline-grid grid-cols-2 p-0.5 rounded-btn bg-surface-sunken border border-line shrink-0"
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
              className={`relative z-10 min-w-[72px] min-h-[40px] sm:min-h-[34px] px-3 rounded-[6px] text-caption font-medium transition-colors duration-fast ${
                language === 'en' ? 'text-ink-inverse' : 'text-ink-muted hover:text-ink'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('bn')}
              aria-pressed={language === 'bn'}
              className={`relative z-10 min-w-[72px] min-h-[40px] sm:min-h-[34px] px-3 rounded-[6px] text-caption font-medium transition-colors duration-fast ${
                language === 'bn' ? 'text-ink-inverse' : 'text-ink-muted hover:text-ink'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>
      </Card>

      {/* Task 2: Control What Recipients See + Live Sender-Card Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card padding="p-5" className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <Eye className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="text-card-title text-ink">
              {tr('What recipients see', 'প্রাপক যা দেখতে পাবেন')}
            </h2>
          </div>

          <div className="divide-y divide-line">
            <PreferenceToggle
              label={tr('Show profile avatar on transfers', 'লেনদেনে প্রোফাইল অ্যাভাটার দেখান')}
              description={tr(
                'Helps recipients recognize your account inside in-app transfer alerts',
                'ইন-অ্যাপ লেনদেন অ্যালার্টে প্রাপককে আপনার অ্যাকাউন্ট চিনতে সহায়তা করে'
              )}
              checked={user.preferences.showPhotoOnTransfers}
              onChange={(val) => updatePreferences({ showPhotoOnTransfers: val })}
            />

            <PreferenceToggle
              label={tr('Show verified badge to recipients', 'প্রাপকের কাছে যাচাইকৃত ব্যাজ দেখান')}
              description={tr(
                'Displays your demo Tier-2 verification badge alongside your transfer receipt',
                'লেনদেনের রসিদের সাথে আপনার ডেমো টিয়ার-২ যাচাইকৃত ব্যাজ দেখায়'
              )}
              checked={user.preferences.showVerifiedBadge}
              onChange={(val) => updatePreferences({ showVerifiedBadge: val })}
            />

            <PreferenceToggle
              label={tr(
                'Donate anonymously by default',
                'ক্যাম্পেইনে ডিফল্টভাবে নাম গোপন রাখুন'
              )}
              description={tr(
                'Pre-selects anonymous mode when contributing to public campaigns',
                'পাবলিক ক্যাম্পেইনে অনুদান দেওয়ার সময় নাম গোপন মোড আগে থেকে চালু রাখে'
              )}
              checked={user.preferences.defaultAnonymousDonations}
              onChange={(val) => updatePreferences({ defaultAnonymousDonations: val })}
            />
          </div>
        </Card>

        {/* Live Recipient-View Sender-Card Preview (below Privacy on mobile, beside it on desktop) */}
        <Card
          padding="p-5"
          data-testid="sender-card-preview"
          className="lg:col-span-5 space-y-3 bg-surface-warm"
        >
          <p className="text-micro font-medium text-ink-muted">
            {tr('Live preview · What a recipient sees', 'লাইভ প্রিভিউ · প্রাপক যা দেখবেন')}
          </p>

          <div className="p-4 rounded-row bg-surface-card border border-line space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {user.preferences.showPhotoOnTransfers ? (
                  <UserAvatar
                    name={user.name}
                    color={user.avatarColor}
                    size="md"
                    verified={Boolean(user.preferences.showVerifiedBadge)}
                  />
                ) : (
                  <span
                    data-testid="preview-hidden-avatar"
                    className="w-10 h-10 rounded-full bg-surface-sunken border border-line flex items-center justify-center text-ink-muted shrink-0"
                  >
                    <User className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-card-title text-ink leading-snug truncate">
                      {tr(user.name, user.nameBn)}
                    </p>
                    {user.preferences.showVerifiedBadge && (
                      <Badge
                        variant="emerald"
                        icon={<ShieldCheck className="w-3 h-3" strokeWidth={1.5} />}
                      >
                        {tr('Verified', 'যাচাইকৃত')}
                      </Badge>
                    )}
                  </div>
                  <p className="text-micro text-ink-muted num-tabular mt-0.5">
                    {user.maskedPhone}
                  </p>
                </div>
              </div>

              <span className="text-amount font-semibold text-positive num-tabular shrink-0">
                +{fmtBDT(1500)}
              </span>
            </div>

            <div className="pt-2.5 border-t border-line flex items-center justify-between gap-2 text-micro text-ink-muted">
              <span>{tr('Public campaign ledger name', 'পাবলিক লেজারে নাম')}</span>
              <span className="font-medium text-ink">
                {user.preferences.defaultAnonymousDonations
                  ? tr('Anonymous donor', 'নাম প্রকাশে অনিচ্ছুক দাতা')
                  : tr(user.name, user.nameBn)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Task 3: Manage Simulated Demo Security Settings */}
      <Card padding="p-5" data-stage="secondary" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="text-card-title text-ink">
              {tr('Demo security settings', 'ডেমো নিরাপত্তা সেটিংস')}
            </h2>
          </div>
          <Badge variant="neutral">{tr('Simulated locally', 'লোকালি সিমুলেটেড')}</Badge>
        </div>

        <div className="divide-y divide-line">
          <PreferenceToggle
            label={tr('4-digit MFS PIN confirmation', '৪ সংখ্যার এমএফএস পিন নিশ্চিতকরণ')}
            description={tr(
              'Prompts for demo PIN 1234 before confirming outgoing transfers',
              'টাকা পাঠানোর আগে ডেমো পিন ১২৩৪ যাচাই করে'
            )}
            meta={tr('Simulated', 'সিমুলেটেড')}
            checked={user.preferences.pinLockEnabled}
            onChange={(val) => updatePreferences({ pinLockEnabled: val })}
          />

          <PreferenceToggle
            label={tr('Biometric quick unlock', 'বায়োমেট্রিক দ্রুত আনলক')}
            description={tr(
              'Simulated device lock preference stored only in browser memory',
              'শুধুমাত্র ব্রাউজার মেমোরিতে সংরক্ষিত সিমুলেটেড ডিভাইস লক পছন্দ'
            )}
            meta={tr('Simulated', 'সিমুলেটেড')}
            checked={user.preferences.biometricEnabled}
            onChange={(val) => updatePreferences({ biometricEnabled: val })}
          />

          <div className="pt-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Smartphone className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-body font-medium text-ink">
                  {tr('Active browser session', 'সক্রিয় ব্রাউজার সেশন')}
                </p>
                <p className="text-caption text-ink-muted">
                  {tr('Local in-memory prototype state only', 'শুধুমাত্র লোকাল ইন-মেমোরি প্রোটোটাইপ স্টেট')}
                </p>
              </div>
            </div>
            <Badge variant="emerald" dot>
              {tr('Active', 'সক্রিয়')}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Link to Activity (Replaces Repeated Transaction History) */}
      <Card padding="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <History className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-card-title text-ink">{tr('Activity statement', 'লেনদেনের বিবরণী')}</h2>
              <p className="text-caption text-ink-muted num-tabular">
                {tr(
                  `${transactions.length} recorded transactions with receipts`,
                  `রসিদসহ ${bnNum(transactions.length)}টি তালিকাভুক্ত লেনদেন`
                )}
              </p>
            </div>
          </div>

          <Link
            to="/activity"
            className="press-scale min-h-[44px] sm:min-h-[36px] px-3.5 rounded-btn bg-surface-card hover:bg-surface-sunken border border-line-strong text-caption font-medium text-ink inline-flex items-center gap-1.5 shrink-0"
          >
            <span>{tr('Open Activity', 'লেনদেন দেখুন')}</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </Card>
    </div>
  );
}
