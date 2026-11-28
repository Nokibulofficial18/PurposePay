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
    <label className="p-3.5 rounded-2xl bg-canvas/70 border border-white/[0.07] flex items-center justify-between gap-4 cursor-pointer hover:border-white/15 transition-colors">
      <div>
        <p className="text-xs sm:text-sm font-bold text-ink-primary">{label}</p>
        <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors ${
          checked
            ? 'bg-purpose border-purpose-light'
            : 'bg-white/10 border-white/15'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform mt-0.5 ${
            checked ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink-primary">
            {tr('Profile, Privacy & Security Controls', 'প্রোফাইল, গোপনীয়তা ও নিরাপত্তা সেটিংস')}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            {tr(
              'Manage KYC identity badges, Rich Send privacy settings, and full dual-wallet history.',
              'কেওয়াইসি পরিচয় ব্যাজ, রিচ সেন্ড গোপনীয়তা নিয়ন্ত্রণ এবং সম্পূর্ণ ডুয়াল-ওয়ালেট লেনদেন ইতিহাস পরিচালনা করুন।'
            )}
          </p>
        </div>
        <DemoBanner compact />
      </div>

      {/* User Identity Card */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <UserAvatar
              name={user.name}
              color={user.avatarColor}
              size="xl"
              verified={user.kycVerified}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-ink-primary">
                  {tr(user.name, user.nameBn)}
                </h2>
                <Badge variant="emerald" icon={<ShieldCheck className="w-3 h-3" />}>
                  {tr(user.tier, user.tierBn)}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-ink-muted num-tabular mt-1">
                {user.phone} · {tr('NID', 'জাতীয় পরিচয়পত্র')} {user.nidMasked}
              </p>
              <p className="text-xs text-sky-electric font-medium mt-0.5">
                {tr(user.linkedProvider, user.linkedProviderBn)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[270px]">
            <div className="p-3.5 rounded-2xl bg-canvas/80 border border-white/[0.07]">
              <span className="text-[11px] text-ink-muted block">
                {tr('Trust Score', 'আস্থা স্কোর')}
              </span>
              <span className="text-xl font-extrabold text-liquidity-high num-tabular mt-0.5 block">
                {bnNum(user.trustScore)}/{bnNum(100)}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-canvas/80 border border-white/[0.07]">
              <span className="text-[11px] text-ink-muted block">
                {tr('Personal Balance', 'পার্সোনাল ব্যালেন্স')}
              </span>
              <span className="text-xl font-extrabold text-ink-primary num-tabular mt-0.5 block">
                {fmtBDT(user.personalBalance)}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Interactive Preferences Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Language + Rich Send Privacy Controls */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-purpose-light" />
            <h3 className="text-base font-bold text-ink-primary">
              {tr('Language & Rich Send Privacy', 'ভাষা ও রিচ সেন্ড গোপনীয়তা')}
            </h3>
          </div>

          {/* Language Switch */}
          <div className="p-3.5 rounded-2xl bg-canvas/70 border border-white/[0.07] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-sky-electric" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-ink-primary">
                  {tr('Interface Language', 'অ্যাপের ভাষা')}
                </p>
                <p className="text-xs text-ink-muted">
                  {tr(
                    'Reflects immediately across navigation & dashboard headers',
                    'পুরো অ্যাপের প্রতিটি সেকশন, ম্যাপ ও লেজারে তাৎক্ষণিকভাবে কার্যকর হয়'
                  )}
                </p>
              </div>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-card border border-white/10">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  language === 'en' ? 'bg-purpose text-white' : 'text-ink-muted'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('bn')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  language === 'bn' ? 'bg-purpose text-white' : 'text-ink-muted'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>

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
        </Card>

        {/* Security Settings & Anti-Fraud */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-sky-electric" />
            <h3 className="text-base font-bold text-ink-primary">
              {tr('Security & Anti-Spoofing Controls', 'নিরাপত্তা ও প্রতারণা প্রতিরোধ ব্যবস্থা')}
            </h3>
          </div>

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
          <div className="p-3.5 rounded-2xl bg-canvas/70 border border-white/[0.07] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-liquidity-high/15 border border-liquidity-high/30 flex items-center justify-center text-liquidity-high">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-ink-primary">
                  {tr(
                    'Active Prototype Session · Dhaka, BD',
                    'সক্রিয় প্রোটোটাইপ সেশন · ঢাকা, বাংলাদেশ'
                  )}
                </p>
                <p className="text-[11px] text-ink-muted">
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

          {/* Anti-Fraud Notice */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/25 flex items-start gap-2.5 text-xs">
            <ShieldAlert className="w-4 h-4 text-liquidity-medium shrink-0 mt-0.5" />
            <p className="text-amber-100/90 leading-relaxed">
              <strong>{tr('Anti-Fraud Reminder:', 'প্রতারণা সতর্কবার্তা:')}</strong>{' '}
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-ink-primary">
              {tr(
                'Complete Personal & Purpose Transaction History',
                'সম্পূর্ণ পার্সোনাল ও পারপাস লেনদেন ইতিহাস'
              )}
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              {tr(
                'Select any transaction to open its verifiable In-App Receipt',
                'যেকোনো লেনদেনে ক্লিক করে যাচাইযোগ্য ইন-অ্যাপ রসিদ দেখুন'
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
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
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  historyFilter === tab.id
                    ? 'bg-purpose text-white border-purpose-light'
                    : 'bg-canvas text-ink-muted hover:text-ink-primary border-white/10'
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
