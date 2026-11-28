import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Globe,
  Lock,
  Smartphone,
  ShieldAlert,
  Eye,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import { UserAvatar } from '../assets/BrandAssets';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import DemoBanner from '../components/common/DemoBanner';
import TransactionRow from '../components/wallet/TransactionRow';

function PreferenceToggle({ label, description, checked, onChange }) {
  return (
    <label className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4 cursor-pointer">
      <div className="min-w-0">
        <p className="text-body font-medium text-ink">{label}</p>
        <p className="text-caption text-ink-muted mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="relative inline-flex items-center justify-center h-11 w-14 shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        <span
          aria-hidden="true"
          className={`relative inline-flex items-center h-7 w-12 rounded-full transition-colors ${
            checked ? 'bg-surface-ink' : 'bg-ink-subtle'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-surface-card shadow-raised transition-transform ${
              checked ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </span>
      </button>
    </label>
  );
}

export default function ProfileSettings() {
  const {
    tr,
    bnNum,
    fmtBDT,
    user,
    language,
    setLanguage,
    updatePreferences,
    transactions,
    setActiveReceiptModal,
  } = usePurposePay();

  const [historyFilter, setHistoryFilter] = useState('ALL');

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'ALL') return transactions;
    if (historyFilter === 'PURPOSE') {
      return transactions.filter((t) => t.walletType === 'PURPOSE');
    }
    if (historyFilter === 'CASH_OUT') {
      return transactions.filter((t) => t.type === 'CASH_OUT');
    }
    return transactions.filter((t) => t.walletType === 'PERSONAL' && t.type !== 'CASH_OUT');
  }, [transactions, historyFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-title-lg text-ink">
            {tr('Profile, Privacy & Security Controls', 'প্রোফাইল, গোপনীয়তা ও নিরাপত্তা সেটিংস')}
          </h1>
          <p className="text-body text-ink/80 mt-1 max-w-2xl">
            {tr(
              'Manage KYC identity badges, Rich Send privacy settings, and full dual-wallet history.',
              'কেওয়াইসি পরিচয় ব্যাজ, রিচ সেন্ড গোপনীয়তা নিয়ন্ত্রণ এবং সম্পূর্ণ ডুয়াল-ওয়ালেট লেনদেন ইতিহাস পরিচালনা করুন।'
            )}
          </p>
        </div>
        <DemoBanner compact />
      </div>

      {/* User Identity Card */}
      <Card padding="p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <UserAvatar
              name={user.name}
              color={user.avatarColor}
              size="xl"
              verified={user.kycVerified}
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-title font-semibold text-ink">
                  {tr(user.name, user.nameBn)}
                </h2>
                <Badge variant="emerald" icon={<ShieldCheck className="w-3 h-3" aria-hidden="true" />}>
                  {tr(user.tier, user.tierBn)}
                </Badge>
              </div>
              <p className="text-body text-ink-muted num-tabular mt-1">
                {user.phone} · {tr('NID', 'জাতীয় পরিচয়পত্র')} {user.nidMasked}
              </p>
              <p className="text-caption text-brand-ink font-medium mt-0.5">
                {tr(user.linkedProvider, user.linkedProviderBn)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:min-w-[320px]">
            <div className="p-4 rounded-stat bg-stat-card">
              <span className="text-body text-white/80 block">
                {tr('Trust Score', 'আস্থা স্কোর')}
              </span>
              <span className="text-title font-semibold text-ink-inverse num-tabular mt-0.5 block">
                {bnNum(user.trustScore)}/{bnNum(100)}
              </span>
            </div>
            <div className="p-4 rounded-stat bg-stat-card">
              <span className="text-body text-white/80 block">
                {tr('Personal Balance', 'পার্সোনাল ব্যালেন্স')}
              </span>
              <span className="text-title font-semibold text-ink-inverse num-tabular mt-0.5 block">
                {fmtBDT(user.personalBalance)}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Interactive Preferences Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Language + Rich Send Privacy Controls */}
        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-brand-soft text-brand-ink flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="text-title text-ink">
              {tr('Language & Rich Send Privacy', 'ভাষা ও রিচ সেন্ড গোপনীয়তা')}
            </h3>
          </div>

          <div className="divide-y divide-line">
          {/* Language Switch */}
          <div className="pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-full bg-surface-sunken text-ink flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-body font-medium text-ink">
                  {tr('Interface Language', 'অ্যাপের ভাষা')}
                </p>
                <p className="text-caption text-ink-muted">
                  {tr(
                    'Reflects immediately across navigation & dashboard headers',
                    'পুরো অ্যাপের প্রতিটি সেকশন, ম্যাপ ও লেজারে তাৎক্ষণিকভাবে কার্যকর হয়'
                  )}
                </p>
              </div>
            </div>
            <div className="inline-flex self-start sm:self-auto p-1 rounded-full bg-surface-sunken shrink-0">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`min-h-[44px] px-4 rounded-full text-caption font-medium transition-colors ${
                  language === 'en' ? 'bg-surface-ink text-ink-inverse' : 'text-ink hover:bg-surface-card'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('bn')}
                aria-pressed={language === 'bn'}
                className={`min-h-[44px] px-4 rounded-full text-caption font-medium transition-colors ${
                  language === 'bn' ? 'bg-surface-ink text-ink-inverse' : 'text-ink hover:bg-surface-card'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>

          <div className="pt-4 divide-y divide-line">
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
              'Default to Anonymous Donor on Purpose Campaigns',
              'পারপাস ক্যাম্পেইনে ডিফল্টভাবে নাম গোপন রেখে অনুদান দিন'
            )}
            description={tr(
              'Pre-checks anonymous mode when contributing to public Purpose Wallets.',
              'পাবলিক পারপাস ওয়ালেটে অনুদান দেওয়ার সময় স্বয়ংক্রিয়ভাবে নাম গোপন মোড চালু রাখে।'
            )}
            checked={user.preferences.defaultAnonymousDonations}
            onChange={(val) => updatePreferences({ defaultAnonymousDonations: val })}
          />
          </div>
          </div>
        </Card>

        {/* Security Settings & Anti-Fraud */}
        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-surface-sunken text-ink flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="text-title text-ink">
              {tr('Security & Anti-Spoofing Controls', 'নিরাপত্তা ও প্রতারণা প্রতিরোধ ব্যবস্থা')}
            </h3>
          </div>

          <div className="divide-y divide-line">
          <PreferenceToggle
            label={tr(
              '4-Digit MFS PIN Confirmation Required',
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
              'Biometric Passkey Quick Unlock (Simulated)',
              'বায়োমেট্রিক পাস-কি আনলক (সিমুলেটেড)'
            )}
            description={tr(
              'Enables hardware fingerprint/FaceID sign-in on supported mobile devices.',
              'সমর্থিত মোবাইলে ফিঙ্গারপ্রিন্ট বা ফেস-আইডি দিয়ে দ্রুত প্রবেশ সক্রিয় করে।'
            )}
            checked={user.preferences.biometricEnabled}
            onChange={(val) => updatePreferences({ biometricEnabled: val })}
          />

          {/* Active Device Session */}
          <div className="pt-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-positive-soft flex items-center justify-center text-positive shrink-0">
                <Smartphone className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-body font-medium text-ink">
                  {tr(
                    'Active Prototype Session · Dhaka, BD',
                    'সক্রিয় প্রোটোটাইপ সেশন · ঢাকা, বাংলাদেশ'
                  )}
                </p>
                <p className="text-caption text-ink-muted">
                  {tr(
                    'Browser Client State · Zero External Server Storage',
                    'ব্রাউজার ক্লায়েন্ট স্টেট · কোনো বাহ্যিক সার্ভারে তথ্য জমা হয় না'
                  )}
                </p>
              </div>
            </div>
            <Badge variant="emerald" dot>
              {tr('Active', 'সক্রিয়')}
            </Badge>
          </div>
          </div>

          {/* Anti-Fraud Notice */}
          <div className="p-3.5 rounded-row bg-caution-soft flex items-start gap-2.5 text-caption">
            <ShieldAlert className="w-4 h-4 text-caution shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-caution">
              <strong className="font-semibold">{tr('Anti-Fraud Reminder:', 'প্রতারণা সতর্কবার্তা:')}</strong>{' '}
              {tr(
                'PurposePay agents and support never ask for your PIN or OTP. Always verify incoming transfers via official In-App Receipts, never SMS text alone.',
                'পারপাস-পে এজেন্ট বা কাস্টমার কেয়ার কখনো আপনার পিন বা ওটিপি জানতে চায় না। প্রাপ্ত টাকা সর্বদা অফিশিয়াল ইন-অ্যাপ রসিদের মাধ্যমে নিশ্চিত করুন, শুধুমাত্র SMS দেখে নয়।'
              )}
            </p>
          </div>
        </Card>
      </div>

      {/* Complete Personal & Purpose Transaction History */}
      <Card className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-title text-ink">
              {tr(
                'Complete Personal & Purpose Transaction History',
                'সম্পূর্ণ পার্সোনাল ও পারপাস লেনদেন ইতিহাস'
              )}
            </h3>
            <p className="text-caption text-ink-muted mt-0.5">
              {tr(
                'Select any transaction to open its verifiable In-App Receipt',
                'যেকোনো লেনদেনে ক্লিক করে যাচাইযোগ্য ইন-অ্যাপ রসিদ দেখুন'
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'ALL', label: tr('All', 'সব') },
              { id: 'PERSONAL', label: tr('Personal', 'পার্সোনাল') },
              { id: 'PURPOSE', label: tr('Purpose', 'পারপাস') },
              { id: 'CASH_OUT', label: tr('Cash-Out', 'ক্যাশ-আউট') },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHistoryFilter(tab.id)}
                aria-pressed={historyFilter === tab.id}
                className={`min-h-[44px] px-4 rounded-full text-caption font-medium border transition-colors ${
                  historyFilter === tab.id
                    ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                    : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredHistory.map((txn) => (
            <TransactionRow
              key={txn.id}
              transaction={txn}
              onSelect={(selected) => setActiveReceiptModal(selected)}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}
