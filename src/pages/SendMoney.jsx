import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Phone,
  ShieldCheck,
  Lock,
  Wallet,
  HeartHandshake,
  CheckCircle2,
  FileSpreadsheet,
  Share2,
  AlertCircle,
  EyeOff,
  Sparkles,
  Copy,
  ChevronRight,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import { UserAvatar } from '../assets/BrandAssets';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import DemoBanner from '../components/common/DemoBanner';
import { maskPhoneNumber } from '../utils/formatters';

const STEPS = [
  { num: 1, label: 'Recipient', labelBn: 'প্রাপক' },
  { num: 2, label: 'Profile', labelBn: 'প্রোফাইল' },
  { num: 3, label: 'Wallet', labelBn: 'ওয়ালেট' },
  { num: 4, label: 'Amount', labelBn: 'পরিমাণ' },
  { num: 5, label: 'Confirm', labelBn: 'নিশ্চিতকরণ' },
  { num: 6, label: 'Receipt', labelBn: 'রসিদ' },
];

const QUICK_AMOUNTS = [500, 1000, 2000, 2500, 5000];

export default function SendMoney() {
  const {
    isBn,
    tr,
    bnNum,
    fmtBDT,
    user,
    recipients,
    campaigns,
    sendMoney,
    sendPreFill,
    setSendPreFill,
    addToast,
  } = usePurposePay();

  const [step, setStep] = useState(1);
  const [phoneInput, setPhoneInput] = useState('');
  const [selectedRecipient, setSelectedRecipient] = useState(null);
  const [walletType, setWalletType] = useState('PERSONAL');
  const [amount, setAmount] = useState('2000');
  const [note, setNote] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(
    Boolean(user.preferences.defaultAnonymousDonations)
  );
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [completedReceipt, setCompletedReceipt] = useState(null);

  useEffect(() => {
    if (!sendPreFill) return;
    const found = recipients.find((r) => r.id === sendPreFill.recipientId) || recipients[0];
    if (found) {
      setSelectedRecipient(found);
      setPhoneInput(found.phone);
      setWalletType(sendPreFill.walletType || 'PURPOSE');
      if (sendPreFill.suggestedAmount) {
        setAmount(String(sendPreFill.suggestedAmount));
      }
      setStep(4);
    }
    setSendPreFill(null);
  }, [sendPreFill, recipients, setSendPreFill]);

  const recipientCampaign = selectedRecipient?.activeCampaignId
    ? campaigns.find((c) => c.id === selectedRecipient.activeCampaignId)
    : null;

  const handleSelectQuickRecipient = (rec) => {
    setSelectedRecipient(rec);
    setPhoneInput(rec.phone);
    setWalletType(rec.activeCampaignId ? 'PURPOSE' : 'PERSONAL');
    setError('');
    setStep(2);
  };

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    setError('');
    const cleaned = phoneInput.replace(/[\s-]/g, '');

    const match = recipients.find(
      (r) =>
        r.phone.replace(/[\s-]/g, '').includes(cleaned) && cleaned.length >= 6
    );

    if (match) {
      setSelectedRecipient(match);
      setWalletType(match.activeCampaignId ? 'PURPOSE' : 'PERSONAL');
      setStep(2);
      return;
    }

    if (cleaned.length >= 11) {
      const customRecipient = {
        id: `rec-custom-${Date.now()}`,
        name: 'Verified MFS Account Holder',
        nameBn: 'ভেরিফায়েড এমএফএস গ্রাহক',
        phone: phoneInput.trim(),
        maskedPhone: maskPhoneNumber(phoneInput.trim()),
        roleTag: 'Personal Wallet Only',
        roleTagBn: 'শুধুমাত্র পার্সোনাল ওয়ালেট',
        avatarColor: 'slate',
        kycVerified: true,
        trustScore: 91,
        accountAge: '1.5 yrs on MFS',
        accountAgeBn: '১.৫ বছর ধরে এমএফএস ব্যবহারকারী',
        activeCampaignId: null,
      };
      setSelectedRecipient(customRecipient);
      setWalletType('PERSONAL');
      setStep(2);
      return;
    }

    setError(
      tr(
        'Enter a valid 11-digit Bangladesh mobile number or choose a quick demo recipient below.',
        'সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর লিখুন অথবা নিচ থেকে একটি ডেমো প্রাপক বেছে নিন।'
      )
    );
  };

  const handleAmountContinue = (e) => {
    e.preventDefault();
    setError('');
    const numeric = Number(amount);
    if (!numeric || numeric < 50) {
      setError(tr('Minimum transfer amount is ৳50.', 'সর্বনিম্ন পাঠানোর পরিমাণ ৳৫০।'));
      return;
    }
    if (numeric > user.personalBalance) {
      setError(
        isBn
          ? `পার্সোনাল ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই (বর্তমান ব্যালেন্স ${fmtBDT(
              user.personalBalance
            )})।`
          : `Insufficient Personal Wallet balance (${fmtBDT(user.personalBalance)} available).`
      );
      return;
    }
    setStep(5);
  };

  const handleConfirmTransfer = (e) => {
    e.preventDefault();
    setError('');
    if (pin !== '1234') {
      setError(
        tr(
          'Invalid demo PIN. Enter 1234 to authorize this simulated transfer.',
          'ভুল ডেমো পিন। সিমুলেটেড লেনদেন সম্পন্ন করতে 1234 দিন।'
        )
      );
      return;
    }

    const res = sendMoney({
      recipient: selectedRecipient,
      walletType,
      campaignId: recipientCampaign?.id || null,
      amount: Number(amount),
      note,
      isAnonymous: walletType === 'PURPOSE' ? isAnonymous : false,
    });

    if (res?.error) {
      setError(res.error);
      return;
    }

    setCompletedReceipt(res.receipt);
    setStep(6);
  };

  const handleStartNew = () => {
    setStep(1);
    setPhoneInput('');
    setSelectedRecipient(null);
    setWalletType('PERSONAL');
    setAmount('2000');
    setNote('');
    setPin('');
    setCompletedReceipt(null);
    setError('');
  };

  const progressWidth = `${Math.min(100, ((step - 1) / (STEPS.length - 1)) * 100)}%`;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-title-lg text-ink">
            {tr('Send Money · Dual-Wallet Routing', 'টাকা পাঠান · ডুয়াল-ওয়ালেট রাউটিং')}
          </h1>
          <p className="text-body text-ink/80 mt-1">
            {tr(
              'Route funds privately to a Personal Wallet or transparently into a Public Purpose Ledger.',
              'ব্যক্তিগত প্রয়োজনে পার্সোনাল ওয়ালেটে অথবা স্বচ্ছতার সাথে পাবলিক পারপাস লেজারে টাকা পাঠান।'
            )}
          </p>
        </div>
        <DemoBanner compact />
      </div>

      {/* Connected Multi-Step Progress Track */}
      <Card padding="px-2.5 py-4 sm:p-5">
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute left-6 right-6 top-4 h-1 -translate-y-1/2 bg-surface-sunken rounded-full"
          >
            <div
              className="h-full bg-brand-progress rounded-full transition-all duration-300"
              style={{ width: progressWidth }}
            />
          </div>

          <div className="relative z-10 grid grid-cols-6 gap-0.5 sm:gap-2">
            {STEPS.map((s) => {
              const isDone = step > s.num || step === 6;
              const isCurrent = step === s.num && step !== 6;
              return (
                <div key={s.num} className="flex flex-col items-center text-center">
                  <div
                    className={`w-8 h-8 rounded-full text-caption font-semibold flex items-center justify-center transition-colors num-tabular ${
                      isDone
                        ? 'bg-positive-soft text-positive'
                        : isCurrent
                        ? 'bg-surface-ink text-ink-inverse ring-4 ring-brand-soft'
                        : 'bg-surface-sunken text-ink-muted'
                    }`}
                  >
                    {isDone ? '✓' : bnNum(s.num)}
                  </div>
                  <span
                    className={`text-micro mt-1.5 truncate max-w-full ${
                      isCurrent
                        ? 'text-ink font-semibold'
                        : isDone
                        ? 'text-ink font-medium'
                        : 'text-ink-muted font-medium'
                    }`}
                  >
                    {tr(s.label, s.labelBn)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Back Button */}
      {step > 1 && step < 6 && (
        <div>
          <button
            type="button"
            onClick={() => {
              setError('');
              setStep((prev) => Math.max(1, prev - 1));
            }}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-surface-card border border-line-strong hover:bg-surface-sunken text-caption font-medium text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>
              {tr(`Back to Step ${step - 1}`, `ধাপ ${bnNum(step - 1)}-এ ফিরে যান`)}
            </span>
          </button>
        </div>
      )}

      {/* STEP 1: RECIPIENT LOOKUP */}
      {step === 1 && (
        <Card className="space-y-5">
          <div>
            <Badge variant="purpose">{tr('Step 1 of 6', 'ধাপ ১ / ৬')}</Badge>
            <h2 className="text-title text-ink mt-2">
              {tr('Enter Recipient Mobile Number', 'প্রাপকের মোবাইল নম্বর দিন')}
            </h2>
            <p className="text-body text-ink-muted mt-1">
              {tr(
                'Test both routing paths in one click using the verified demo accounts below.',
                'নিচের যাচাইকৃত ডেমো অ্যাকাউন্টগুলো ব্যবহার করে এক ক্লিকেই উভয় ধরনের ওয়ালেট রাউটিং পরীক্ষা করুন।'
              )}
            </p>
          </div>

          <form onSubmit={handleLookupSubmit} className="space-y-3">
            <div className="relative">
              <Phone
                className="w-4 h-4 text-ink-subtle absolute left-4 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  setError('');
                }}
                placeholder="+880 1711-394820"
                aria-label={tr('Recipient mobile number', 'প্রাপকের মোবাইল নম্বর')}
                className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-[15px] leading-[22px] font-medium text-ink placeholder:text-ink-muted num-tabular"
              />
            </div>

            {error && (
              <div className="p-3 rounded-row bg-negative-soft flex items-center gap-2 text-caption text-negative">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
            >
              {tr('Verify Recipient Account', 'প্রাপকের অ্যাকাউন্ট যাচাই করুন')}
            </Button>
          </form>

          {/* Judge Quick-Select Demo Chips */}
          <div className="pt-4 border-t border-line space-y-3">
            <p className="text-caption font-medium text-ink-muted flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-ink" aria-hidden="true" />
              <span>
                {tr('One-Click Judge Test Recipients:', 'এক ক্লিকে পরীক্ষার জন্য ডেমো প্রাপক:')}
              </span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {recipients.map((rec) => {
                const hasPurpose = Boolean(rec.activeCampaignId);
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => handleSelectQuickRecipient(rec)}
                    className={`p-3.5 rounded-row text-left transition-colors duration-150 flex items-center gap-3 min-h-[44px] ${
                      hasPurpose
                        ? 'bg-brand-soft hover:shadow-raised'
                        : 'bg-surface-canvas hover:bg-surface-sunken'
                    }`}
                  >
                    <UserAvatar
                      name={rec.name}
                      color={rec.avatarColor}
                      size="md"
                      verified={rec.kycVerified}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] leading-[22px] font-medium text-ink truncate">
                        {tr(rec.name, rec.nameBn)}
                      </p>
                      <p className="text-caption font-mono text-ink-muted num-tabular">
                        {rec.phone}
                      </p>
                      <span
                        className={`inline-block mt-1.5 text-micro font-medium px-2 py-0.5 rounded-full ${
                          hasPurpose
                            ? 'bg-surface-card text-brand-ink'
                            : 'bg-surface-card text-ink-muted'
                        }`}
                      >
                        {tr(rec.roleTag, rec.roleTagBn)}
                      </span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-ink shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* STEP 2: VERIFIED RECIPIENT PROFILE */}
      {step === 2 && selectedRecipient && (
        <Card className="space-y-5">
          <div>
            <Badge variant="emerald">
              {tr('Step 2 of 6 · Identity Verified', 'ধাপ ২ / ৬ · পরিচয় যাচাইকৃত')}
            </Badge>
            <h2 className="text-title text-ink mt-2">
              {tr('Confirm Verified Recipient Profile', 'যাচাইকৃত প্রাপকের প্রোফাইল নিশ্চিত করুন')}
            </h2>
            <p className="text-body text-ink-muted mt-1">
              {tr(
                'PurposePay verifies recipient KYC metadata before exposing wallet routing options.',
                'ওয়ালেট রাউটিং অপশন দেখানোর আগেই পারপাস-পে প্রাপকের কেওয়াইসি তথ্য যাচাই করে নেয়।'
              )}
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-row bg-surface-canvas flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <UserAvatar
                name={selectedRecipient.name}
                color={selectedRecipient.avatarColor}
                size="lg"
                verified={selectedRecipient.kycVerified}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[15px] leading-[22px] font-medium text-ink">
                    {tr(selectedRecipient.name, selectedRecipient.nameBn)}
                  </h3>
                  <Badge variant="emerald">{tr('KYC Verified', 'কেওয়াইসি যাচাইকৃত')}</Badge>
                </div>
                <p className="text-caption text-ink-muted num-tabular mt-0.5">
                  {selectedRecipient.maskedPhone} ·{' '}
                  {tr(selectedRecipient.accountAge, selectedRecipient.accountAgeBn)}
                </p>
              </div>
            </div>

            <div className="px-4 py-2.5 rounded-pill bg-positive-soft text-left sm:text-right">
              <span className="text-caption text-ink block">
                {tr('Trust Score', 'আস্থা স্কোর')}
              </span>
              <span className="text-amount text-positive num-tabular">
                {bnNum(selectedRecipient.trustScore)}/{bnNum(100)}
              </span>
            </div>
          </div>

          {recipientCampaign ? (
            <div className="p-4 rounded-row bg-brand-soft flex items-start gap-3 text-caption">
              <HeartHandshake className="w-4 h-4 text-brand-ink shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-ink">
                  {tr(
                    `Active Verified Purpose Wallet Detected: “${recipientCampaign.title}”`,
                    `সক্রিয় ভেরিফায়েড পারপাস ওয়ালেট পাওয়া গেছে: “${
                      recipientCampaign.titleBn || recipientCampaign.title
                    }”`
                  )}
                </p>
                <p className="text-ink mt-0.5 leading-relaxed">
                  {isBn
                    ? `পরবর্তী ধাপে আপনি ${
                        selectedRecipient.nameBn || selectedRecipient.name
                      }-এর ব্যক্তিগত পার্সোনাল ওয়ালেটে অথবা এই পৃথককৃত পারপাস ওয়ালেটে স্বচ্ছভাবে টাকা পাঠানোর অপশন বেছে নিতে পারবেন।`
                    : `In the next step, you can choose between sending privately to ${selectedRecipient.name}’s Personal Wallet or contributing transparently to this segregated Purpose Wallet.`}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-row bg-settled-soft text-caption text-settled">
              {tr(
                'This recipient has no active Purpose Campaign — transfers route to their standard Personal Wallet.',
                'এই প্রাপকের কোনো সক্রিয় পারপাস ক্যাম্পেইন নেই — টাকা সরাসরি তাঁর পার্সোনাল ওয়ালেটে জমা হবে।'
              )}
            </div>
          )}

          <Button
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
            onClick={() => setStep(3)}
          >
            {tr('Continue to Wallet Destination', 'গন্তব্য ওয়ালেট নির্বাচনে এগিয়ে যান')}
          </Button>
        </Card>
      )}

      {/* STEP 3: DUAL-WALLET DESTINATION CHOICE */}
      {step === 3 && selectedRecipient && (
        <Card className="space-y-5">
          <div>
            <Badge variant="purpose">
              {tr('Step 3 of 6 · Core Differentiator', 'ধাপ ৩ / ৬ · মূল বিশেষত্ব')}
            </Badge>
            <h2 className="text-title text-ink mt-2">
              {tr('Select Destination Wallet', 'গন্তব্য ওয়ালেট বেছে নিন')}
            </h2>
            <p className="text-body text-ink-muted mt-1">
              {tr(
                'Prevent personal and donation mixing right at send-time.',
                'টাকা পাঠানোর সময়ই ব্যক্তিগত অর্থ ও অনুদানের তহবিল আলাদা রাখুন।'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Option A: Personal Wallet */}
            <button
              type="button"
              onClick={() => setWalletType('PERSONAL')}
              className={`p-5 rounded-stat text-left transition-shadow flex flex-col justify-between ${
                walletType === 'PERSONAL'
                  ? 'bg-stat-card text-ink-inverse shadow-raised'
                  : 'bg-surface-card text-ink border border-line-strong hover:shadow-raised'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      walletType === 'PERSONAL'
                        ? 'bg-white/10 text-ink-inverse'
                        : 'bg-surface-sunken text-ink'
                    }`}
                  >
                    <Wallet className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <Badge variant={walletType === 'PERSONAL' ? 'purpose' : 'neutral'}>
                    {tr('Private Transfer', 'ব্যক্তিগত লেনদেন')}
                  </Badge>
                </div>
                <h3
                  className={`text-[15px] leading-[22px] font-medium mt-3.5 ${
                    walletType === 'PERSONAL' ? 'text-ink-inverse' : 'text-ink'
                  }`}
                >
                  {tr('Personal Wallet', 'পার্সোনাল ওয়ালেট')}
                </h3>
                <p
                  className={`text-caption mt-1 leading-relaxed ${
                    walletType === 'PERSONAL' ? 'text-white/70' : 'text-ink-muted'
                  }`}
                >
                  {tr(
                    'Private transfer for everyday peer-to-peer expenses, family support, or bill splitting. Never published on any public ledger.',
                    'দৈনন্দিন ব্যক্তিগত খরচ, পারিবারিক সহায়তা বা বিল ভাগাভাগির জন্য গোপনীয় ট্রান্সফার। এটি কখনো পাবলিক লেজারে প্রকাশিত হয় না।'
                  )}
                </p>
              </div>
              <div
                className={`mt-4 pt-3 border-t text-caption font-semibold ${
                  walletType === 'PERSONAL'
                    ? 'border-transparent text-ink-inverse'
                    : 'border-line text-brand-ink'
                }`}
              >
                {walletType === 'PERSONAL'
                  ? tr('✓ Selected Destination', '✓ নির্বাচিত গন্তব্য')
                  : tr('Select Personal Wallet', 'পার্সোনাল ওয়ালেট বেছে নিন')}
              </div>
            </button>

            {/* Option B: Purpose Wallet */}
            {recipientCampaign ? (
              <button
                type="button"
                onClick={() => setWalletType('PURPOSE')}
                className={`p-5 rounded-stat text-left transition-shadow flex flex-col justify-between ${
                  walletType === 'PURPOSE'
                    ? 'bg-stat-card text-ink-inverse shadow-raised'
                    : 'bg-surface-card text-ink border border-line-strong hover:shadow-raised'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        walletType === 'PURPOSE'
                          ? 'bg-white/10 text-ink-inverse'
                          : 'bg-brand-soft text-brand-ink'
                      }`}
                    >
                      <HeartHandshake className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <Badge variant="emerald">
                      {tr('100% Public Ledger', '১০০% পাবলিক লেজার')}
                    </Badge>
                  </div>

                  <h3
                    className={`text-[15px] leading-[22px] font-medium mt-3.5 ${
                      walletType === 'PURPOSE' ? 'text-ink-inverse' : 'text-ink'
                    }`}
                  >
                    {tr(
                      `Purpose Wallet: “${recipientCampaign.title}”`,
                      `পারপাস ওয়ালেট: “${
                        recipientCampaign.titleBn || recipientCampaign.title
                      }”`
                    )}
                  </h3>
                  <p
                    className={`text-caption mt-1 leading-relaxed ${
                      walletType === 'PURPOSE' ? 'text-white/70' : 'text-ink-muted'
                    }`}
                  >
                    {tr(
                      'Segregated vault. Logged live on the Transparent Ledger; organizer cannot mix with personal cash and needs 2/3 guardian approval to disburse.',
                      'পৃথককৃত অনুদান ভল্ট। সরাসরি ট্রান্সপারেন্ট লেজারে লিপিবদ্ধ হয়; ব্যক্তিগত টাকার সাথে মেশে না এবং খরচের জন্য ২/৩ অভিভাবক অনুমোদন প্রয়োজন।'
                    )}
                  </p>

                  <div
                    className={`mt-3 p-2.5 rounded-row ${
                      walletType === 'PURPOSE' ? 'bg-white/10' : 'bg-surface-canvas'
                    }`}
                  >
                    <div className="flex justify-between gap-2 text-micro font-semibold num-tabular">
                      <span
                        className={walletType === 'PURPOSE' ? 'text-ink-inverse' : 'text-ink'}
                      >
                        {fmtBDT(recipientCampaign.totalCollected)} {tr('raised', 'সংগৃহীত')}
                      </span>
                      <span
                        className={walletType === 'PURPOSE' ? 'text-white/70' : 'text-brand-ink'}
                      >
                        {tr('Goal', 'লক্ষ্য')} {fmtBDT(recipientCampaign.goalAmount)}
                      </span>
                    </div>
                    <div
                      className={`mt-1.5 w-full h-1.5 rounded-full overflow-hidden ${
                        walletType === 'PURPOSE' ? 'bg-white/10' : 'bg-surface-card'
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-brand-progress"
                        style={{ width: `${recipientCampaign.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-4 pt-3 border-t text-caption font-semibold ${
                    walletType === 'PURPOSE'
                      ? 'border-transparent text-ink-inverse'
                      : 'border-line text-brand-ink'
                  }`}
                >
                  {walletType === 'PURPOSE'
                    ? tr('✓ Selected Purpose Vault', '✓ নির্বাচিত পারপাস ভল্ট')
                    : tr('Select Purpose Wallet', 'পারপাস ওয়ালেট বেছে নিন')}
                </div>
              </button>
            ) : (
              <div className="p-5 rounded-card border border-dashed border-line-strong bg-surface-canvas flex flex-col justify-center text-left">
                <Lock className="w-5 h-5 text-ink-subtle mb-2" aria-hidden="true" />
                <h3 className="text-[15px] leading-[22px] font-medium text-ink">
                  {tr('No Active Purpose Campaign', 'কোনো সক্রিয় পারপাস ক্যাম্পেইন নেই')}
                </h3>
                <p className="text-caption text-ink-muted mt-1 leading-relaxed">
                  {isBn
                    ? `${
                        selectedRecipient.nameBn || selectedRecipient.name
                      } কোনো ভেরিফায়েড পারপাস ওয়ালেট ক্যাম্পেইন খোলেননি। পারপাস ওয়ালেট পরীক্ষা করতে ধাপ ১-এ নাদিয়া ইসলাম বেছে নিন।`
                    : `${selectedRecipient.name} has not opened a verified Purpose Wallet campaign. Select Nadia Islam in Step 1 to test Purpose Wallet routing.`}
                </p>
              </div>
            )}
          </div>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
            onClick={() => setStep(4)}
          >
            {walletType === 'PURPOSE'
              ? tr('Continue with Purpose Wallet', 'পারপাস ওয়ালেট নিয়ে এগিয়ে যান')
              : tr('Continue with Personal Wallet', 'পার্সোনাল ওয়ালেট নিয়ে এগিয়ে যান')}
          </Button>
        </Card>
      )}

      {/* STEP 4: AMOUNT & NOTE */}
      {step === 4 && selectedRecipient && (
        <Card className="space-y-5">
          <div>
            <Badge variant={walletType === 'PURPOSE' ? 'purpose' : 'sky'}>
              {walletType === 'PURPOSE'
                ? tr('Step 4 of 6 · Purpose Contribution', 'ধাপ ৪ / ৬ · পারপাস অনুদান')
                : tr('Step 4 of 6 · Personal Send', 'ধাপ ৪ / ৬ · পার্সোনাল সেন্ড')}
            </Badge>
            <h2 className="text-title text-ink mt-2">
              {tr('Enter Amount & Note', 'টাকার পরিমাণ ও নোট লিখুন')}
            </h2>
            <p className="text-body text-ink-muted mt-1 num-tabular">
              {tr('Available in your Personal Wallet:', 'আপনার পার্সোনাল ওয়ালেটে ব্যালেন্স আছে:')}{' '}
              <strong className="font-semibold text-ink">{fmtBDT(user.personalBalance)}</strong>
            </p>
          </div>

          <form onSubmit={handleAmountContinue} className="space-y-4">
            <div>
              <label htmlFor="send-bdt" className="block text-caption font-medium text-ink mb-1.5">
                {tr('Transfer Amount (BDT)', 'পাঠানোর পরিমাণ (টাকা)')}
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-display text-ink-muted">
                  ৳
                </span>
                <input
                  id="send-bdt"
                  type="number"
                  min="50"
                  step="50"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError('');
                  }}
                  className="w-full min-h-[64px] pl-11 pr-4 py-3 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-display text-ink num-tabular"
                />
              </div>

              <div className="flex flex-wrap gap-2 mt-2.5">
                {QUICK_AMOUNTS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setAmount(String(chip));
                      setError('');
                    }}
                    className={`min-h-[44px] px-4 rounded-full text-caption font-medium border num-tabular transition-colors ${
                      Number(amount) === chip
                        ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                        : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                    }`}
                  >
                    {fmtBDT(chip)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="send-note" className="block text-caption font-medium text-ink mb-1.5">
                {walletType === 'PURPOSE'
                  ? tr(
                      'Public Donor Message / Dedication (Optional)',
                      'দাতার শুভেচ্ছা বার্তা / মন্তব্য (ঐচ্ছিক)'
                    )
                  : tr('Transfer Note (Optional)', 'লেনদেনের নোট (ঐচ্ছিক)')}
              </label>
              <input
                id="send-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  walletType === 'PURPOSE'
                    ? tr(
                        'e.g. Wishing Rahim bhai a speedy recovery',
                        'যেমন: রহিম ভাইয়ের দ্রুত সুস্থতা কামনা করছি'
                      )
                    : tr('e.g. Monthly utility share', 'যেমন: মাসিক ইউটিলিটি বিল শেয়ার')
                }
                className="w-full min-h-[44px] px-4 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink placeholder:text-ink-muted"
              />
            </div>

            {walletType === 'PURPOSE' && (
              <label className="p-3.5 rounded-row bg-surface-canvas flex items-center justify-between gap-3 cursor-pointer hover:bg-surface-sunken transition-colors">
                <div className="flex items-center gap-2.5">
                  <EyeOff className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-caption font-medium text-ink">
                      {tr(
                        'Hide my name on Public Ledger (Donate Anonymously)',
                        'পাবলিক লেজারে আমার নাম গোপন রাখুন (গোপন অনুদান)'
                      )}
                    </p>
                    <p className="text-micro text-ink-muted mt-0.5">
                      {tr(
                        'Amount & receipt hash remain 100% auditable; actor shows as “Anonymous Donor”.',
                        'টাকার পরিমাণ ও রসিদ হ্যাশ ১০০% যাচাইযোগ্য থাকবে; নামের স্থানে “নাম প্রকাশে অনিচ্ছুক দাতা” দেখাবে।'
                      )}
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-5 h-5 shrink-0 accent-brand rounded"
                />
              </label>
            )}

            {error && (
              <div className="p-3 rounded-row bg-negative-soft flex items-center gap-2 text-caption text-negative">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
            >
              {tr('Review Transfer Summary', 'লেনদেনের সারসংক্ষেপ যাচাই করুন')}
            </Button>
          </form>
        </Card>
      )}

      {/* STEP 5: REVIEW & CONFIRM WITH VISUAL 4-CELL PIN */}
      {step === 5 && selectedRecipient && (
        <Card className="space-y-5">
          <div>
            <Badge variant="emerald">
              {tr('Step 5 of 6 · Final Review', 'ধাপ ৫ / ৬ · চূড়ান্ত যাচাই')}
            </Badge>
            <h2 className="text-title text-ink mt-2">
              {tr('Confirm Routing & Authorize PIN', 'রাউটিং নিশ্চিত করুন ও পিন দিন')}
            </h2>
            <p className="text-body text-ink-muted mt-1">
              {tr(
                'Verify plain-language destination wallet details before completing transfer.',
                'লেনদেন সম্পন্ন করার আগে সহজ ভাষায় গন্তব্য ওয়ালেটের বিবরণ দেখে নিন।'
              )}
            </p>
          </div>

          <div
            className={`p-4 rounded-row text-body leading-relaxed ${
              walletType === 'PURPOSE'
                ? 'bg-brand-soft text-ink'
                : 'bg-settled-soft text-ink'
            }`}
          >
            {walletType === 'PURPOSE' ? (
              isBn ? (
                <p>
                  আপনি <strong>“{tr(recipientCampaign?.title, recipientCampaign?.titleBn)}”</strong>{' '}
                  উদ্যোগের জন্য{' '}
                  <strong>{tr(selectedRecipient.name, selectedRecipient.nameBn)}</strong>-এর পৃথককৃত{' '}
                  <strong>পারপাস ওয়ালেটে</strong>{' '}
                  <strong className="num-tabular">{fmtBDT(amount)}</strong> পাঠাচ্ছেন। এই এন্ট্রিটি সাথে সাথে পাবলিক লেজারে প্রকাশিত হবে।
                </p>
              ) : (
                <p>
                  You are routing <strong className="num-tabular">{fmtBDT(amount)}</strong> into{' '}
                  <strong>{selectedRecipient.name}’s segregated Purpose Wallet</strong> for{' '}
                  <strong>“{recipientCampaign?.title}”</strong>. This entry will immediately publish to the Public Ledger.
                </p>
              )
            ) : isBn ? (
              <p>
                আপনি গোপনীয়ভাবে{' '}
                <strong>{tr(selectedRecipient.name, selectedRecipient.nameBn)}</strong>-এর{' '}
                <strong>পার্সোনাল ওয়ালেটে</strong>{' '}
                <strong className="num-tabular">{fmtBDT(amount)}</strong> পাঠাচ্ছেন।
              </p>
            ) : (
              <p>
                You are sending <strong className="num-tabular">{fmtBDT(amount)}</strong> privately to{' '}
                <strong>{selectedRecipient.name}’s Personal Wallet</strong>.
              </p>
            )}
          </div>

          <div className="p-4 rounded-row bg-surface-canvas space-y-2.5 text-caption">
            <div className="flex justify-between gap-3">
              <span className="text-ink-muted">{tr('Recipient', 'প্রাপক')}</span>
              <span className="font-semibold text-ink text-right">
                {tr(selectedRecipient.name, selectedRecipient.nameBn)} (
                {selectedRecipient.maskedPhone})
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-ink-muted">
                {tr('Selected Wallet Type', 'নির্বাচিত ওয়ালেট ধরন')}
              </span>
              <span className="font-semibold text-brand-ink text-right">
                {walletType === 'PURPOSE'
                  ? `${tr('Purpose Wallet', 'পারপাস ওয়ালেট')} (${tr(
                      recipientCampaign?.title,
                      recipientCampaign?.titleBn
                    )})`
                  : tr('Personal Everyday Wallet', 'পার্সোনাল দৈনন্দিন ওয়ালেট')}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-ink-muted">{tr('Transfer Amount', 'পাঠানোর পরিমাণ')}</span>
              <span className="font-semibold text-ink num-tabular">{fmtBDT(amount)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-ink-muted">
                {tr('PurposePay Experience Fee', 'পারপাস-পে সার্ভিস ফি')}
              </span>
              <span className="font-semibold text-positive num-tabular text-right">
                {tr('৳0 (Transparent)', '৳০ (সম্পূর্ণ ফ্রি)')}
              </span>
            </div>
            <div className="h-px bg-line" />
            <div className="flex items-center justify-between gap-3 text-body">
              <span className="font-semibold text-ink">
                {tr('Total Deducted', 'মোট কর্তনযোগ্য')}
              </span>
              <span className="text-amount text-ink num-tabular">{fmtBDT(amount)}</span>
            </div>
          </div>

          <form onSubmit={handleConfirmTransfer} className="space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-between mb-2 gap-2">
                <label htmlFor="demo-pin" className="text-caption font-medium text-ink">
                  {tr('Enter 4-Digit MFS Security PIN', '৪ সংখ্যার এমএফএস গোপন পিন দিন')}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setPin('1234');
                    setError('');
                  }}
                  className="min-h-[44px] px-3.5 rounded-full bg-brand-soft hover:brightness-95 text-caption font-medium text-brand-ink transition"
                >
                  {tr('Judge Hint: Click to fill 1234', 'ডেমো পিন ১২৩৪ অটো-ফিল করুন')}
                </button>
              </div>

              <div className="relative max-w-xs mx-auto">
                <div className="grid grid-cols-4 gap-3 pointer-events-none">
                  {[0, 1, 2, 3].map((idx) => {
                    const filled = Boolean(pin[idx]);
                    const activeBox = pin.length === idx;
                    return (
                      <div
                        key={idx}
                        className={`h-14 rounded-row border flex items-center justify-center text-display transition-colors ${
                          filled
                            ? 'bg-surface-ink border-surface-ink text-ink-inverse'
                            : activeBox
                            ? 'bg-surface-card border-ink text-ink-muted'
                            : 'bg-surface-card border-line-strong text-ink-muted'
                        }`}
                      >
                        {filled ? '•' : ''}
                      </div>
                    );
                  })}
                </div>
                <input
                  id="demo-pin"
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setError('');
                  }}
                  aria-label={tr('4-digit MFS PIN', '৪ সংখ্যার এমএফএস পিন')}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
              <p className="text-center text-micro text-ink-muted mt-2">
                {tr(
                  'Click boxes above to type PIN or use the 1234 quick-fill pill',
                  'ওপরের ঘরগুলোতে ক্লিক করে পিন লিখুন অথবা ১২৩৪ অটো-ফিল বাটন চাপুন'
                )}
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-row bg-negative-soft flex items-center gap-2 text-caption text-negative">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="sky"
              size="lg"
              fullWidth
              leftIcon={<ShieldCheck className="w-5 h-5" aria-hidden="true" />}
            >
              {tr(`Confirm & Send ${fmtBDT(amount)}`, `${fmtBDT(amount)} পাঠানো নিশ্চিত করুন`)}
            </Button>
          </form>
        </Card>
      )}

      {/* STEP 6: INTERACTIVE PERFORATED DEMO VOUCHER RECEIPT */}
      {step === 6 && completedReceipt && (
        <Card className="space-y-5">
          <div className="relative rounded-card bg-surface-canvas overflow-hidden">
            <div className="p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-positive-soft text-positive flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <Badge variant={completedReceipt.walletType === 'PURPOSE' ? 'purpose' : 'emerald'}>
                {tr(completedReceipt.status, completedReceipt.statusBn)}
              </Badge>
              <h2 className="text-display text-ink num-tabular mt-2.5">
                {fmtBDT(completedReceipt.amount)}
              </h2>
              <p className="text-caption text-ink-muted mt-1 num-tabular">
                {tr(completedReceipt.timestamp, completedReceipt.timestampBn)} ·{' '}
                {tr('Official In-App Voucher', 'অফিশিয়াল ইন-অ্যাপ ভাউচার')}
              </p>
            </div>

            <div className="relative flex items-center justify-between" aria-hidden="true">
              <span className="w-5 h-5 rounded-full bg-surface-card -ml-2.5 shrink-0" />
              <div className="flex-1 border-t border-dashed border-line-strong mx-1" />
              <span className="w-5 h-5 rounded-full bg-surface-card -mr-2.5 shrink-0" />
            </div>

            <div className="p-5 space-y-2.5 text-caption">
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-muted">
                  {tr('Unique Transaction ID', 'ইউনিক লেনদেন আইডি')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator?.clipboard?.writeText) {
                      navigator.clipboard.writeText(completedReceipt.txnId).catch(() => {});
                    }
                    addToast({
                      title: 'Transaction ID Copied',
                      titleBn: 'লেনদেন আইডি কপি করা হয়েছে',
                      message: `${completedReceipt.txnId} copied to clipboard.`,
                      messageBn: `${completedReceipt.txnId} ক্লিপবোর্ডে কপি হয়েছে।`,
                      variant: 'info',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] -my-2 px-3 rounded-full bg-surface-card hover:bg-surface-sunken font-mono font-medium text-ink num-tabular transition-colors"
                >
                  <span>{completedReceipt.txnId}</span>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Recipient', 'প্রাপক')}</span>
                <span className="font-semibold text-ink text-right">
                  {tr(completedReceipt.counterparty, completedReceipt.counterpartyBn)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Destination Wallet', 'গন্তব্য ওয়ালেট')}</span>
                <span className="font-semibold text-ink text-right">
                  {completedReceipt.walletType === 'PURPOSE'
                    ? `${tr('Purpose Wallet', 'পারপাস ওয়ালেট')} — ${tr(
                        completedReceipt.campaignTitle,
                        completedReceipt.campaignTitleBn
                      )}`
                    : tr('Personal Wallet', 'পার্সোনাল ওয়ালেট')}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">
                  {tr('Updated Personal Balance', 'আপডেটকৃত পার্সোনাল ব্যালেন্স')}
                </span>
                <span className="font-semibold text-ink num-tabular">
                  {fmtBDT(user.personalBalance)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Note', 'নোট')}</span>
                <span className="text-ink text-right max-w-xs italic">
                  “{tr(completedReceipt.note, completedReceipt.noteBn)}”
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              variant="secondary"
              size="md"
              fullWidth
              leftIcon={<Share2 className="w-4 h-4" aria-hidden="true" />}
              onClick={() =>
                addToast({
                  title: 'Receipt Downloaded (Simulated)',
                  titleBn: 'রসিদ ডাউনলোড সম্পন্ন (ডেমো)',
                  message: `Saved ${completedReceipt.txnId} verified receipt card.`,
                  messageBn: `${completedReceipt.txnId} যাচাইকৃত রসিদ কার্ড সংরক্ষিত হয়েছে।`,
                  variant: 'info',
                })
              }
            >
              {tr('Download / Share Receipt', 'রসিদ ডাউনলোড / শেয়ার')}
            </Button>

            {completedReceipt.walletType === 'PURPOSE' ? (
              <Link to="/ledger" className="w-full">
                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  leftIcon={<FileSpreadsheet className="w-4 h-4" aria-hidden="true" />}
                >
                  {tr('Inspect Live on Public Ledger', 'পাবলিক লেজারে লাইভ দেখুন')}
                </Button>
              </Link>
            ) : (
              <Button variant="primary" size="md" fullWidth onClick={handleStartNew}>
                {tr('Send Another Transfer', 'আরেকটি লেনদেন করুন')}
              </Button>
            )}
          </div>

          {completedReceipt.walletType === 'PURPOSE' && (
            <div className="text-center">
              <button
                type="button"
                onClick={handleStartNew}
                className="min-h-[44px] px-2 text-caption font-medium text-ink-muted hover:text-ink underline"
              >
                {tr('Start Another Transfer', 'নতুন আরেকটি লেনদেন শুরু করুন')}
              </button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
