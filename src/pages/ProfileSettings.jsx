import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Globe,
  Lock,
  Smartphone,
  ShieldAlert,
  Eye,
  History,
  ArrowRight,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import { UserAvatar } from '../assets/BrandAssets';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

function PreferenceToggle({ label, description, checked, onChange }) {
  return (
    <label className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4 cursor-pointer">
      <div className="min-w-0">
        <p className="text-body font-medium text-ink leading-snug">{label}</p>
        <p className="text-caption text-ink-muted mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="press-scale relative inline-flex items-center justify-center h-11 w-14 shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        <span
          aria-hidden="true"
          className={`relative inline-flex items-center h-7 w-12 rounded-full transition-colors duration-state ${
            checked ? 'bg-surface-ink' : 'bg-ink-subtle'
          }`}
        >
          <span
            className={`motion-spatial inline-block h-5 w-5 transform rounded-full bg-surface-card shadow-raised transition-transform duration-state ease-out ${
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
 * - Cleanly grouped into Identity, Language, Privacy, and Security.
 * - Full transaction history lives at /activity (reachable from "See all activity" on Home and linked below).
 */
export default function ProfileSettings() {
  const {
    tr,
    bnNum,
    user,
    language,
    setLanguage,
    updatePreferences,
    transactions,
  } = usePurposePay();

  return (
    <div className="space-y-6 w-full">
      {/* Page Heading */}
      <div data-stage="heading">
        <h1 className="page-heading text-ink">
          {tr('Profile & Settings', 'প্রোফাইল ও সেটিংস')}
        </h1>
        <p className="text-caption sm:text-body text-ink-muted mt-1">
          {tr(
            'Manage your verified identity, language preference, privacy, and security controls.',
            'আপনার যাচাইকৃত পরিচয়, ভাষা, গোপনীয়তা এবং নিরাপত্তা নিয়ন্ত্রণ পরিচালনা করুন।'
          )}
        </p>
      </div>

      {/* Top Row on Wide Screens: 1. Identity (Left 7) + 2. Language (Right 5) */}
      <div data-stage="controls" className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <Card padding="p-5 sm:p-6" className="xl:col-span-7 flex flex-col justify-center">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <UserAvatar
                name={user.name}
                color={user.avatarColor}
                size="xl"
                verified={user.kycVerified}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-title text-ink">{tr(user.name, user.nameBn)}</h2>
                  <Badge
                    variant="emerald"
                    icon={<ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />}
                  >
                    {tr(user.tier, user.tierBn)}
                  </Badge>
                </div>
                <p className="text-caption sm:text-body text-ink-muted num-tabular mt-1">
                  {user.phone} · {tr('NID', 'জাতীয় পরিচয়পত্র')} {user.nidMasked}
                </p>
                <p className="text-caption text-brand-ink font-medium mt-0.5">
                  {tr(user.linkedProvider, user.linkedProviderBn)}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 rounded-row bg-positive-soft text-left sm:text-right shrink-0">
              <span className="text-caption text-ink block">
                {tr('Trust score', 'আস্থা স্কোর')}
              </span>
              <span className="text-title font-bold text-positive num-tabular">
                {bnNum(user.trustScore)}/{bnNum(100)}
              </span>
            </div>
          </div>
        </Card>

        <Card padding="p-5 sm:p-6" className="xl:col-span-5 flex flex-col justify-center">
          <div className="flex flex-col sm:flex-row xl:flex-col 2xl:flex-row sm:items-center xl:items-start 2xl:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <span className="w-10 h-10 rounded-full bg-surface-sunken text-ink flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-title text-ink">
                  {tr('Language', 'ভাষা নির্বাচন')}
                </h2>
                <p className="text-caption text-ink-muted mt-0.5">
                  {tr(
                    'Applies immediately across balances, forms, maps, receipts, and ledgers.',
                    'ব্যালেন্স, ফর্ম, ম্যাপ, রসিদ এবং লেজারে তাৎক্ষণিকভাবে প্রযোজ্য হয়।'
                  )}
                </p>
              </div>
            </div>

            {/* Equal-width segmented switch keeps keyboard focus & thumb geometry rock-steady across EN/বাং */}
            <div className="relative inline-grid grid-cols-2 p-1 rounded-full bg-surface-sunken self-start sm:self-auto xl:self-start 2xl:self-auto shrink-0">
              <span
                aria-hidden="true"
                style={{
                  transform: language === 'bn' ? 'translateX(100%)' : 'translateX(0%)',
                }}
                className="motion-spatial pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-surface-ink transition-transform duration-state ease-out"
              />
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`relative z-10 min-w-[92px] min-h-[40px] px-4 rounded-full text-caption font-semibold transition-colors duration-fast ${
                  language === 'en' ? 'text-ink-inverse' : 'text-ink hover:text-ink/75'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('bn')}
                aria-pressed={language === 'bn'}
                className={`relative z-10 min-w-[92px] min-h-[40px] px-4 rounded-full text-caption font-semibold transition-colors duration-fast ${
                  language === 'bn' ? 'text-ink-inverse' : 'text-ink hover:text-ink/75'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>
        </Card>
      </div>

      {/* 3. Privacy & 4. Security */}
      <div data-stage="primary" className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <Card padding="p-5 sm:p-6" className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-brand-soft text-brand-ink flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 className="text-title text-ink">
              {tr('Privacy', 'গোপনীয়তা সেটিংস')}
            </h2>
          </div>

          <div className="divide-y divide-line">
            <PreferenceToggle
              label={tr(
                'Show profile avatar on Rich Send transfers',
                'রিচ সেন্ড ট্রান্সফারে প্রোফাইল অ্যাভাটার দেখান'
              )}
              description={tr(
                'Helps recipients visually verify your identity inside PurposePay.',
                'প্রাপককে পারপাস-পে অ্যাপের ভেতরে আপনার পরিচয় চিনতে সহায়তা করে।'
              )}
              checked={user.preferences.showPhotoOnTransfers}
              onChange={(val) => updatePreferences({ showPhotoOnTransfers: val })}
            />

            <PreferenceToggle
              label={tr(
                'Show KYC Verified badge to recipients',
                'প্রাপকদের কাছে কেওয়াইসি ভেরিফায়েড ব্যাজ দেখান'
              )}
              description={tr(
                'Displays Tier-2 verification seal alongside your payment receipt.',
                'আপনার পেমেন্ট রসিদের সাথে টিয়ার-২ ভেরিফিকেশন সিল প্রদর্শন করে।'
              )}
              checked={user.preferences.showVerifiedBadge}
              onChange={(val) => updatePreferences({ showVerifiedBadge: val })}
            />

            <PreferenceToggle
              label={tr(
                'Default to anonymous donor on campaigns',
                'ক্যাম্পেইনে ডিফল্টভাবে নাম গোপন রেখে অনুদান দিন'
              )}
              description={tr(
                'Pre-selects anonymous mode when contributing to public Purpose campaigns.',
                'পাবলিক ক্যাম্পেইনে অনুদান দেওয়ার সময় নাম গোপন মোড চালু রাখে।'
              )}
              checked={user.preferences.defaultAnonymousDonations}
              onChange={(val) => updatePreferences({ defaultAnonymousDonations: val })}
            />
          </div>
        </Card>

        <Card padding="p-5 sm:p-6" className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-surface-sunken text-ink flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 className="text-title text-ink">
              {tr('Security', 'নিরাপত্তা নিয়ন্ত্রণ')}
            </h2>
          </div>

          <div className="divide-y divide-line">
            <PreferenceToggle
              label={tr(
                '4-digit MFS PIN confirmation required',
                '৪ সংখ্যার এমএফএস পিন নিশ্চিতকরণ আবশ্যক'
              )}
              description={tr(
                'Prompts for PIN (1234 in prototype) on every outgoing transfer.',
                'প্রতিটি টাকা পাঠানোর সময় গোপন পিন (প্রোটোটাইপে ১২৩৪) যাচাই করে।'
              )}
              checked={user.preferences.pinLockEnabled}
              onChange={(val) => updatePreferences({ pinLockEnabled: val })}
            />

            <PreferenceToggle
              label={tr(
                'Biometric passkey quick unlock (simulated)',
                'বায়োমেট্রিক পাস-কি আনলক (সিমুলেটেড)'
              )}
              description={tr(
                'Enables hardware fingerprint/FaceID sign-in on supported devices.',
                'সমর্থিত ডিভাইসে ফিঙ্গারপ্রিন্ট বা ফেস-আইডি দিয়ে দ্রুত প্রবেশ সক্রিয় করে।'
              )}
              checked={user.preferences.biometricEnabled}
              onChange={(val) => updatePreferences({ biometricEnabled: val })}
            />

            <div className="pt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-positive-soft flex items-center justify-center text-positive shrink-0">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-card-title text-ink">
                    {tr('Active browser session · Dhaka', 'সক্রিয় ব্রাউজার সেশন · ঢাকা')}
                  </p>
                  <p className="text-caption text-ink-muted">
                    {tr('Local client state only', 'শুধুমাত্র লোকাল ব্রাউজার স্টেট')}
                  </p>
                </div>
              </div>
              <Badge variant="emerald" dot>
                {tr('Active', 'সক্রিয়')}
              </Badge>
            </div>
          </div>

          <div className="p-3.5 rounded-row bg-caution-soft flex items-start gap-2.5 text-caption">
            <ShieldAlert className="w-4 h-4 text-caution shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-caution">
              <strong className="font-semibold">
                {tr('Anti-fraud reminder:', 'প্রতারণা সতর্কবার্তা:')}
              </strong>{' '}
              {tr(
                'Never share your PIN or OTP. Only in-app receipts confirm real payments.',
                'কখনো পিন বা ওটিপি শেয়ার করবেন না। শুধুমাত্র ইন-অ্যাপ রসিদ পেমেন্ট নিশ্চিত করে।'
              )}
            </p>
          </div>
        </Card>
      </div>

      {/* Link to Dedicated Activity & Insights View */}
      <div data-stage="secondary">
        <Card padding="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-surface-sunken text-ink flex items-center justify-center shrink-0">
              <History className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-card-title text-ink">
                {tr('Transaction history & 7-day insights', 'সম্পূর্ণ লেনদেন ইতিহাস ও ৭ দিনের বিশ্লেষণ')}
              </h2>
              <p className="text-caption text-ink-muted num-tabular">
                {tr(
                  `${transactions.length} recorded transactions with verifiable receipts`,
                  `যাচাইযোগ্য রসিদসহ মোট ${bnNum(transactions.length)}টি লেনদেন`
                )}
              </p>
            </div>
          </div>

          <Link
            to="/activity"
            className="press-scale min-h-[44px] px-4 py-2 rounded-btn bg-surface-ink text-ink-inverse text-caption font-semibold inline-flex items-center justify-center gap-2 shrink-0"
          >
            <span>{tr('See all activity', 'সব লেনদেন দেখুন')}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
