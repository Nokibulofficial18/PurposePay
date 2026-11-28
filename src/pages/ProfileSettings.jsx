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
import { formatBDT } from '../utils/formatters';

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
            Profile, Privacy &amp; Security Controls
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Manage KYC identity badges, Rich Send privacy settings, and full dual-wallet history.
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
                <h2 className="text-xl font-extrabold text-ink-primary">{user.name}</h2>
                <Badge variant="emerald" icon={<ShieldCheck className="w-3 h-3" />}>
                  {user.tier}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-ink-muted num-tabular mt-1">
                {user.phone} · NID {user.nidMasked}
              </p>
              <p className="text-xs text-sky-electric font-medium mt-0.5">
                {user.linkedProvider}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[270px]">
            <div className="p-3.5 rounded-2xl bg-canvas/80 border border-white/[0.07]">
              <span className="text-[11px] text-ink-muted block">Trust Score</span>
              <span className="text-xl font-extrabold text-liquidity-high num-tabular mt-0.5 block">
                {user.trustScore}/100
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-canvas/80 border border-white/[0.07]">
              <span className="text-[11px] text-ink-muted block">Personal Balance</span>
              <span className="text-xl font-extrabold text-ink-primary num-tabular mt-0.5 block">
                {formatBDT(user.personalBalance)}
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
              Language &amp; Rich Send Privacy
            </h3>
          </div>

          {/* Language Switch */}
          <div className="p-3.5 rounded-2xl bg-canvas/70 border border-white/[0.07] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-sky-electric" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-ink-primary">
                  Interface Language
                </p>
                <p className="text-xs text-ink-muted">
                  Reflects immediately across navigation &amp; dashboard headers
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
            label="Show profile avatar on Rich Send transfers"
            description="Helps recipients visually verify your identity inside PurposePay."
            checked={user.preferences.showPhotoOnTransfers}
            onChange={(val) => updatePreferences({ showPhotoOnTransfers: val })}
          />

          <PreferenceToggle
            label="Show KYC Verified badge to recipients"
            description="Displays Tier-2 verification seal alongside your payment receipt."
            checked={user.preferences.showVerifiedBadge}
            onChange={(val) => updatePreferences({ showVerifiedBadge: val })}
          />

          <PreferenceToggle
            label="Default to Anonymous Donor on Purpose Campaigns"
            description="Pre-checks anonymous mode when contributing to public Purpose Wallets."
            checked={user.preferences.defaultAnonymousDonations}
            onChange={(val) => updatePreferences({ defaultAnonymousDonations: val })}
          />
        </Card>

        {/* Security Settings & Anti-Fraud */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-sky-electric" />
            <h3 className="text-base font-bold text-ink-primary">
              Security &amp; Anti-Spoofing Controls
            </h3>
          </div>

          <PreferenceToggle
            label="4-Digit MFS PIN Confirmation Required"
            description="Prompts for PIN (1234 in prototype) on every outgoing transfer."
            checked={user.preferences.pinLockEnabled}
            onChange={(val) => updatePreferences({ pinLockEnabled: val })}
          />

          <PreferenceToggle
            label="Biometric Passkey Quick Unlock (Simulated)"
            description="Enables hardware fingerprint/FaceID sign-in on supported mobile devices."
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
                  Active Prototype Session · Dhaka, BD
                </p>
                <p className="text-[11px] text-ink-muted">
                  Browser Client State · Zero External Server Storage
                </p>
              </div>
            </div>
            <Badge variant="emerald" dot>
              Active
            </Badge>
          </div>

          {/* Anti-Fraud Notice */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/25 flex items-start gap-2.5 text-xs">
            <ShieldAlert className="w-4 h-4 text-liquidity-medium shrink-0 mt-0.5" />
            <p className="text-amber-100/90 leading-relaxed">
              <strong>Anti-Fraud Reminder:</strong> PurposePay agents and support never ask for your PIN or OTP. Always verify incoming transfers via official In-App Receipts, never SMS text alone.
            </p>
          </div>
        </Card>
      </div>

      {/* Complete Personal & Purpose Transaction History */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-ink-primary">
              Complete Personal &amp; Purpose Transaction History
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Select any transaction to open its verifiable In-App Receipt
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'PERSONAL', label: 'Personal' },
              { id: 'PURPOSE', label: 'Purpose' },
              { id: 'CASH_OUT', label: 'Cash-Out' },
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
