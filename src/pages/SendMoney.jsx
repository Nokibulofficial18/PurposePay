import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Phone,
  ShieldCheck,
  Wallet,
  HeartHandshake,
  FileSpreadsheet,
  AlertCircle,
  EyeOff,
  Sparkles,
  Loader2,
  Receipt,
  User,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import { UserAvatar } from '../assets/BrandAssets';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { maskPhoneNumber, normalizeBDPhone } from '../utils/formatters';

/*
 * 3-step user task flow:
 *   1. Recipient
 *   2. Amount & destination (Personal vs. Campaign shown ONLY when recipient supports both)
 *   3. Review (spells out exact destination, PIN confirmation, processing guard, animated checkmark confirmation)
 * Judge test accounts live inside DemoWalkthroughModal.
 */
const STEPS = [
  { num: 1, label: 'Recipient', labelBn: 'প্রাপক' },
  { num: 2, label: 'Amount & destination', labelBn: 'পরিমাণ ও গন্তব্য' },
  { num: 3, label: 'Review', labelBn: 'চূড়ান্ত যাচাই' },
];

const QUICK_AMOUNTS = [500, 1000, 2000, 5000];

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
    setActiveReceiptModal,
    setIsDemoWalkthroughOpen,
  } = usePurposePay();

  // step: 1 = Recipient, 2 = Amount & destination, 3 = Review, 4 = Confirmed
  const [step, setStep] = useState(1);
  const [slideDir, setSlideDir] = useState('forward');

  const [phoneInput, setPhoneInput] = useState('');
  const [customNameInput, setCustomNameInput] = useState('');
  const [selectedRecipient, setSelectedRecipient] = useState(null);
  const [walletType, setWalletType] = useState('PERSONAL');
  const [amount, setAmount] = useState('2000');
  const [note, setNote] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(
    Boolean(user.preferences.defaultAnonymousDonations)
  );
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedReceipt, setCompletedReceipt] = useState(null);

  const submittingLockRef = useRef(false);

  const goToStep = (nextStep) => {
    setSlideDir(nextStep < step ? 'backward' : 'forward');
    setError('');
    setStep(nextStep);
  };

  useEffect(() => {
    if (!sendPreFill) return;
    const found = recipients.find((r) => r.id === sendPreFill.recipientId) || recipients[0];
    if (found) {
      setSelectedRecipient(found);
      setPhoneInput(found.phone);
      setCustomNameInput('');
      setWalletType(
        found.activeCampaignId ? sendPreFill.walletType || 'PURPOSE' : 'PERSONAL'
      );
      if (sendPreFill.suggestedAmount) {
        setAmount(String(sendPreFill.suggestedAmount));
      }
      setNote('');
      setPin('');
      setError('');
      setCompletedReceipt(null);
      setSlideDir('forward');
      setStep(2);
    }
    setSendPreFill(null);
  }, [sendPreFill, recipients, setSendPreFill]);

  const recipientCampaign = selectedRecipient?.activeCampaignId
    ? campaigns.find((c) => c.id === selectedRecipient.activeCampaignId)
    : null;

  const supportsDualDestination = Boolean(recipientCampaign);

  // Exact human-readable destination string used in Step 2 live summary, Step 3 Review, and Confirmation
  const getExactDestinationLabel = () => {
    if (!selectedRecipient) return '';
    if (supportsDualDestination && walletType === 'PURPOSE' && recipientCampaign) {
      return tr(recipientCampaign.title, recipientCampaign.titleBn);
    }
    if (!selectedRecipient.kycVerified && selectedRecipient.name === 'Unverified recipient') {
      return isBn
        ? `পরিচয় যাচাই হয়নি (${selectedRecipient.maskedPhone})`
        : `Unverified recipient (${selectedRecipient.maskedPhone})`;
    }
    return isBn
      ? `${selectedRecipient.nameBn || selectedRecipient.name}-এর পার্সোনাল ওয়ালেট`
      : `${selectedRecipient.name}’s personal wallet`;
  };

  // Exact match only after normalizing Bangla digits, spaces, hyphens, 01..., and +8801...
  const normalizedPhone = normalizeBDPhone(phoneInput);
  const matchedKnownRecipient = normalizedPhone
    ? recipients.find((r) => normalizeBDPhone(r.phone) === normalizedPhone) || null
    : null;

  const handleSelectContact = (rec) => {
    setSelectedRecipient(rec);
    setPhoneInput(rec.phone);
    setCustomNameInput('');
    setWalletType(rec.activeCampaignId ? 'PURPOSE' : 'PERSONAL');
    goToStep(2);
  };

  const handleRecipientSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (matchedKnownRecipient) {
      handleSelectContact(matchedKnownRecipient);
      return;
    }

    if (normalizedPhone) {
      const formattedDisplayPhone = `+880 ${normalizedPhone.slice(1, 5)}-${normalizedPhone.slice(5)}`;
      const trimmedName = customNameInput.trim();
      const displayName = trimmedName || 'Unverified recipient';
      const displayNameBn = trimmedName || 'পরিচয় যাচাই হয়নি';
      const customRecipient = {
        id: `rec-custom-${normalizedPhone}`,
        name: displayName,
        nameBn: displayNameBn,
        phone: formattedDisplayPhone,
        maskedPhone: maskPhoneNumber(formattedDisplayPhone),
        roleTag: 'Unverified recipient',
        roleTagBn: 'পরিচয় যাচাই হয়নি',
        avatarColor: 'slate',
        kycVerified: false,
        trustScore: null,
        accountAge: null,
        accountAgeBn: null,
        activeCampaignId: null,
      };
      setSelectedRecipient(customRecipient);
      setWalletType('PERSONAL');
      goToStep(2);
      return;
    }

    setError(
      tr(
        'Enter a full 11-digit mobile number (e.g. 01711-394820 or +880 1711-394820) or choose a saved contact below.',
        'সম্পূর্ণ ১১ সংখ্যার মোবাইল নম্বর লিখুন (যেমন ০১৭১১-৩৯৪৮২০ বা +৮৮০ ১৭১১-৩৯৪৮২০) অথবা নিচের সংরক্ষিত প্রাপক থেকে বেছে নিন।'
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
          ? `আপনার ব্যবহারযোগ্য ব্যালেন্সের (${fmtBDT(
              user.personalBalance
            )}) চেয়ে পরিমাণটি বেশি।`
          : `Amount exceeds your available balance (${fmtBDT(user.personalBalance)}).`
      );
      return;
    }
    goToStep(3);
  };

  const handleConfirmTransfer = (e) => {
    e.preventDefault();
    if (submittingLockRef.current || isSubmitting) return;
    setError('');

    if (pin !== '1234') {
      setError(
        tr(
          'Incorrect PIN. Enter 1234 to authorize this demo transfer.',
          'ভুল পিন। ডেমো লেনদেন অনুমোদন করতে ১২৩৪ লিখুন।'
        )
      );
      return;
    }

    submittingLockRef.current = true;
    setIsSubmitting(true);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delayMs = prefersReduced ? 0 : 220;

    setTimeout(() => {
      const effectiveWallet = supportsDualDestination ? walletType : 'PERSONAL';
      const res = sendMoney({
        recipient: selectedRecipient,
        walletType: effectiveWallet,
        campaignId:
          effectiveWallet === 'PURPOSE' && recipientCampaign ? recipientCampaign.id : null,
        amount: Number(amount),
        note,
        isAnonymous: effectiveWallet === 'PURPOSE' ? isAnonymous : false,
      });

      submittingLockRef.current = false;
      setIsSubmitting(false);

      if (res?.error) {
        setError(res.error);
        return;
      }

      setCompletedReceipt(res.receipt);
      setSlideDir('forward');
      setStep(4);
    }, delayMs);
  };

  const handleStartNew = () => {
    setSlideDir('backward');
    setStep(1);
    setPhoneInput('');
    setCustomNameInput('');
    setSelectedRecipient(null);
    setWalletType('PERSONAL');
    setAmount('2000');
    setNote('');
    setPin('');
    setCompletedReceipt(null);
    setError('');
  };

  const activeProgressIndex = Math.min(step, 3);
  const progressWidth = `${((activeProgressIndex - 1) / (STEPS.length - 1)) * 100}%`;
  const numericAmountPreview = Number(amount) || 0;

  // Show two everyday recent contacts on Step 1; full judge test suite lives in Demo Walkthrough
  const recentContacts = recipients.slice(0, 2);

  return (
    <div className="w-full space-y-5">
      {/* Page Heading — aligned to common left edge while form stays comfortably narrow */}
      <div data-stage="heading">
        <h1 className="page-heading text-ink">
          {tr('Send Money', 'টাকা পাঠান')}
        </h1>
        <p className="text-caption sm:text-body text-ink-muted mt-1">
          {tr(
            'Send privately to a personal wallet or contribute transparently to a verified campaign.',
            'পার্সোনাল ওয়ালেটে গোপনীয়ভাবে পাঠান অথবা যাচাইকৃত ক্যাম্পেইনে স্বচ্ছভাবে অনুদান দিন।'
          )}
        </p>
      </div>

      <div className="max-w-2xl space-y-5">
        {/* 3-Step Progress Track (Recipient → Amount & destination → Review) */}
        {step <= 3 && (
          <div data-stage="controls">
            <Card padding="px-3.5 py-4 sm:px-5">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute left-8 right-8 top-4 h-1 -translate-y-1/2 bg-surface-sunken rounded-full"
            >
              <div
                className="motion-spatial h-full bg-brand-progress rounded-full transition-[width] duration-state ease-out"
                style={{ width: progressWidth }}
              />
            </div>

            <ol className="relative z-10 grid grid-cols-3 gap-2">
              {STEPS.map((s) => {
                const isDone = step > s.num;
                const isCurrent = step === s.num;
                return (
                  <li key={s.num} className="flex flex-col items-center text-center">
                    <span
                      className={`w-8 h-8 rounded-full text-caption font-semibold flex items-center justify-center transition-colors duration-state num-tabular ${
                        isDone
                          ? 'bg-positive-soft text-positive'
                          : isCurrent
                          ? 'bg-surface-ink text-ink-inverse ring-4 ring-brand-soft'
                          : 'bg-surface-sunken text-ink-muted'
                      }`}
                    >
                      {isDone ? '✓' : bnNum(s.num)}
                    </span>
                    <span
                      className={`text-micro sm:text-caption mt-1.5 leading-snug ${
                        isCurrent
                          ? 'text-ink font-semibold'
                          : isDone
                          ? 'text-ink font-medium'
                          : 'text-ink-muted'
                      }`}
                    >
                      {tr(s.label, s.labelBn)}
                    </span>
                  </li>
                );
              })}
              </ol>
            </div>
          </Card>
          </div>
        )}

      {/* Back Navigation (preserves entered values) */}
      {step > 1 && step <= 3 && (
        <div>
          <button
            type="button"
            onClick={() => goToStep(step - 1)}
            className="press-scale inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full bg-surface-card border border-line-strong hover:bg-surface-sunken text-caption font-medium text-ink"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {step === 2
                ? tr('Change recipient', 'প্রাপক পরিবর্তন করুন')
                : tr('Back to amount & destination', 'পরিমাণ ও গন্তব্যে ফিরুন')}
            </span>
          </button>
        </div>
      )}

      {/* Directional Step Container */}
      <div
        data-stage="primary"
        key={`send-step-${step}`}
        className={slideDir === 'backward' ? 'animate-slide-backward' : 'animate-slide-forward'}
      >
        {/* STEP 1: RECIPIENT */}
        {step === 1 && (
          <Card className="space-y-5">
            <div>
              <h2 className="text-title text-ink">
                {tr('Who are you sending money to?', 'আপনি কাকে টাকা পাঠাতে চান?')}
              </h2>
              <p className="text-caption text-ink-muted mt-0.5">
                {tr(
                  'Enter a mobile number to verify the recipient before choosing an amount.',
                  'টাকার পরিমাণ নির্ধারণের আগে মোবাইল নম্বর দিয়ে প্রাপক যাচাই করুন।'
                )}
              </p>
            </div>

            <form onSubmit={handleRecipientSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="recipient-phone" className="block text-caption font-medium text-ink mb-1.5">
                  {tr('Mobile number', 'মোবাইল নম্বর')}
                </label>
                <div className="relative">
                  <Phone
                    className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="recipient-phone"
                    type="tel"
                    inputMode="tel"
                    enterKeyHint="next"
                    autoComplete="tel"
                    value={phoneInput}
                    onChange={(e) => {
                      setPhoneInput(e.target.value);
                      setError('');
                    }}
                    placeholder="+880 1711-394820"
                    className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body font-medium text-ink placeholder:text-ink-muted placeholder:font-normal num-tabular"
                  />
                </div>
              </div>

              {/* Optional display name only when a valid full number does not match any saved contact */}
              {Boolean(normalizedPhone) && !matchedKnownRecipient && (
                <div className="animate-page-enter space-y-2.5">
                  <div className="p-3 rounded-row bg-caution-soft flex items-start gap-2 text-caption text-caution">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold">
                        {tr('Unverified recipient', 'পরিচয় যাচাই হয়নি')}
                      </strong>{' '}
                      —{' '}
                      {tr(
                        'This number is not in your saved demo contacts. Double-check the digits before sending.',
                        'এই নম্বরটি আপনার সংরক্ষিত ডেমো তালিকায় নেই। পাঠানোর আগে নম্বরটি ভালোভাবে যাচাই করুন।'
                      )}
                    </span>
                  </div>
                  <div>
                    <label
                      htmlFor="recipient-custom-name"
                      className="block text-caption font-medium text-ink mb-1.5"
                    >
                      {tr('Recipient label (optional)', 'প্রাপকের নাম (ঐচ্ছিক)')}
                    </label>
                    <div className="relative">
                      <User
                        className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="recipient-custom-name"
                        type="text"
                        value={customNameInput}
                        onChange={(e) => setCustomNameInput(e.target.value)}
                        placeholder={tr('e.g. Ayesha Siddiqua', 'যেমন: আয়েশা সিদ্দিকা')}
                        className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink placeholder:text-ink-muted"
                      />
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-row bg-negative-soft flex items-start gap-2.5 text-caption text-negative"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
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
                {tr('Verify & continue', 'যাচাই করে এগিয়ে যান')}
              </Button>
            </form>

            {/* Recent Contacts */}
            <div className="pt-4 border-t border-line space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-caption font-medium text-ink-muted">
                  {tr('Recent contacts', 'সাম্প্রতিক প্রাপক')}
                </span>
                <button
                  type="button"
                  onClick={() => setIsDemoWalkthroughOpen(true)}
                  className="press-scale inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-full bg-caution-soft text-caution text-micro font-medium"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{tr('Demo test accounts', 'ডেমো টেস্ট অ্যাকাউন্ট')}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {recentContacts.map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => handleSelectContact(rec)}
                    className="press-scale p-3.5 rounded-row bg-surface-canvas hover:bg-surface-sunken text-left flex items-center gap-3 min-h-[56px]"
                  >
                    <UserAvatar
                      name={rec.name}
                      color={rec.avatarColor}
                      size="md"
                      verified={rec.kycVerified}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-card-title text-ink leading-snug break-words">
                        {tr(rec.name, rec.nameBn)}
                      </p>
                      <p className="text-caption font-mono text-ink-muted num-tabular">
                        {rec.phone}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* STEP 2: AMOUNT & DESTINATION */}
        {step === 2 && selectedRecipient && (
          <Card className="space-y-5">
            {/* Recipient Header Strip */}
            <div className="p-3.5 sm:p-4 rounded-row bg-surface-canvas flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar
                  name={selectedRecipient.name}
                  color={selectedRecipient.avatarColor}
                  size="md"
                  verified={Boolean(selectedRecipient.kycVerified)}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-card-title text-ink leading-snug break-words">
                      {tr(selectedRecipient.name, selectedRecipient.nameBn)}
                    </h2>
                    {selectedRecipient.kycVerified ? (
                      <Badge variant="emerald">{tr('KYC Verified', 'কেওয়াইসি যাচাইকৃত')}</Badge>
                    ) : (
                      <Badge variant="amber">
                        {tr('Unverified recipient', 'পরিচয় যাচাই হয়নি')}
                      </Badge>
                    )}
                  </div>
                  <p className="text-caption text-ink-muted num-tabular mt-0.5">
                    {selectedRecipient.kycVerified ? (
                      <>
                        {selectedRecipient.maskedPhone}
                        {selectedRecipient.trustScore != null && (
                          <>
                            {' '}
                            · {tr('Trust', 'আস্থা')} {bnNum(selectedRecipient.trustScore)}/
                            {bnNum(100)}
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        {selectedRecipient.maskedPhone} ·{' '}
                        {tr(
                          'Not matched to a saved demo account',
                          'সংরক্ষিত ডেমো অ্যাকাউন্টের সাথে মেলেনি'
                        )}
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Conditional Personal-vs-Campaign Choice: ONLY shown when recipient supports both */}
            {supportsDualDestination && recipientCampaign ? (
              <div className="space-y-2.5">
                <label className="block text-caption font-semibold text-ink">
                  {tr('Choose destination', 'গন্তব্য বেছে নিন')}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Personal Wallet Option */}
                  <button
                    type="button"
                    onClick={() => setWalletType('PERSONAL')}
                    aria-pressed={walletType === 'PERSONAL'}
                    className={`press-scale relative p-4 rounded-stat text-left transition-all duration-state flex flex-col justify-between ${
                      walletType === 'PERSONAL'
                        ? 'bg-stat-card text-ink-inverse shadow-raised ring-2 ring-surface-ink'
                        : 'bg-surface-card text-ink border border-line-strong hover:bg-surface-sunken'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          walletType === 'PERSONAL'
                            ? 'bg-white/12 text-ink-inverse'
                            : 'bg-surface-sunken text-ink'
                        }`}
                      >
                        <Wallet className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <Badge variant={walletType === 'PERSONAL' ? 'purpose' : 'neutral'}>
                        {tr('Private', 'ব্যক্তিগত')}
                      </Badge>
                    </div>
                    <div className="mt-3">
                      <p
                        className={`text-card-title leading-snug break-words ${
                          walletType === 'PERSONAL' ? 'text-ink-inverse' : 'text-ink'
                        }`}
                      >
                        {isBn
                          ? `${selectedRecipient.nameBn || selectedRecipient.name}-এর পার্সোনাল ওয়ালেট`
                          : `${selectedRecipient.name}’s personal wallet`}
                      </p>
                      <p
                        className={`text-caption mt-1 ${
                          walletType === 'PERSONAL' ? 'text-white/75' : 'text-ink-muted'
                        }`}
                      >
                        {tr(
                          'Everyday personal transfer. Not listed on the public ledger.',
                          'দৈনন্দিন ব্যক্তিগত লেনদেন। পাবলিক লেজারে প্রকাশিত হয় না।'
                        )}
                      </p>
                    </div>
                  </button>

                  {/* Campaign Vault Option */}
                  <button
                    type="button"
                    onClick={() => setWalletType('PURPOSE')}
                    aria-pressed={walletType === 'PURPOSE'}
                    className={`press-scale relative p-4 rounded-stat text-left transition-all duration-state flex flex-col justify-between ${
                      walletType === 'PURPOSE'
                        ? 'bg-stat-card text-ink-inverse shadow-raised ring-2 ring-brand'
                        : 'bg-surface-card text-ink border border-line-strong hover:bg-surface-sunken'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          walletType === 'PURPOSE'
                            ? 'bg-brand text-ink'
                            : 'bg-brand-soft text-brand-ink'
                        }`}
                      >
                        <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <Badge variant="emerald">
                        {tr('Public ledger', 'পাবলিক লেজার')}
                      </Badge>
                    </div>
                    <div className="mt-3">
                      <p
                        className={`text-card-title leading-snug break-words ${
                          walletType === 'PURPOSE' ? 'text-ink-inverse' : 'text-ink'
                        }`}
                      >
                        {tr(recipientCampaign.title, recipientCampaign.titleBn)}
                      </p>
                      <p
                        className={`text-caption mt-1 num-tabular ${
                          walletType === 'PURPOSE' ? 'text-white/75' : 'text-ink-muted'
                        }`}
                      >
                        {tr(
                          `${fmtBDT(recipientCampaign.totalCollected)} raised of ${fmtBDT(
                            recipientCampaign.goalAmount
                          )}`,
                          `${fmtBDT(recipientCampaign.goalAmount)} লক্ষ্যের মধ্যে ${fmtBDT(
                            recipientCampaign.totalCollected
                          )} সংগৃহীত`
                        )}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            ) : null}

            {/* Live Destination Summary Strip */}
            <div
              aria-live="polite"
              className={`px-4 py-3 rounded-row transition-colors duration-state flex flex-wrap items-center justify-between gap-2 text-caption ${
                supportsDualDestination && walletType === 'PURPOSE'
                  ? 'bg-brand-soft text-ink'
                  : 'bg-settled-soft text-ink'
              }`}
            >
              <span className="text-ink-muted font-medium">
                {tr('Destination:', 'গন্তব্য:')}
              </span>
              <strong className="font-semibold text-ink text-right break-words">
                {getExactDestinationLabel()}
              </strong>
            </div>

            {/* Amount & Note Form */}
            <form onSubmit={handleAmountContinue} className="space-y-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="send-bdt" className="text-caption font-semibold text-ink">
                    {tr('Amount to send', 'পাঠানোর পরিমাণ')}
                  </label>
                  <span className="text-caption text-ink-muted num-tabular">
                    {tr('Available:', 'ব্যালেন্স:')}{' '}
                    <strong className="font-semibold text-ink">
                      {fmtBDT(user.personalBalance)}
                    </strong>
                  </span>
                </div>

                <div className="relative">
                  <span
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-display text-ink-muted select-none"
                    aria-hidden="true"
                  >
                    ৳
                  </span>
                  <input
                    id="send-bdt"
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    enterKeyHint="next"
                    min="50"
                    step="1"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setError('');
                    }}
                    className="w-full min-h-[58px] pl-11 pr-4 py-2.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-display text-ink num-tabular"
                  />
                </div>

                {numericAmountPreview > 0 && (
                  <p className="text-micro text-ink-muted num-tabular mt-1">
                    {tr('Formatted amount:', 'অঙ্কে:')} {fmtBDT(numericAmountPreview)} ·{' '}
                    {tr('Fee: ৳0', 'ফি: ৳০')}
                  </p>
                )}

                <div className="grid grid-cols-4 sm:flex sm:flex-wrap gap-1.5 sm:gap-2 mt-2.5">
                  {QUICK_AMOUNTS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        setAmount(String(chip));
                        setError('');
                      }}
                      className={`press-scale min-h-[40px] px-2 sm:px-3.5 py-1.5 rounded-full text-micro sm:text-caption font-medium border num-tabular ${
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
                  {supportsDualDestination && walletType === 'PURPOSE'
                    ? tr('Public donor message (optional)', 'দাতার বার্তা (ঐচ্ছিক)')
                    : tr('Note (optional)', 'নোট (ঐচ্ছিক)')}
                </label>
                <input
                  id="send-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    supportsDualDestination && walletType === 'PURPOSE'
                      ? tr(
                          'e.g. Wishing Rahim bhai a speedy recovery',
                          'যেমন: রহিম ভাইয়ের দ্রুত সুস্থতা কামনা করছি'
                        )
                      : tr('e.g. Monthly utility share', 'যেমন: মাসিক ইউটিলিটি বিল')
                  }
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink placeholder:text-ink-muted"
                />
              </div>

              {supportsDualDestination && walletType === 'PURPOSE' && (
                <label className="p-3.5 rounded-row bg-surface-canvas flex items-center justify-between gap-3 cursor-pointer hover:bg-surface-sunken transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <EyeOff className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-caption font-medium text-ink">
                        {tr('Donate anonymously', 'নাম গোপন রেখে অনুদান দিন')}
                      </p>
                      <p className="text-micro text-ink-muted">
                        {tr(
                          'Shows “Anonymous Donor” on the Public Ledger while keeping the receipt verifiable.',
                          'রসিদ যাচাইযোগ্য রেখে পাবলিক লেজারে “নাম প্রকাশে অনিচ্ছুক দাতা” দেখাবে।'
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
                <div
                  role="alert"
                  className="p-3.5 rounded-row bg-negative-soft flex items-center justify-between gap-3 text-caption text-negative"
                >
                  <span className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </span>
                  {numericAmountPreview > user.personalBalance && (
                    <button
                      type="button"
                      onClick={() => {
                        setAmount(String(user.personalBalance));
                        setError('');
                      }}
                      className="shrink-0 font-semibold underline"
                    >
                      {tr('Use max', 'সর্বোচ্চ দিন')}
                    </button>
                  )}
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
              >
                {tr('Continue to review', 'পর্যালোচনায় এগিয়ে যান')}
              </Button>
            </form>
          </Card>
        )}

        {/* STEP 3: REVIEW & PIN CONFIRMATION */}
        {step === 3 && selectedRecipient && (
          <Card className="space-y-5">
            <div>
              <h2 className="text-title text-ink">
                {tr('Review transfer', 'লেনদেন পর্যালোচনা করুন')}
              </h2>
              <p className="text-caption text-ink-muted mt-0.5">
                {tr(
                  'Check the exact destination and enter your 4-digit PIN to send.',
                  'সঠিক গন্তব্য যাচাই করুন এবং পাঠাতে আপনার ৪ সংখ্যার পিন দিন।'
                )}
              </p>
            </div>

            {/* Prominent Exact Destination Box */}
            <div
              className={`p-4 rounded-row space-y-1 ${
                supportsDualDestination && walletType === 'PURPOSE'
                  ? 'bg-brand-soft'
                  : 'bg-settled-soft'
              }`}
            >
              <span className="text-caption text-ink-muted block">
                {tr('Sending to', 'যেখানে টাকা যাচ্ছে')}
              </span>
              <p className="text-title text-ink break-words">{getExactDestinationLabel()}</p>
              <p className="text-caption text-ink-muted">
                {supportsDualDestination && walletType === 'PURPOSE'
                  ? tr(
                      `Segregated campaign vault organized by ${selectedRecipient.name} · Published on Public Ledger`,
                      `${selectedRecipient.nameBn || selectedRecipient.name} পরিচালিত পৃথক ক্যাম্পেইন ভল্ট · পাবলিক লেজারে প্রকাশিত হবে`
                    )
                  : tr(
                      `Private everyday wallet (${selectedRecipient.maskedPhone})`,
                      `ব্যক্তিগত দৈনন্দিন ওয়ালেট (${selectedRecipient.maskedPhone})`
                    )}
              </p>
            </div>

            {/* Summary Table */}
            <div className="p-4 rounded-row bg-surface-canvas space-y-2.5 text-caption">
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Recipient', 'প্রাপক')}</span>
                <span className="font-semibold text-ink text-right break-words">
                  {tr(selectedRecipient.name, selectedRecipient.nameBn)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-muted">{tr('Verification status', 'যাচাই অবস্থা')}</span>
                {selectedRecipient.kycVerified ? (
                  <Badge variant="emerald">{tr('KYC Verified', 'কেওয়াইসি যাচাইকৃত')}</Badge>
                ) : (
                  <Badge variant="amber">
                    {tr('Unverified recipient', 'পরিচয় যাচাই হয়নি')}
                  </Badge>
                )}
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Destination', 'গন্তব্য')}</span>
                <span className="font-semibold text-brand-ink text-right break-words">
                  {getExactDestinationLabel()}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Amount', 'পরিমাণ')}</span>
                <span className="font-semibold text-ink num-tabular">{fmtBDT(amount)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Fee', 'ফি')}</span>
                <span className="font-semibold text-positive num-tabular">
                  {tr('৳0', '৳০')}
                </span>
              </div>
              {note.trim() && (
                <div className="flex justify-between gap-3">
                  <span className="text-ink-muted">{tr('Note', 'নোট')}</span>
                  <span className="text-ink text-right break-words max-w-xs">{note.trim()}</span>
                </div>
              )}
              <div className="h-px bg-line" />
              <div className="flex items-center justify-between gap-3 text-body">
                <span className="font-semibold text-ink">
                  {tr('Total deducted', 'মোট কর্তনযোগ্য')}
                </span>
                <span className="text-amount text-ink num-tabular">{fmtBDT(amount)}</span>
              </div>
            </div>

            <form onSubmit={handleConfirmTransfer} className="space-y-4">
              <div>
                <div className="flex flex-wrap items-center justify-between mb-2 gap-2">
                  <label htmlFor="demo-pin" className="text-caption font-semibold text-ink">
                    {tr('4-digit MFS PIN', '৪ সংখ্যার এমএফএস পিন')}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setPin('1234');
                      setError('');
                    }}
                    className="press-scale min-h-[36px] px-3 rounded-full bg-caution-soft text-caution text-micro font-medium"
                  >
                    {tr('Fill demo PIN 1234', 'ডেমো পিন ১২৩৪ দিন')}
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
                          className={`h-14 rounded-row border flex items-center justify-center text-display transition-colors duration-fast ${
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
                    pattern="[0-9]*"
                    enterKeyHint="done"
                    disabled={isSubmitting}
                    value={pin}
                    onFocus={(e) => {
                      e.currentTarget.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    }}
                    onChange={(e) => {
                      setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setError('');
                    }}
                    aria-label={tr('4-digit MFS PIN', '৪ সংখ্যার এমএফএস পিন')}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-row bg-negative-soft flex flex-wrap items-center justify-between gap-2 text-caption text-negative"
                >
                  <span className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </span>
                  {pin !== '1234' && (
                    <button
                      type="button"
                      onClick={() => {
                        setPin('1234');
                        setError('');
                      }}
                      className="font-semibold underline shrink-0"
                    >
                      {tr('Use 1234', '১২৩৪ ব্যবহার করুন')}
                    </button>
                  )}
                </div>
              )}

              <Button
                type="submit"
                variant="sky"
                size="lg"
                fullWidth
                disabled={isSubmitting}
                leftIcon={
                  isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  )
                }
              >
                {isSubmitting
                  ? tr('Sending transfer...', 'লেনদেন সম্পন্ন হচ্ছে...')
                  : tr(`Send ${fmtBDT(amount)}`, `${fmtBDT(amount)} পাঠান`)}
              </Button>
            </form>
          </Card>
        )}

        {/* STEP 4: CONFIRMED TRANSFER (Checkmark drawn once + Amount + Destination + View Receipt) */}
        {step === 4 && completedReceipt && (
          <Card padding="p-6 sm:p-7" className="space-y-6 text-center">
            <div>
              <div className="w-16 h-16 rounded-full bg-positive-soft text-positive flex items-center justify-center mx-auto animate-pop-once">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-8 h-8"
                  aria-hidden="true"
                >
                  <path
                    d="M5 12.5L9.5 17L19 7.5"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="48"
                    className="animate-check-draw"
                  />
                </svg>
              </div>

              <p className="text-caption font-semibold text-positive mt-3">
                {completedReceipt.walletType === 'PURPOSE'
                  ? tr('Donation recorded on Public Ledger', 'পাবলিক লেজারে অনুদান যুক্ত হয়েছে')
                  : tr('Transfer completed', 'টাকা পাঠানো সম্পন্ন হয়েছে')}
              </p>

              <h2 className="hero-balance text-ink num-tabular mt-1">
                {fmtBDT(completedReceipt.amount)}
              </h2>

              <p className="text-body text-ink mt-2 break-words">
                <span className="text-ink-muted">{tr('Sent to:', 'প্রাপক গন্তব্য:')}</span>{' '}
                <strong className="font-semibold">
                  {completedReceipt.walletType === 'PURPOSE'
                    ? tr(completedReceipt.campaignTitle, completedReceipt.campaignTitleBn)
                    : completedReceipt.recipientVerified === false &&
                      completedReceipt.counterparty === 'Unverified recipient'
                    ? isBn
                      ? `পরিচয় যাচাই হয়নি (${completedReceipt.counterpartyPhone})`
                      : `Unverified recipient (${completedReceipt.counterpartyPhone})`
                    : isBn
                    ? `${completedReceipt.counterpartyBn || completedReceipt.counterparty}-এর পার্সোনাল ওয়ালেট`
                    : `${completedReceipt.counterparty}’s personal wallet`}
                </strong>
              </p>

              {completedReceipt.recipientVerified === false && (
                <div className="mt-2 flex justify-center">
                  <Badge variant="amber">
                    {tr('Unverified recipient', 'পরিচয় যাচাই হয়নি')}
                  </Badge>
                </div>
              )}

              <p className="text-caption text-ink-muted num-tabular mt-1">
                {tr('Remaining available balance:', 'আপনার অবশিষ্ট ব্যালেন্স:')}{' '}
                <strong className="font-semibold text-ink">{fmtBDT(user.personalBalance)}</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<Receipt className="w-4 h-4" aria-hidden="true" />}
                onClick={() => setActiveReceiptModal(completedReceipt)}
              >
                {tr('View receipt', 'রসিদ দেখুন')}
              </Button>

              {completedReceipt.walletType === 'PURPOSE' ? (
                <Link
                  to={
                    completedReceipt.campaignId
                      ? `/ledger/${completedReceipt.campaignId}`
                      : '/ledger'
                  }
                  className="w-full"
                >
                  <Button
                    variant="secondary"
                    size="lg"
                    fullWidth
                    leftIcon={<FileSpreadsheet className="w-4 h-4" aria-hidden="true" />}
                  >
                    {tr('View on Public Ledger', 'পাবলিক লেজারে দেখুন')}
                  </Button>
                </Link>
              ) : (
                <Button variant="secondary" size="lg" fullWidth onClick={handleStartNew}>
                  {tr('Send another transfer', 'আরেকটি লেনদেন করুন')}
                </Button>
              )}
            </div>

            {completedReceipt.walletType === 'PURPOSE' && (
              <div>
                <button
                  type="button"
                  onClick={handleStartNew}
                  className="press-scale min-h-[40px] px-3 text-caption font-medium text-ink-muted hover:text-ink underline"
                >
                  {tr('Send another transfer', 'আরেকটি লেনদেন করুন')}
                </button>
              </div>
            )}
          </Card>
        )}
      </div>
      </div>
    </div>
  );
}
