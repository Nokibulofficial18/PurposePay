import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  HeartHandshake,
  Share2,
  FileCheck2,
  Users,
  Calendar,
  FileSpreadsheet,
  PlusCircle,
  Copy,
  Eye,
  ArrowRight,
  UserCheck,
  ChevronDown,
  Wrench,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import { UserAvatar, StylizedQRCode } from '../assets/BrandAssets';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import WithdrawalRequestModal from '../components/campaigns/WithdrawalRequestModal';

function getBudgetStatusVariant(status = '') {
  const lower = status.toLowerCase();
  if (lower.startsWith('paid')) return 'emerald';
  if (lower.includes('partially') || lower.includes('progress')) return 'sky';
  if (lower.includes('scheduled') || lower.includes('ordered')) return 'purpose';
  return 'neutral';
}

function ExpandableSection({ title, meta, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-card bg-surface-card shadow-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="press-scale w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-surface-sunken/60"
      >
        <div className="min-w-0">
          <h3 className="text-card-title sm:text-title text-ink leading-snug">{title}</h3>
          {meta && <p className="text-caption text-ink-muted num-tabular mt-0.5">{meta}</p>}
        </div>
        <span className="w-9 h-9 rounded-full bg-surface-sunken flex items-center justify-center shrink-0 text-ink">
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-state ease-out ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      <div className="collapse-grid" data-open={open}>
        <div className="collapse-inner">
          <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-line">{children}</div>
        </div>
      </div>
    </div>
  );
}

/*
 * Campaigns organized around donor clarity:
 * 1. Lead with Cause, Organizer, Amount raised, Target, and Donate action.
 * 2. Animate progress bar once on open while keeping actual numbers readable from frame 0.
 * 3. Put "How the money was spent" directly below (budget, supporting documents, guardian approvals, public ledger).
 * 4. Keep organizer withdrawal simulation tucked into Organizer / Demo controls at the bottom.
 */
export default function PurposeCampaigns() {
  const navigate = useNavigate();
  const {
    isBn,
    tr,
    bnNum,
    fmtBDT,
    user,
    recipients,
    campaigns,
    selectedCampaign,
    setSelectedCampaignId,
    sendMoney,
    setSendPreFill,
    addToast,
    setActiveReceiptModal,
  } = usePurposePay();

  const [donateModalOpen, setDonateModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [withdrawalModalOpen, setWithdrawalModalOpen] = useState(false);
  const [inspectDoc, setInspectDoc] = useState(null);
  const [organizerToolsOpen, setOrganizerToolsOpen] = useState(false);
  const [barReady, setBarReady] = useState(false);

  const panelsRef = useRef(null);
  const switchAnimRef = useRef(null);

  const handleSelectCampaignTab = (nextId) => {
    if (nextId === selectedCampaign.id) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !panelsRef.current || typeof panelsRef.current.animate !== 'function') {
      setSelectedCampaignId(nextId);
      return;
    }

    switchAnimRef.current?.cancel();
    const outAnim = panelsRef.current.animate(
      [
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        { opacity: 0, transform: 'translate3d(0, -5px, 0)' },
      ],
      { duration: 145, easing: 'cubic-bezier(0.32, 0, 0.67, 0)', fill: 'forwards' }
    );
    switchAnimRef.current = outAnim;
    outAnim.finished
      .catch(() => {})
      .then(() => {
        if (switchAnimRef.current !== outAnim) return;
        setSelectedCampaignId(nextId);
        requestAnimationFrame(() => {
          outAnim.cancel();
          if (!panelsRef.current) return;
          const inAnim = panelsRef.current.animate(
            [
              { opacity: 0, transform: 'translate3d(0, 8px, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            { duration: 270, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
          switchAnimRef.current = inAnim;
        });
      });
  };

  const [quickAmount, setQuickAmount] = useState('2000');
  const [quickNote, setQuickNote] = useState('Supporting urgent campaign goal');
  const [quickAnon, setQuickAnon] = useState(false);
  const [quickError, setQuickError] = useState('');

  useEffect(() => {
    setQuickNote(
      isBn ? 'জরুরি চিকিৎসা তহবিলে সহায়তা' : 'Supporting urgent campaign goal'
    );
  }, [isBn]);

  // Animate campaign progress bar once when campaign opens (instant under reduced motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setBarReady(true);
      return undefined;
    }
    setBarReady(false);
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => setBarReady(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [selectedCampaign.id]);

  const organizerRecipient =
    recipients.find((r) => r.activeCampaignId === selectedCampaign.id) || recipients[0];

  const handleQuickDonateSubmit = (e) => {
    e.preventDefault();
    setQuickError('');
    const num = Number(quickAmount);
    if (!num || num < 100) {
      setQuickError(
        tr('Minimum campaign donation is ৳100.', 'ক্যাম্পেইনে সর্বনিম্ন অনুদান ৳১০০।')
      );
      return;
    }
    const res = sendMoney({
      recipient: organizerRecipient,
      walletType: 'PURPOSE',
      campaignId: selectedCampaign.id,
      amount: num,
      note: quickNote,
      isAnonymous: quickAnon,
    });
    if (res?.error) {
      setQuickError(res.error);
      return;
    }
    setDonateModalOpen(false);
    if (res?.receipt) {
      setActiveReceiptModal(res.receipt);
    }
  };

  const handleRouteToFullWizard = () => {
    setDonateModalOpen(false);
    setSendPreFill({
      recipientId: organizerRecipient.id,
      walletType: 'PURPOSE',
      campaignId: selectedCampaign.id,
      suggestedAmount: quickAmount || '2000',
    });
    navigate('/send');
  };

  const shareUrl = `https://purposepay-demo.app/campaigns/${selectedCampaign.id}`;
  const guardianList = isBn
    ? selectedCampaign.guardiansBn || selectedCampaign.guardians
    : selectedCampaign.guardians;

  return (
    <div className="space-y-6 w-full">
      {/* Page Heading & Stationary Campaign Switcher — aligned to the exact same left/right edges as content */}
      <div data-stage="heading" className="space-y-3">
        <div>
          <h1 className="page-heading text-ink">
            {tr('Campaigns', 'পারপাস ক্যাম্পেইনসমূহ')}
          </h1>
          <p className="text-caption sm:text-body text-ink-muted mt-1">
            {tr(
              'Verified causes held in segregated vaults with documented spending.',
              'পৃথক ভল্টে সংরক্ষিত যাচাইকৃত উদ্যোগ এবং প্রমাণসহ ব্যয়ের হিসাব।'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {campaigns.map((camp) => {
            const active = camp.id === selectedCampaign.id;
            return (
              <button
                key={camp.id}
                type="button"
                onClick={() => handleSelectCampaignTab(camp.id)}
                aria-pressed={active}
                className={`press-scale min-h-[42px] px-4 py-2 rounded-full text-left shrink-0 border transition-colors duration-fast ${
                  active
                    ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                    : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                }`}
              >
                <span className="text-caption font-semibold whitespace-nowrap">
                  {tr(camp.title, camp.titleBn)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Two top-aligned columns (40% / 60% with 24px gap) on wide screens; both panels update together on tab switch */}
      <div
        ref={panelsRef}
        className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6 items-start"
      >
        {/* Left 40%: Campaign Summary, Organizer, Fundraising Progress, Donate & Share */}
        <div data-stage="primary" className="min-w-0">
          <Card padding="p-5 sm:p-6" className="shadow-raised space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="purpose">
                {tr(selectedCampaign.category, selectedCampaign.categoryBn)}
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-caption font-medium text-positive">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                {tr('Segregated Purpose Vault', 'পৃথককৃত পারপাস ভল্ট')}
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="page-heading text-ink">
                {tr(selectedCampaign.title, selectedCampaign.titleBn)}
              </h2>

              {/* Verified Organizer */}
              <div className="p-3.5 rounded-row bg-surface-canvas flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar
                    name={selectedCampaign.organizer.name}
                    color={selectedCampaign.organizer.avatarColor}
                    size="md"
                    verified={selectedCampaign.organizer.verified}
                  />
                  <div className="min-w-0">
                    <p className="text-card-title text-ink leading-snug">
                      {tr('Organized by ', 'সংগঠক: ')}
                      {tr(selectedCampaign.organizer.name, selectedCampaign.organizer.nameBn)}
                    </p>
                    <p className="text-caption text-ink-muted num-tabular">
                      {tr(selectedCampaign.organizer.role, selectedCampaign.organizer.roleBn)} ·{' '}
                      {selectedCampaign.organizer.maskedPhone}
                    </p>
                  </div>
                </div>
                <Badge variant="emerald">
                  {tr(
                    `KYC Verified · Trust ${selectedCampaign.organizer.trustScore}/100`,
                    `কেওয়াইসি যাচাইকৃত · আস্থা ${bnNum(selectedCampaign.organizer.trustScore)}/১০০`
                  )}
                </Badge>
              </div>
            </div>

            {/* Amount Raised & Target (numbers immediately readable from frame 0; bar animates once) */}
            <div className="p-4 sm:p-5 rounded-row bg-surface-canvas space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 num-tabular min-w-0">
                  <span className="hero-balance text-positive">
                    {fmtBDT(selectedCampaign.totalCollected)}
                  </span>
                  <span className="text-body text-ink-muted">
                    {tr(
                      `raised of ${fmtBDT(selectedCampaign.goalAmount)} target`,
                      `সংগৃহীত (লক্ষ্য ${fmtBDT(selectedCampaign.goalAmount)})`
                    )}
                  </span>
                </div>
                <span className="text-body font-semibold text-brand-ink num-tabular shrink-0">
                  {bnNum(selectedCampaign.progressPercent)}%
                </span>
              </div>

              <div className="w-full h-3 rounded-full bg-surface-card overflow-hidden">
                <div
                  className="motion-spatial h-full rounded-full bg-brand-progress transition-[width] duration-panel ease-out"
                  style={{ width: barReady ? `${selectedCampaign.progressPercent}%` : '0%' }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-ink-muted num-tabular">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                  {tr(
                    `${selectedCampaign.donorsCount} donors`,
                    `${bnNum(selectedCampaign.donorsCount)} জন দাতা`
                  )}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-positive shrink-0" aria-hidden="true" />
                  {tr(
                    `${selectedCampaign.daysRemaining} days left`,
                    `${bnNum(selectedCampaign.daysRemaining)} দিন বাকি`
                  )}
                </span>
              </div>
            </div>

            {/* Donor Actions Only */}
            <div className="flex flex-wrap items-stretch gap-2.5">
              <Button
                variant="primary"
                size="lg"
                className="flex-[999_1_252px] !px-4"
                leftIcon={<HeartHandshake className="w-5 h-5" aria-hidden="true" />}
                onClick={() => setDonateModalOpen(true)}
              >
                {tr('Donate to this campaign', 'এই ক্যাম্পেইনে অনুদান দিন')}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="flex-[1_1_auto] !px-4"
                leftIcon={<Share2 className="w-4 h-4" aria-hidden="true" />}
                onClick={() => setShareModalOpen(true)}
              >
                {tr('Share', 'শেয়ার করুন')}
              </Button>
            </div>
          </Card>
        </div>

        {/* Right 60%: Spending Summary, Ledger Link, Itemized Budget, Proof Documents & Details */}
        <div data-stage="secondary" className="min-w-0 space-y-4">
          <section
            aria-label={tr('How the money was spent', 'অর্থ কীভাবে ব্যয় হয়েছে')}
            className="space-y-4"
          >
            {/* Top-aligned Spending Summary & Public Ledger Link Card */}
            <Card padding="p-5 sm:p-6" className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 basis-[240px]">
                  <h2 className="text-title text-ink">
                    {tr('How the money was spent', 'সংগৃহীত অর্থ কীভাবে ব্যয় হয়েছে')}
                  </h2>
                  <p className="text-caption text-ink-muted mt-0.5">
                    {tr(
                      'Inspect itemized disbursements, hospital documents, guardian co-signatures, and the live ledger.',
                      'খাতওয়ারি ব্যয়, হাসপাতালের প্রমাণপত্র, অভিভাবক অনুমোদন এবং লাইভ পাবলিক লেজার দেখুন।'
                    )}
                  </p>
                </div>
                <Link
                  to="/ledger"
                  className="press-scale shrink-0 inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full bg-surface-canvas border border-line-strong hover:bg-surface-sunken text-caption font-semibold text-brand-ink"
                >
                  <FileSpreadsheet className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{tr('Open Public Ledger', 'পাবলিক লেজার খুলুন')}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>

              {/* 3-Column Distinct Spending Totals: Total raised | Total spent | Remaining funds */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div className="p-3 sm:p-4 rounded-row bg-surface-canvas space-y-0.5 sm:space-y-1 min-w-0">
                  <span className="text-micro sm:text-caption text-ink-muted block leading-tight">
                    {tr('Total raised', 'মোট সংগৃহীত')}
                  </span>
                  <span className="text-[15px] sm:text-title text-ink font-bold num-tabular block truncate">
                    {fmtBDT(selectedCampaign.totalCollected)}
                  </span>
                </div>
                <div className="p-3 sm:p-4 rounded-row bg-brand-soft/65 space-y-0.5 sm:space-y-1 min-w-0">
                  <span className="text-micro sm:text-caption text-brand-ink font-medium block leading-tight">
                    {tr('Total spent', 'মোট ব্যয়কৃত')}
                  </span>
                  <span className="text-[15px] sm:text-title text-brand-ink font-bold num-tabular block truncate">
                    {fmtBDT(selectedCampaign.totalOutflow)}
                  </span>
                </div>
                <div className="p-3 sm:p-4 rounded-row bg-positive-soft/75 space-y-0.5 sm:space-y-1 min-w-0">
                  <span className="text-micro sm:text-caption text-positive font-medium block leading-tight">
                    {tr('Remaining funds', 'অবশিষ্ট তহবিল')}
                  </span>
                  <span className="text-[15px] sm:text-title text-positive font-bold num-tabular block truncate">
                    {fmtBDT(selectedCampaign.heldBalance)}
                  </span>
                </div>
              </div>
            </Card>

            {/* Expandable 1: Budget & Disbursements (open by default) */}
            <ExpandableSection
              defaultOpen
              title={tr('Budget & itemized disbursements', 'বাজেট ও খাতওয়ারি ব্যয়ের তালিকা')}
              meta={tr(
                `${selectedCampaign.budgetBreakdown.length} budget items · Target ${fmtBDT(
                  selectedCampaign.goalAmount
                )}`,
                `${bnNum(selectedCampaign.budgetBreakdown.length)}টি খাত · লক্ষ্য ${fmtBDT(
                  selectedCampaign.goalAmount
                )}`
              )}
            >
              <div className="space-y-2.5 pt-2">
                {selectedCampaign.budgetBreakdown.map((row, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-row bg-surface-canvas flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-card-title text-ink leading-snug">
                        {tr(row.item, row.itemBn)}
                      </p>
                      <Badge variant={getBudgetStatusVariant(row.status)}>
                        {tr(row.status, row.statusBn)}
                      </Badge>
                    </div>
                    <span className="text-amount text-ink num-tabular shrink-0 sm:text-right">
                      {fmtBDT(row.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </ExpandableSection>

            {/* Expandable 2: Supporting Proof Documents */}
            <ExpandableSection
              defaultOpen
              title={tr('Supporting documents & receipts', 'সহায়ক প্রমাণপত্র ও রসিদসমূহ')}
              meta={tr(
                `${selectedCampaign.supportingDocs.length} verified documents uploaded`,
                `${bnNum(selectedCampaign.supportingDocs.length)}টি যাচাইকৃত নথি যুক্ত`
              )}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {selectedCampaign.supportingDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3.5 rounded-row bg-surface-canvas flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-9 h-9 rounded-full bg-brand-soft text-brand-ink flex items-center justify-center shrink-0 mt-0.5">
                        <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-card-title text-ink leading-snug">
                          {tr(doc.title, doc.titleBn)}
                        </p>
                        <p className="text-caption text-ink-muted mt-0.5">
                          {tr(doc.issuer, doc.issuerBn)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
                      <span className="text-micro font-mono text-ink-muted num-tabular truncate">
                        {doc.docCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => setInspectDoc(doc)}
                        className="press-scale inline-flex items-center gap-1 min-h-[38px] px-3 rounded-full bg-surface-card text-caption font-semibold text-brand-ink shadow-card"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{tr('View proof', 'প্রমাণ দেখুন')}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </ExpandableSection>

            {/* Expandable 3: Guardian Approvals */}
            {guardianList && (
              <ExpandableSection
                title={tr('Guardian approvals (2-of-3 multisig)', 'অভিভাবক অনুমোদন প্যানেল (২/৩ মাল্টি-সিগ)')}
                meta={tr(
                  'Independent verifiers must co-sign before funds leave the vault',
                  'ভল্ট থেকে অর্থ উত্তোলনের আগে স্বাধীন যাচাইকারীদের যৌথ অনুমোদন বাধ্যতামূলক'
                )}
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                  {guardianList.map((g, idx) => (
                    <div key={idx} className="p-3.5 rounded-row bg-surface-canvas space-y-1.5">
                      <span
                        className={`inline-flex items-center gap-1 text-micro font-medium px-2.5 py-0.5 rounded-full ${
                          idx < 2
                            ? 'bg-positive-soft text-positive'
                            : 'bg-surface-card text-settled border border-line-strong'
                        }`}
                      >
                        <UserCheck className="w-3 h-3" aria-hidden="true" />
                        {idx < 2
                          ? tr('Co-signer active', 'সক্রিয় অনুমোদনকারী')
                          : tr('Standby verifier', 'বিকল্প যাচাইকারী')}
                      </span>
                      <p className="text-caption font-semibold text-ink">{g}</p>
                    </div>
                  ))}
                </div>
              </ExpandableSection>
            )}

            {/* Expandable 4: Story & Timeline Updates */}
            <ExpandableSection
              title={tr('Case background & updates', 'উদ্যোগের বিস্তারিত ও আপডেট')}
              meta={tr(
                `${selectedCampaign.updates.length} verified updates`,
                `${bnNum(selectedCampaign.updates.length)}টি যাচাইকৃত আপডেট`
              )}
            >
              <div className="space-y-4 pt-2">
                <p className="text-body text-ink-muted leading-relaxed">
                  {tr(selectedCampaign.story, selectedCampaign.storyBn)}
                </p>

                <div className="space-y-3 pt-2 border-t border-line">
                  {selectedCampaign.updates.map((upd, idx) => (
                    <div key={idx} className="relative pl-4 border-l-2 border-line-strong space-y-0.5">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-brand"
                      />
                      <p className="text-micro sm:text-caption text-brand-ink font-semibold num-tabular">
                        {tr(upd.date, upd.dateBn)}
                      </p>
                      <p className="text-card-title text-ink">{tr(upd.title, upd.titleBn)}</p>
                      <p className="text-caption text-ink-muted">{tr(upd.body, upd.bodyBn)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </ExpandableSection>
          </section>

          {/* 3. Organizer / Demo Controls (separated away from donor actions) */}
          <div className="rounded-card border border-dashed border-line-strong bg-surface-canvas p-4">
            <button
              type="button"
              onClick={() => setOrganizerToolsOpen((v) => !v)}
              aria-expanded={organizerToolsOpen}
              className="press-scale w-full flex items-center justify-between gap-3 text-left"
            >
              <span className="inline-flex items-center gap-2 text-caption font-semibold text-ink-muted">
                <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
                {tr(
                  'Organizer & demo controls (simulate disbursement)',
                  'সংগঠক ও ডেমো নিয়ন্ত্রণ (অর্থ উত্তোলন সিমুলেট)'
                )}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-ink-muted transition-transform duration-fast ${
                  organizerToolsOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <div className="collapse-grid" data-open={organizerToolsOpen}>
              <div className="collapse-inner">
                <div className="pt-3 mt-3 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-caption text-ink-muted">
                    {tr(
                      'Test how an organizer logs a reason-documented, guardian-approved withdrawal onto the Public Ledger.',
                      'পরীক্ষা করে দেখুন কীভাবে সংগঠক কারণ ও অভিভাবক অনুমোদনসহ একটি অর্থ উত্তোলন পাবলিক লেজারে যুক্ত করেন।'
                    )}
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="shrink-0"
                    leftIcon={<PlusCircle className="w-4 h-4" aria-hidden="true" />}
                    onClick={() => setWithdrawalModalOpen(true)}
                  >
                    {tr('Simulate withdrawal', 'উত্তোলন সিমুলেট করুন')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Donate Modal */}
      <Modal
        isOpen={donateModalOpen}
        onClose={() => setDonateModalOpen(false)}
        title={tr(
          `Donate to ${selectedCampaign.title}`,
          `${selectedCampaign.titleBn || selectedCampaign.title}-এ অনুদান দিন`
        )}
        subtitle={tr(
          'Routed directly into the segregated campaign vault & recorded on the Public Ledger',
          'সরাসরি পৃথক ক্যাম্পেইন ভল্টে জমা হবে এবং পাবলিক লেজারে প্রকাশিত হবে'
        )}
      >
        <form onSubmit={handleQuickDonateSubmit} className="space-y-4">
          <div className="p-3.5 rounded-row bg-surface-card flex justify-between gap-3 text-caption">
            <span className="text-ink-muted">
              {tr('Your available balance', 'আপনার ব্যবহারযোগ্য ব্যালেন্স')}
            </span>
            <span className="text-body font-semibold text-ink num-tabular">
              {fmtBDT(user.personalBalance)}
            </span>
          </div>

          <div>
            <label
              htmlFor="quick-donate-amt"
              className="block text-caption font-semibold text-ink mb-1.5"
            >
              {tr('Donation amount', 'অনুদানের পরিমাণ')}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-title font-semibold text-ink-muted">
                ৳
              </span>
              <input
                id="quick-donate-amt"
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                enterKeyHint="done"
                min="100"
                step="100"
                value={quickAmount}
                onChange={(e) => {
                  setQuickAmount(e.target.value);
                  setQuickError('');
                }}
                className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-title font-semibold text-ink num-tabular"
              />
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {[500, 1000, 2000, 5000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setQuickAmount(String(v))}
                  aria-pressed={Number(quickAmount) === v}
                  className={`press-scale min-h-[40px] px-3.5 rounded-full text-caption font-medium border num-tabular ${
                    Number(quickAmount) === v
                      ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                      : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                  }`}
                >
                  {fmtBDT(v)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="quick-donate-note"
              className="block text-caption font-medium text-ink mb-1.5"
            >
              {tr('Message (optional)', 'বার্তা (ঐচ্ছিক)')}
            </label>
            <input
              id="quick-donate-note"
              type="text"
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              className="w-full min-h-[46px] px-4 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink"
            />
          </div>

          <label className="flex items-center gap-2.5 min-h-[42px] text-caption text-ink-muted cursor-pointer">
            <input
              type="checkbox"
              checked={quickAnon}
              onChange={(e) => setQuickAnon(e.target.checked)}
              className="w-5 h-5 shrink-0 accent-ink"
            />
            <span>
              {tr('Donate anonymously on Public Ledger', 'পাবলিক লেজারে নাম গোপন রেখে অনুদান দিন')}
            </span>
          </label>

          {quickError && (
            <p className="px-3.5 py-2.5 rounded-pill bg-negative-soft text-caption text-negative font-medium">
              {quickError}
            </p>
          )}

          <div className="space-y-2 pt-1">
            <Button type="submit" variant="primary" size="lg" fullWidth>
              {tr(`Donate ${fmtBDT(quickAmount)}`, `${fmtBDT(quickAmount)} অনুদান দিন`)}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              onClick={handleRouteToFullWizard}
            >
              {tr('Review with PIN in Send Money →', 'পিনসহ পাঠানোর ফ্লোতে যান →')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Share Campaign Modal */}
      <Modal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title={tr('Share campaign', 'ক্যাম্পেইন শেয়ার করুন')}
        subtitle={tr(
          'Donors can inspect hospital proof and the live ledger before contributing',
          'দাতারা অনুদানের আগেই হাসপাতালের প্রমাণপত্র ও লাইভ লেজার দেখতে পারবেন'
        )}
      >
        <div className="space-y-4 text-center">
          <div className="flex justify-center">
            <StylizedQRCode code={selectedCampaign.id.toUpperCase()} accent="#FE754D" size={148} />
          </div>
          <div className="p-3 rounded-row bg-surface-card flex items-center justify-between gap-2 text-caption">
            <span className="font-mono text-ink-muted truncate">{shareUrl}</span>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Copy className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => {
                if (navigator?.clipboard?.writeText) {
                  navigator.clipboard.writeText(shareUrl).catch(() => {});
                }
                addToast({
                  title: 'Campaign Link Copied',
                  titleBn: 'ক্যাম্পেইনের লিংক কপি হয়েছে',
                  message: 'Verified PurposePay campaign URL copied to clipboard.',
                  messageBn: 'যাচাইকৃত পারপাস-পে ক্যাম্পেইনের লিংক ক্লিপবোর্ডে কপি হয়েছে।',
                  variant: 'success',
                });
              }}
            >
              {tr('Copy', 'কপি')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Supporting Document Preview Modal */}
      <Modal
        isOpen={Boolean(inspectDoc)}
        onClose={() => setInspectDoc(null)}
        title={inspectDoc ? tr(inspectDoc.title, inspectDoc.titleBn) : ''}
        subtitle={tr(
          'Supporting proof document (simulated demo)',
          'সহায়ক প্রমাণপত্র (সিমুলেটেড ডেমো)'
        )}
      >
        {inspectDoc && (
          <div className="space-y-4">
            <div className="p-4 rounded-row bg-surface-card space-y-2.5 text-caption">
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">
                  {tr('Issuing institution', 'প্রদানকারী প্রতিষ্ঠান')}
                </span>
                <span className="font-semibold text-ink text-right">
                  {tr(inspectDoc.issuer, inspectDoc.issuerBn)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Reference', 'রেফারেন্স কোড')}</span>
                <span className="font-mono font-semibold text-ink text-right break-all">
                  {inspectDoc.docCode}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Date verified', 'যাচাইয়ের তারিখ')}</span>
                <span className="text-ink text-right">{tr(inspectDoc.date, inspectDoc.dateBn)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Verified amount', 'যাচাইকৃত অঙ্ক')}</span>
                <span className="font-semibold text-positive text-right num-tabular">
                  {tr(inspectDoc.amountText, inspectDoc.amountTextBn)}
                </span>
              </div>
              <div className="h-px bg-line" />
              <p className="text-ink-muted leading-relaxed">
                {tr(inspectDoc.summary, inspectDoc.summaryBn)}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <WithdrawalRequestModal
        campaign={selectedCampaign}
        isOpen={withdrawalModalOpen}
        onClose={() => setWithdrawalModalOpen(false)}
      />
    </div>
  );
}
