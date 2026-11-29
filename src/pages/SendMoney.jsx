import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Phone,
  ShieldCheck,
  ShieldAlert,
  Wallet,
  HeartHandshake,
  FileSpreadsheet,
  AlertCircle,
  EyeOff,
  BookOpen,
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

const STEPS = [
  { num: 1, label: 'Recipient', labelBn: 'প্রাপক' },
  { num: 2, label: 'Amount & destination', labelBn: 'পরিমাণ ও গন্তব্য' },
  { num: 3, label: 'Review', labelBn: 'চূড়ান্ত যাচাই' },
];

const QUICK_AMOUNTS = [500, 1000, 2000, 5000];

function getPersonalWalletLabel(recipient, isBn) {
  if (!recipient) return '';
  if (!recipient.kycVerified && recipient.name === 'Unverified recipient') {
    return isBn
      ? `পরিচয় যাচাই হয়নি (${recipient.maskedPhone})`
      : `Unverified recipient (${recipient.maskedPhone})`;
  }
  const firstNameEn =
    recipient.id === 'rec-nadia'
      ? 'Nadia'
      : recipient.id === 'rec-karim'
      ? 'Karim'
      : recipient.name;
  const firstNameBn =
    recipient.id === 'rec-nadia'
      ? 'নাদিয়া'
      : recipient.id === 'rec-karim'
      ? 'করিম'
      : recipient.nameBn || recipient.name;

  return isBn ? `${firstNameBn}-এর পার্সোনাল ওয়ালেট` : `${firstNameEn}’s personal wallet`;
}

function TransferSummaryCard({
  tr,
  fmtBDT,
  selectedRecipient,
  destinationLabel,
  amount,
  isPurpose,
  userBalance,
  step,
}) {
  const numericAmt = Number(amount) || 0;
  return (
    <Card padding="p-5" className="space-y-4" data-testid="transfer-summary-panel">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
        <h2 className="text-card-title text-ink">{tr('Transfer summary', 'লেনদেনের সারসংক্ষেপ')}</h2>
        <span className="text-micro text-ink-muted num-tabular">
          {tr('Balance:', 'ব্যালেন্স:')} {fmtBDT(userBalance)}
        </span>
      </div>

      <dl className="space-y-3 text-caption">
        <div className="flex items-start justify-between gap-3">
          <dt className="text-ink-muted shrink-0">{tr('Recipient', 'প্রাপক')}</dt>
          <dd className="text-right font-medium text-ink break-words">
            {selectedRecipient ? (
              <span className="inline-flex flex-col items-end gap-1">
                <span>{tr(selectedRecipient.name, selectedRecipient.nameBn)}</span>
                {selectedRecipient.kycVerified ? (
                  <Badge
                    variant="emerald"
                    icon={<ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />}
                  >
                    {tr('KYC Verified', 'কেওয়াইসি যাচাইকৃত')}
                  </Badge>
                ) : (
                  <Badge
                    variant="amber"
                    icon={<ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} />}
                  >
                    {tr('Unverified recipient', 'পরিচয় যাচাই হয়নি')}
                  </Badge>
                )}
              </span>
            ) : (
              <span className="text-ink-subtle font-normal">
                {tr('Not selected yet', 'এখনো নির্বাচিত হয়নি')}
              </span>
            )}
          </dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="text-ink-muted shrink-0">{tr('Destination', 'গন্তব্য')}</dt>
          <dd
            data-testid="summary-destination"
            className={`text-right font-medium break-words ${
              selectedRecipient ? (isPurpose ? 'text-brand-ink' : 'text-ink') : 'text-ink-subtle font-normal'
            }`}
          >
            {selectedRecipient ? destinationLabel : tr('Select recipient first', 'আগে প্রাপক নির্বাচন করুন')}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-ink-muted shrink-0">{tr('Amount', 'পরিমাণ')}</dt>
          <dd className="text-right font-semibold text-ink num-tabular">
            {step >= 2 && numericAmt > 0 ? fmtBDT(numericAmt) : '—'}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-ink-muted shrink-0">{tr('Fee', 'ফি')}</dt>
          <dd className="text-right font-medium text-positive num-tabular">{tr('৳0', '৳০')}</dd>
        </div>

        <div className="pt-3 border-t border-line flex items-center justify-between gap-3 text-body">
          <dt className="font-semibold text-ink">{tr('Total to pay', 'মোট পরিশোধ')}</dt>
          <dd className="text-amount font-semibold text-ink num-tabular">
            {step >= 2 && numericAmt > 0 ? fmtBDT(numericAmt) : '—'}
          </dd>
        </div>
      </dl>
    </Card>
  );
}

/*
 * Send Money — Asymmetric Desktop Split (7:5):
 * - Left: 3-step guided form (Recipient → Amount & destination → Review) with one primary CTA per step.
 * - Right (desktop): Live Transfer Summary bound to recipient, destination, amount, and fee.
 * - Mobile: Transfer Summary appears directly above confirmation on Step 3.
 */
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
      setWalletType(found.activeCampaignId ? sendPreFill.walletType || 'PURPOSE' : 'PERSONAL');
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
  const isPurposeDestination = supportsDualDestination && walletType === 'PURPOSE' && Boolean(recipientCampaign);

  const getExactDestinationLabel = () => {
    if (!selectedRecipient) return '';
    if (isPurposeDestination && recipientCampaign) {
      return tr(recipientCampaign.title, recipientCampaign.titleBn);
    }
    return getPersonalWalletLabel(selectedRecipient, isBn);
  };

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
          ? `আপনার ব্যবহারযোগ্য ব্যালেন্সের (${fmtBDT(user.personalBalance)}) চেয়ে পরিমাণটি বেশি।`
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
    const delayMs = prefersReduced ? 0 : 200;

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
  const recentContacts = recipients.slice(0, 2);
  const destinationLabel = getExactDestinationLabel();

  return (
    <div className="w-full space-y-6">
      {/* Page Heading */}
      <div data-stage="heading">
        <h1 className="page-heading text-ink">{tr('Send money', 'টাকা পাঠান')}</h1>
        <p className="text-caption text-ink-muted mt-1">
          {tr(
            'Send privately to a personal wallet or contribute to a campaign on the Public Ledger',
            'পার্সোনাল ওয়ালেটে ব্যক্তিগতভাবে পাঠান অথবা পাবলিক লেজারে থাকা ক্যাম্পেইনে অনুদান দিন'
          )}
        </p>
      </div>

      {/* Asymmetric Desktop Split: Left Form (7 cols) + Right Live Transfer Summary (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4 min-w-0">
          {/* 3-Step Track */}
          {step <= 3 && (
            <div data-stage="controls">
              <Card padding="px-4 py-4">
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="absolute left-8 right-8 top-4 h-0.5 -translate-y-1/2 bg-surface-sunken"
                  >
                    <div
                      className="motion-spatial h-full bg-brand transition-[width] duration-state ease-out"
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
                            className={`w-8 h-8 rounded-full text-caption font-medium flex items-center justify-center transition-colors duration-state num-tabular border ${
                              isDone
                                ? 'bg-positive-soft text-positive border-positive/25'
                                : isCurrent
                                ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                                : 'bg-surface-card text-ink-muted border-line-strong'
                            }`}
                          >
                            {isDone ? '✓' : bnNum(s.num)}
                          </span>
                          <span
                            className={`text-micro sm:text-caption mt-1.5 leading-snug ${
                              isCurrent ? 'text-ink font-medium' : 'text-ink-muted'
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

          {/* Back Navigation (preserves values) */}
          {step > 1 && step <= 3 && (
            <div>
              <button
                type="button"
                onClick={() => goToStep(step - 1)}
                className="press-scale inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-btn bg-surface-card border border-line-strong hover:bg-surface-sunken text-caption font-medium text-ink"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {step === 2
                    ? tr('Change recipient', 'প্রাপক পরিবর্তন করুন')
                    : tr('Back to amount & destination', 'পরিমাণ ও গন্তব্যে ফিরুন')}
                </span>
              </button>
            </div>
          )}

          {/* Animated Step Body (only the changing step animates) */}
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
                      'Enter a full 11-digit mobile number or select a saved demo contact',
                      '১১ সংখ্যার মোবাইল নম্বর লিখুন অথবা সংরক্ষিত ডেমো প্রাপক বেছে নিন'
                    )}
                  </p>
                </div>

                <form onSubmit={handleRecipientSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="recipient-phone"
                      className="block text-caption font-medium text-ink mb-1.5"
                    >
                      {tr('Mobile number', 'মোবাইল নম্বর')}
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.5}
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
                        className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-btn bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body font-medium text-ink placeholder:text-ink-subtle placeholder:font-normal num-tabular"
                      />
                    </div>
                  </div>

                  {Boolean(normalizedPhone) && !matchedKnownRecipient && (
                    <div className="animate-page-enter space-y-3">
                      <div className="p-3 rounded-row bg-caution-soft border border-caution/20 flex items-start gap-2 text-caption text-caution">
                        <ShieldAlert
                          className="w-4 h-4 shrink-0 mt-0.5"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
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
                            className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                          <input
                            id="recipient-custom-name"
                            type="text"
                            value={customNameInput}
                            onChange={(e) => setCustomNameInput(e.target.value)}
                            placeholder={tr('e.g. Ayesha Siddiqua', 'যেমন: আয়েশা সিদ্দিকা')}
                            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-btn bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink placeholder:text-ink-subtle"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="p-3 rounded-row bg-negative-soft border border-negative/20 flex items-start gap-2 text-caption text-negative"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    rightIcon={<ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                  >
                    {tr('Verify & continue', 'যাচাই করে এগিয়ে যান')}
                  </Button>
                </form>

                {/* Recent Saved Demo Contacts */}
                <div className="pt-4 border-t border-line space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-caption font-medium text-ink-muted">
                      {tr('Recent contacts', 'সাম্প্রতিক প্রাপক')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsDemoWalkthroughOpen(true)}
                      className="press-scale inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-btn bg-surface-sunken hover:bg-surface-canvas border border-line text-micro font-medium text-ink-muted hover:text-ink"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      <span>{tr('Demo test accounts', 'ডেমো টেস্ট অ্যাকাউন্ট')}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {recentContacts.map((rec) => (
                      <button
                        key={rec.id}
                        type="button"
                        onClick={() => handleSelectContact(rec)}
                        className="press-scale p-3 rounded-row bg-surface-canvas hover:bg-surface-sunken border border-line text-left flex items-center gap-3 min-h-[56px]"
                      >
                        <UserAvatar
                          name={rec.name}
                          color={rec.avatarColor}
                          size="md"
                          verified={rec.kycVerified}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-card-title text-ink leading-snug truncate">
                            {tr(rec.name, rec.nameBn)}
                          </p>
                          <p className="text-micro font-mono text-ink-muted num-tabular">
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
                {/* Recipient Identity Strip */}
                <div className="p-3.5 rounded-row bg-surface-canvas border border-line flex items-center gap-3 min-w-0">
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
                        <Badge
                          variant="emerald"
                          icon={<ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />}
                        >
                          {tr('KYC Verified', 'কেওয়াইসি যাচাইকৃত')}
                        </Badge>
                      ) : (
                        <Badge
                          variant="amber"
                          icon={<ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} />}
                        >
                          {tr('Unverified recipient', 'পরিচয় যাচাই হয়নি')}
                        </Badge>
                      )}
                    </div>
                    <p className="text-micro text-ink-muted num-tabular mt-0.5">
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

                {/* Explicit Personal-vs-Campaign Choice ONLY when contact supports both */}
                {supportsDualDestination && recipientCampaign && (
                  <div className="space-y-2.5">
                    <label className="block text-caption font-medium text-ink">
                      {tr('Choose destination', 'গন্তব্য বেছে নিন')}
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setWalletType('PERSONAL')}
                        aria-pressed={walletType === 'PERSONAL'}
                        className={`press-scale p-4 rounded-card text-left transition-colors duration-fast flex flex-col justify-between border ${
                          walletType === 'PERSONAL'
                            ? 'bg-surface-dark-2 text-ink-inverse border-surface-dark-2'
                            : 'bg-surface-card text-ink border-line-strong hover:bg-surface-canvas'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Wallet
                            className={`w-4 h-4 shrink-0 ${
                              walletType === 'PERSONAL' ? 'text-ink-inverse' : 'text-ink-muted'
                            }`}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                          <Badge variant={walletType === 'PERSONAL' ? 'sky' : 'neutral'}>
                            {tr('Private', 'ব্যক্তিগত')}
                          </Badge>
                        </div>
                        <div className="mt-3">
                          <p
                            className={`text-card-title leading-snug break-words ${
                              walletType === 'PERSONAL' ? 'text-ink-inverse' : 'text-ink'
                            }`}
                          >
                            {getPersonalWalletLabel(selectedRecipient, isBn)}
                          </p>
                          <p
                            className={`text-micro mt-1 ${
                              walletType === 'PERSONAL' ? 'text-[#A1A1A6]' : 'text-ink-muted'
                            }`}
                          >
                            {tr(
                              'Personal transfer. Not shown on the Public Ledger.',
                              'ব্যক্তিগত লেনদেন। পাবলিক লেজারে প্রকাশিত হয় না।'
                            )}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setWalletType('PURPOSE')}
                        aria-pressed={walletType === 'PURPOSE'}
                        className={`press-scale p-4 rounded-card text-left transition-colors duration-fast flex flex-col justify-between border ${
                          walletType === 'PURPOSE'
                            ? 'bg-surface-dark-2 text-ink-inverse border-brand'
                            : 'bg-surface-card text-ink border-line-strong hover:bg-surface-canvas'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <HeartHandshake
                            className={`w-4 h-4 shrink-0 ${
                              walletType === 'PURPOSE' ? 'text-brand-mid' : 'text-brand-ink'
                            }`}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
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
                            className={`text-micro mt-1 num-tabular ${
                              walletType === 'PURPOSE' ? 'text-[#A1A1A6]' : 'text-ink-muted'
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
                )}

                {/* Amount & Note Form */}
                <form onSubmit={handleAmountContinue} className="space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <label htmlFor="send-bdt" className="text-caption font-medium text-ink">
                        {tr('Amount to send', 'পাঠানোর পরিমাণ')}
                      </label>
                      <span className="text-micro text-ink-muted num-tabular">
                        {tr('Available:', 'ব্যালেন্স:')}{' '}
                        <strong className="font-semibold text-ink">
                          {fmtBDT(user.personalBalance)}
                        </strong>
                      </span>
                    </div>

                    <div className="relative">
                      <span
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-title text-ink-muted select-none"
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
                        className="w-full min-h-[52px] pl-10 pr-4 py-2 rounded-btn bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-title-lg font-semibold text-ink num-tabular"
                      />
                    </div>

                    <div className="grid grid-cols-4 sm:flex sm:flex-wrap gap-2 mt-2.5">
                      {QUICK_AMOUNTS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => {
                            setAmount(String(chip));
                            setError('');
                          }}
                          className={`press-scale min-h-[40px] sm:min-h-[34px] px-3 py-1 rounded-btn text-caption font-medium border num-tabular ${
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
                    <label
                      htmlFor="send-note"
                      className="block text-caption font-medium text-ink mb-1.5"
                    >
                      {isPurposeDestination
                        ? tr('Public donor message (optional)', 'দাতার বার্তা (ঐচ্ছিক)')
                        : tr('Note (optional)', 'নোট (ঐচ্ছিক)')}
                    </label>
                    <input
                      id="send-note"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={
                        isPurposeDestination
                          ? tr(
                              'e.g. Wishing Rahim a speedy recovery',
                              'যেমন: রহিমের দ্রুত সুস্থতা কামনা করছি'
                            )
                          : tr('e.g. Monthly utility share', 'যেমন: মাসিক ইউটিলিটি বিল')
                      }
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-btn bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink placeholder:text-ink-subtle"
                    />
                  </div>

                  {isPurposeDestination && (
                    <label className="p-3.5 rounded-row bg-surface-canvas border border-line flex items-center justify-between gap-3 cursor-pointer hover:bg-surface-sunken transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <EyeOff className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-caption font-medium text-ink">
                            {tr('Donate anonymously', 'নাম গোপন রেখে অনুদান দিন')}
                          </p>
                          <p className="text-micro text-ink-muted">
                            {tr(
                              'Shows Anonymous Donor on the Public Ledger while keeping your receipt',
                              'রসিদ সংরক্ষণ করে পাবলিক লেজারে নাম প্রকাশে অনিচ্ছুক দাতা দেখাবে'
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
                      className="p-3 rounded-row bg-negative-soft border border-negative/20 flex items-center justify-between gap-3 text-caption text-negative"
                    >
                      <span className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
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
                    rightIcon={<ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                  >
                    {tr('Continue to review', 'পর্যালোচনায় এগিয়ে যান')}
                  </Button>
                </form>
              </Card>
            )}

            {/* STEP 3: REVIEW & PIN CONFIRMATION */}
            {step === 3 && selectedRecipient && (
              <div className="space-y-4">
                {/* Mobile-only summary directly above confirmation */}
                <div className="lg:hidden">
                  <TransferSummaryCard
                    tr={tr}
                    fmtBDT={fmtBDT}
                    selectedRecipient={selectedRecipient}
                    destinationLabel={destinationLabel}
                    amount={amount}
                    isPurpose={isPurposeDestination}
                    userBalance={user.personalBalance}
                    step={step}
                  />
                </div>

                <Card className="space-y-5">
                  <div>
                    <h2 className="text-title text-ink">
                      {tr('Confirm transfer', 'লেনদেন নিশ্চিত করুন')}
                    </h2>
                    <p className="text-caption text-ink-muted mt-0.5">
                      {tr(
                        'Enter your 4-digit demo PIN to authorize this transfer',
                        'ডেমো লেনদেন অনুমোদন করতে ৪ সংখ্যার পিন লিখুন'
                      )}
                    </p>
                  </div>

                  <form onSubmit={handleConfirmTransfer} className="space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between mb-2 gap-2">
                        <label htmlFor="demo-pin" className="text-caption font-medium text-ink">
                          {tr('4-digit MFS PIN', '৪ সংখ্যার এমএফএস পিন')}
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setPin('1234');
                            setError('');
                          }}
                          className="press-scale min-h-[34px] px-3 rounded-btn bg-surface-sunken hover:bg-surface-canvas border border-line text-micro font-medium text-ink"
                        >
                          {tr('Fill demo PIN 1234', 'ডেমো পিন ১২৩৪ দিন')}
                        </button>
                      </div>

                      <div className="relative max-w-xs">
                        <div className="grid grid-cols-4 gap-2.5 pointer-events-none">
                          {[0, 1, 2, 3].map((idx) => {
                            const filled = Boolean(pin[idx]);
                            const activeBox = pin.length === idx;
                            return (
                              <div
                                key={idx}
                                className={`h-12 rounded-btn border flex items-center justify-center text-title transition-colors duration-fast ${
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
                        className="p-3 rounded-row bg-negative-soft border border-negative/20 flex flex-wrap items-center justify-between gap-2 text-caption text-negative"
                      >
                        <span className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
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

                    {/* Repeated Destination Directly Beside/Above Final Confirmation Button */}
                    <div
                      data-testid="confirm-destination-callout"
                      className={`p-3.5 rounded-row border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isPurposeDestination
                          ? 'bg-brand-soft/60 border-brand/20'
                          : 'bg-surface-canvas border-line'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-micro text-ink-muted">
                          {tr('Confirming transfer to', 'নিশ্চিতকৃত গন্তব্য')}
                        </p>
                        <p className="text-card-title text-ink break-words">{destinationLabel}</p>
                      </div>

                      <Button
                        type="submit"
                        variant="sky"
                        size="lg"
                        className="shrink-0 w-full sm:w-auto"
                        disabled={isSubmitting}
                        leftIcon={
                          isSubmitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <ShieldCheck className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                          )
                        }
                      >
                        {isSubmitting
                          ? tr('Sending...', 'পাঠানো হচ্ছে...')
                          : tr(`Send ${fmtBDT(amount)}`, `${fmtBDT(amount)} পাঠান`)}
                      </Button>
                    </div>
                  </form>
                </Card>
              </div>
            )}

            {/* STEP 4: CONFIRMED TRANSFER */}
            {step === 4 && completedReceipt && (
              <Card padding="p-6" className="space-y-5 text-center">
                <div>
                  <div className="w-12 h-12 rounded-full bg-positive-soft text-positive flex items-center justify-center mx-auto animate-pop-once">
                    <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" aria-hidden="true">
                      <path
                        d="M5 12.5L9.5 17L19 7.5"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="48"
                        className="animate-check-draw"
                      />
                    </svg>
                  </div>

                  <p className="text-caption font-medium text-positive mt-3">
                    {completedReceipt.walletType === 'PURPOSE'
                      ? tr('Donation recorded on Public Ledger', 'পাবলিক লেজারে অনুদান যুক্ত হয়েছে')
                      : tr('Transfer completed', 'টাকা পাঠানো সম্পন্ন হয়েছে')}
                  </p>

                  <h2 className="hero-balance text-ink num-tabular mt-1">
                    {fmtBDT(completedReceipt.amount)}
                  </h2>

                  <p className="text-body text-ink mt-2 break-words">
                    <span className="text-ink-muted">{tr('Sent to:', 'গন্তব্য:')}</span>{' '}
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
                      <Badge
                        variant="amber"
                        icon={<ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} />}
                      >
                        {tr('Unverified recipient', 'পরিচয় যাচাই হয়নি')}
                      </Badge>
                    </div>
                  )}

                  <p className="text-caption text-ink-muted num-tabular mt-1.5">
                    {tr('Remaining available balance:', 'অবশিষ্ট ব্যালেন্স:')}{' '}
                    <strong className="font-semibold text-ink">
                      {fmtBDT(user.personalBalance)}
                    </strong>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    leftIcon={<Receipt className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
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
                        leftIcon={
                          <FileSpreadsheet className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                        }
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
                      className="press-scale min-h-[36px] px-3 text-caption font-medium text-ink-muted hover:text-ink underline"
                    >
                      {tr('Send another transfer', 'আরেকটি লেনদেন করুন')}
                    </button>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>

        {/* Desktop Right Column: Live Transfer Summary */}
        <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-20 min-w-0">
          <TransferSummaryCard
            tr={tr}
            fmtBDT={fmtBDT}
            selectedRecipient={selectedRecipient}
            destinationLabel={destinationLabel}
            amount={amount}
            isPurpose={isPurposeDestination}
            userBalance={user.personalBalance}
            step={step}
          />
        </aside>
      </div>
    </div>
  );
}
