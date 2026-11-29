import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
  Check,
  Eye,
  ArrowRight,
  UserCheck,
  ChevronDown,
  Wrench,
  AlertCircle,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import { UserAvatar, StylizedQRCode } from '../assets/BrandAssets';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import WithdrawalRequestModal from '../components/campaigns/WithdrawalRequestModal';
import PendingWithdrawalsPanel from '../components/campaigns/PendingWithdrawalsPanel';
import AssistanceSummaryCard from '../components/campaigns/AssistanceSummaryCard';
import AssistanceWalkthroughPanel from '../components/campaigns/AssistanceWalkthroughPanel';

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
  const { campaignId: routeCampaignId } = useParams();
  const [searchParams] = useSearchParams();
  const {
    language,
    isBn,
    tr,
    bnNum,
    fmtBDT,
    user,
    recipients,
    campaigns,
    selectedCampaign,
    setSelectedCampaignId,
    ledgerEntries,
    pendingWithdrawals,
    assistanceBatch,
    sendMoney,
    setSendPreFill,
    addToast,
    setActiveReceiptModal,
  } = usePurposePay();

  // Resolve URL-addressed campaign directly on frame 0 so fresh-tab share links work immediately
  const routeMatchedCampaign = routeCampaignId
    ? campaigns.find((c) => c.id === routeCampaignId) || null
    : null;
  const isUnknownCampaignRoute = Boolean(routeCampaignId && !routeMatchedCampaign);
  const activeCampaign = routeMatchedCampaign || selectedCampaign;

  const [donateModalOpen, setDonateModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareCopyState, setShareCopyState] = useState('idle'); // 'idle' | 'copied' | 'manual'
  const [withdrawalModalOpen, setWithdrawalModalOpen] = useState(false);
  const [inspectDoc, setInspectDoc] = useState(null);
  const [organizerToolsOpen, setOrganizerToolsOpen] = useState(
    () => searchParams.get('assistance') === '1'
  );
  const [barReady, setBarReady] = useState(false);

  const panelsRef = useRef(null);
  const switchAnimRef = useRef(null);
  const shareInputRef = useRef(null);
  const assistanceSectionRef = useRef(null);

  const isSylhetAssistanceCampaign = activeCampaign?.id === assistanceBatch.campaignId;

  useEffect(() => {
    if (searchParams.get('assistance') === '1' && isSylhetAssistanceCampaign) {
      setOrganizerToolsOpen(true);
      requestAnimationFrame(() => {
        assistanceSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }, [searchParams, isSylhetAssistanceCampaign]);

  useEffect(() => {
    if (routeMatchedCampaign && routeMatchedCampaign.id !== selectedCampaign.id) {
      setSelectedCampaignId(routeMatchedCampaign.id);
    }
  }, [routeMatchedCampaign, selectedCampaign.id, setSelectedCampaignId]);

  useEffect(() => {
    if (shareModalOpen) {
      setShareCopyState('idle');
    }
  }, [shareModalOpen, activeCampaign?.id]);

  const activePendingCount = pendingWithdrawals.filter(
    (req) => req.campaignId === activeCampaign?.id
  ).length;

  useEffect(() => {
    if (activePendingCount > 0) {
      setOrganizerToolsOpen(true);
    }
  }, [activePendingCount]);

  const handleSelectCampaignTab = (nextId) => {
    if (nextId === activeCampaign.id) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const commitSwitch = () => {
      setSelectedCampaignId(nextId);
      navigate(`/campaigns/${nextId}`, { replace: true });
    };

    if (prefersReduced || !panelsRef.current || typeof panelsRef.current.animate !== 'function') {
      commitSwitch();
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
        commitSwitch();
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

  const activeCampaignId = activeCampaign?.id || null;

  // Animate campaign progress bar once when campaign opens (instant under reduced motion)
  useEffect(() => {
    if (!activeCampaignId) return undefined;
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
  }, [activeCampaignId]);

  if (isUnknownCampaignRoute) {
    return (
      <div className="space-y-6 w-full">
        <div data-stage="heading">
          <h1 className="page-heading text-ink">
            {tr('Campaign not found', 'ক্যাম্পেইন পাওয়া যায়নি')}
          </h1>
          <p className="text-caption sm:text-body text-ink-muted mt-1">
            {tr(
              `No demo campaign matches ID “${routeCampaignId}”.`,
              `“${routeCampaignId}” আইডির কোনো ডেমো ক্যাম্পেইন পাওয়া যায়নি।`
            )}
          </p>
        </div>
        <EmptyState
          icon={<AlertCircle className="w-6 h-6" aria-hidden="true" />}
          title={tr('Campaign not found', 'ক্যাম্পেইন পাওয়া যায়নি')}
          description={tr(
            'Check the shared campaign link or return to the active PurposePay campaigns.',
            'শেয়ার করা ক্যাম্পেইন লিংকটি যাচাই করুন অথবা সক্রিয় পারপাস-পে ক্যাম্পেইন তালিকায় ফিরে যান।'
          )}
          actionLabel={tr('View all campaigns', 'সব ক্যাম্পেইন দেখুন')}
          onAction={() => navigate('/campaigns')}
        />
      </div>
    );
  }

  const organizerRecipient =
    recipients.find((r) => r.activeCampaignId === activeCampaign.id) || recipients[0];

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
      campaignId: activeCampaign.id,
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
      campaignId: activeCampaign.id,
      suggestedAmount: quickAmount || '2000',
    });
    navigate('/send');
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const shareUrl = `${origin}/campaigns/${activeCampaign.id}`;

  const handleCopyShareUrl = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setShareCopyState('copied');
        addToast({
          title: 'Link copied',
          titleBn: 'লিংক কপি হয়েছে',
          message: 'Campaign share link copied to clipboard.',
          messageBn: 'ক্যাম্পেইনের শেয়ার লিংক ক্লিপবোর্ডে কপি হয়েছে।',
          variant: 'success',
        });
        return;
      } catch {
        // Fall through to selectable manual copy state without claiming success
      }
    }
    setShareCopyState('manual');
    requestAnimationFrame(() => {
      shareInputRef.current?.focus();
      shareInputRef.current?.select();
    });
  };

  const guardianList = isBn
    ? activeCampaign.guardiansBn || activeCampaign.guardians
    : activeCampaign.guardians;

  const campaignExpenses = ledgerEntries.filter(
    (entry) => entry.campaignId === activeCampaign.id && entry.type === 'WITHDRAWAL'
  );

  return (
    <div className="space-y-6 w-full">
      {/* Page Heading & Stationary Campaign Selector — aligned to shared workspace edges */}
      <div data-stage="heading" className="space-y-3">
        <div>
          <h1 className="page-heading text-ink">
            {tr('Campaigns', 'পারপাস ক্যাম্পেইনসমূহ')}
          </h1>
          <p className="text-caption text-ink-muted mt-1">
            {tr(
              'Verified causes held in segregated vaults with documented spending',
              'পৃথক ভল্টে সংরক্ষিত যাচাইকৃত উদ্যোগ এবং প্রমাণসহ ব্যয়ের হিসাব'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {campaigns.map((camp) => {
            const active = camp.id === activeCampaign.id;
            return (
              <button
                key={camp.id}
                type="button"
                onClick={() => handleSelectCampaignTab(camp.id)}
                aria-pressed={active}
                className={`press-scale min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-btn text-left shrink-0 border transition-colors duration-fast ${
                  active
                    ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                    : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                }`}
              >
                <span className="text-caption font-medium whitespace-nowrap">
                  {tr(camp.title, camp.titleBn)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 7:5 Desktop Split (left cause/organizer/progress/Donate, right spent/remaining/expenses/docs/ledger) */}
      <div
        ref={panelsRef}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left 7 Columns: Selected Cause, Organizer, Raised vs. Goal, Donor Count, Donate & Share */}
        <div data-stage="primary" className="lg:col-span-7 min-w-0 space-y-4">
          <Card padding="p-5 sm:p-6" className="shadow-raised space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="purpose">
                {tr(activeCampaign.category, activeCampaign.categoryBn)}
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-caption font-medium text-positive">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                {tr('Segregated Purpose Vault', 'পৃথককৃত পারপাস ভল্ট')}
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="page-heading text-ink">
                {tr(activeCampaign.title, activeCampaign.titleBn)}
              </h2>

              {/* Verified Organizer */}
              <div className="p-3.5 rounded-row bg-surface-canvas flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar
                    name={activeCampaign.organizer.name}
                    color={activeCampaign.organizer.avatarColor}
                    size="md"
                    verified={activeCampaign.organizer.verified}
                  />
                  <div className="min-w-0">
                    <p className="text-card-title text-ink leading-snug">
                      {tr('Organized by ', 'সংগঠক: ')}
                      {tr(activeCampaign.organizer.name, activeCampaign.organizer.nameBn)}
                    </p>
                    <p className="text-caption text-ink-muted num-tabular">
                      {tr(activeCampaign.organizer.role, activeCampaign.organizer.roleBn)} ·{' '}
                      {activeCampaign.organizer.maskedPhone}
                    </p>
                  </div>
                </div>
                <Badge variant="emerald">
                  {tr(
                    `KYC Verified · Trust ${activeCampaign.organizer.trustScore}/100`,
                    `কেওয়াইসি যাচাইকৃত · আস্থা ${bnNum(activeCampaign.organizer.trustScore)}/১০০`
                  )}
                </Badge>
              </div>
            </div>

            {/* Amount Raised & Target (numbers immediately readable from frame 0; bar animates once) */}
            <div className="p-4 sm:p-5 rounded-row bg-surface-canvas space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 num-tabular min-w-0">
                  <span className="hero-balance text-positive">
                    {fmtBDT(activeCampaign.totalCollected)}
                  </span>
                  <span className="text-body text-ink-muted">
                    {tr(
                      `raised of ${fmtBDT(activeCampaign.goalAmount)} target`,
                      `সংগৃহীত (লক্ষ্য ${fmtBDT(activeCampaign.goalAmount)})`
                    )}
                  </span>
                </div>
                <span className="text-body font-semibold text-brand-ink num-tabular shrink-0">
                  {bnNum(activeCampaign.progressPercent)}%
                </span>
              </div>

              <div className="w-full h-3 rounded-full bg-surface-card overflow-hidden">
                <div
                  className="motion-spatial h-full rounded-full bg-brand-progress transition-[width] duration-panel ease-out"
                  style={{ width: barReady ? `${activeCampaign.progressPercent}%` : '0%' }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-ink-muted num-tabular">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                  {tr(
                    `${activeCampaign.donorsCount} donors`,
                    `${bnNum(activeCampaign.donorsCount)} জন দাতা`
                  )}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-positive shrink-0" aria-hidden="true" />
                  {tr(
                    `${activeCampaign.daysRemaining} days left`,
                    `${bnNum(activeCampaign.daysRemaining)} দিন বাকি`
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

        {/* Right 5 Columns: Spent, Remaining, Itemized Expenses, Supporting Documents, Ledger Link & Organizer Tools */}
        <div data-stage="secondary" className="lg:col-span-5 min-w-0 space-y-4">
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
                  to={`/ledger/${activeCampaign.id}`}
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
                    {fmtBDT(activeCampaign.totalCollected)}
                  </span>
                </div>
                <div className="p-3 sm:p-4 rounded-row bg-brand-soft/65 space-y-0.5 sm:space-y-1 min-w-0">
                  <span className="text-micro sm:text-caption text-brand-ink font-medium block leading-tight">
                    {tr('Total spent', 'মোট ব্যয়কৃত')}
                  </span>
                  <span className="text-[15px] sm:text-title text-brand-ink font-bold num-tabular block truncate">
                    {fmtBDT(activeCampaign.totalOutflow)}
                  </span>
                </div>
                <div className="p-3 sm:p-4 rounded-row bg-positive-soft/75 space-y-0.5 sm:space-y-1 min-w-0">
                  <span className="text-micro sm:text-caption text-positive font-medium block leading-tight">
                    {tr('Remaining funds', 'অবশিষ্ট তহবিল')}
                  </span>
                  <span className="text-[15px] sm:text-title text-positive font-bold num-tabular block truncate">
                    {fmtBDT(activeCampaign.heldBalance)}
                  </span>
                </div>
              </div>
            </Card>

            {/* Donor-Facing Compact "Assistance distribution / সহায়তা বিতরণ" Card (Sylhet Flood Relief) */}
            {isSylhetAssistanceCampaign && (
              <AssistanceSummaryCard
                campaign={activeCampaign}
                onOpenWalkthrough={() => {
                  setOrganizerToolsOpen(true);
                  requestAnimationFrame(() => {
                    assistanceSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  });
                }}
              />
            )}

            {/* Expandable 1: Itemized Expenses & Planned Budget (explicitly notes when itemized history is unavailable) */}
            <ExpandableSection
              defaultOpen
              title={tr('Itemized expenses & budget', 'খাতওয়ারি ব্যয় ও বাজেট')}
              meta={
                campaignExpenses.length > 0
                  ? tr(
                      `${campaignExpenses.length} recorded expenses · ${activeCampaign.budgetBreakdown.length} budget items`,
                      `${bnNum(campaignExpenses.length)}টি তালিকাভুক্ত ব্যয় · ${bnNum(
                        activeCampaign.budgetBreakdown.length
                      )}টি বাজেট খাত`
                    )
                  : tr(
                      `No itemized history for prior balance · ${activeCampaign.budgetBreakdown.length} planned items`,
                      `পূর্ববর্তী ব্যয়ের তালিকাভুক্ত ইতিহাস নেই · ${bnNum(
                        activeCampaign.budgetBreakdown.length
                      )}টি পরিকল্পিত খাত`
                    )
              }
            >
              <div className="space-y-3 pt-2">
                {campaignExpenses.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-micro font-medium text-ink-muted">
                      {tr('Recorded expenses on ledger', 'লেজারে তালিকাভুক্ত ব্যয়')}
                    </p>
                    {campaignExpenses.map((exp) => (
                      <div
                        key={exp.id}
                        className="p-3 rounded-row bg-surface-canvas border border-line flex items-start justify-between gap-3 text-caption"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-ink leading-snug break-words">
                            {tr(exp.reason, exp.reasonBn)}
                          </p>
                          <p className="text-micro text-ink-muted num-tabular mt-0.5">
                            {tr(exp.timestamp, exp.timestampBn)} · {exp.proofCode}
                          </p>
                        </div>
                        <span className="font-semibold text-negative num-tabular shrink-0">
                          −{fmtBDT(exp.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    data-testid="campaign-missing-itemized-history"
                    className="p-3 rounded-row bg-surface-canvas border border-line text-caption text-ink-muted"
                  >
                    {tr(
                      `Itemized transaction history is unavailable for the opening spent total (${fmtBDT(
                        activeCampaign.openingOutflow
                      )}). New approved expenses recorded in this session appear here and on this campaign’s Public Ledger.`,
                      `প্রারম্ভিক ব্যয়ের (${fmtBDT(
                        activeCampaign.openingOutflow
                      )}) তালিকাভুক্ত ইতিহাস উপলব্ধ নয়। এই সেশনে অনুমোদিত নতুন ব্যয় এখানে এবং এই ক্যাম্পেইনের পাবলিক লেজারে যুক্ত হবে।`
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-micro font-medium text-ink-muted">
                    {tr('Planned campaign budget', 'পরিকল্পিত ক্যাম্পেইন বাজেট')}
                  </p>
                  {activeCampaign.budgetBreakdown.map((row, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-row bg-surface-canvas border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="text-caption font-medium text-ink leading-snug">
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
              </div>
            </ExpandableSection>

            {/* Expandable 2: Supporting Proof Documents */}
            <ExpandableSection
              defaultOpen
              title={tr('Supporting documents & receipts', 'সহায়ক প্রমাণপত্র ও রসিদসমূহ')}
              meta={tr(
                `${activeCampaign.supportingDocs.length} verified documents uploaded`,
                `${bnNum(activeCampaign.supportingDocs.length)}টি যাচাইকৃত নথি যুক্ত`
              )}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {activeCampaign.supportingDocs.map((doc) => (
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
                `${activeCampaign.updates.length} verified updates`,
                `${bnNum(activeCampaign.updates.length)}টি যাচাইকৃত আপডেট`
              )}
            >
              <div className="space-y-4 pt-2">
                <p className="text-body text-ink-muted leading-relaxed">
                  {tr(activeCampaign.story, activeCampaign.storyBn)}
                </p>

                <div className="space-y-3 pt-2 border-t border-line">
                  {activeCampaign.updates.map((upd, idx) => (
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

          {/* 3. Organizer / Demo Controls (with multi-step guardian simulation kept separate from completed spending) */}
          <div className="rounded-card border border-dashed border-line-strong bg-surface-canvas p-4">
            <button
              type="button"
              onClick={() => setOrganizerToolsOpen((v) => !v)}
              aria-expanded={organizerToolsOpen}
              className="press-scale w-full flex items-center justify-between gap-3 text-left"
            >
              <span className="inline-flex items-center gap-2 text-caption font-semibold text-ink-muted flex-wrap">
                <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {tr(
                    'Organizer & demo controls (withdrawal & guardian simulation)',
                    'সংগঠক ও ডেমো নিয়ন্ত্রণ (উত্তোলন ও অভিভাবক সিমুলেশন)'
                  )}
                </span>
                {activePendingCount > 0 && (
                  <Badge variant="purpose">
                    {tr(
                      `${activePendingCount} pending`,
                      `${bnNum(activePendingCount)}টি অপেক্ষমাণ`
                    )}
                  </Badge>
                )}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-ink-muted transition-transform duration-fast shrink-0 ${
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
                      'Submit a pending organizer request (0/3), then simulate 2 distinct guardian approvals before it posts to the Public Ledger.',
                      'একটি অপেক্ষমাণ অনুরোধ (০/৩) জমা দিন, তারপর পাবলিক লেজারে যুক্ত হওয়ার আগে ২ জন ভিন্ন অভিভাবকের অনুমোদন সিমুলেট করুন।'
                    )}
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="shrink-0"
                    leftIcon={<PlusCircle className="w-4 h-4" aria-hidden="true" />}
                    onClick={() => setWithdrawalModalOpen(true)}
                  >
                    {tr('Request withdrawal', 'উত্তোলন অনুরোধ করুন')}
                  </Button>
                </div>

                <PendingWithdrawalsPanel campaign={activeCampaign} />

                {isSylhetAssistanceCampaign && (
                  <div ref={assistanceSectionRef} id="assistance-walkthrough-section" className="mt-4">
                    <AssistanceWalkthroughPanel campaign={activeCampaign} />
                  </div>
                )}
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
          `Donate to ${activeCampaign.title}`,
          `${activeCampaign.titleBn || activeCampaign.title}-এ অনুদান দিন`
        )}
        subtitle={tr(
          'Routed directly into the segregated campaign vault & recorded on this campaign’s Public Ledger',
          'সরাসরি পৃথক ক্যাম্পেইন ভল্টে জমা হবে এবং এই ক্যাম্পেইনের পাবলিক লেজারে প্রকাশিত হবে'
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
          'Open this link in any browser tab to view this exact campaign and its Public Ledger',
          'যেকোনো ব্রাউজার ট্যাবে এই লিংকটি খুললে সরাসরি এই ক্যাম্পেইন ও পাবলিক লেজার দেখা যাবে'
        )}
      >
        <div className="space-y-4 text-center">
          <div className="flex justify-center">
            <StylizedQRCode
              code={activeCampaign.id.toUpperCase()}
              accent="#FE754D"
              size={140}
              lang={language}
              showCaption
            />
          </div>

          <div className="space-y-2 text-left">
            <label
              htmlFor="campaign-share-url"
              className="block text-micro font-medium text-ink-muted"
            >
              {tr('Direct campaign link', 'ক্যাম্পেইনের সরাসরি লিংক')}
            </label>
            <div className="p-2 rounded-row bg-surface-card border border-line-strong flex items-center gap-2 text-caption">
              <input
                ref={shareInputRef}
                id="campaign-share-url"
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 min-w-0 bg-transparent px-2 py-1 font-mono text-caption text-ink focus:outline-none select-all"
              />
              <Button
                variant={shareCopyState === 'copied' ? 'emerald' : 'primary'}
                size="sm"
                className="shrink-0"
                leftIcon={
                  shareCopyState === 'copied' ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )
                }
                onClick={handleCopyShareUrl}
              >
                {shareCopyState === 'copied'
                  ? tr('Link copied', 'লিংক কপি হয়েছে')
                  : tr('Copy link', 'লিংক কপি')}
              </Button>
            </div>

            {shareCopyState === 'manual' && (
              <p role="status" className="text-micro text-caution font-medium px-1">
                {tr(
                  'Clipboard permission unavailable — the link above is selected so you can copy it manually.',
                  'ক্লিপবোর্ড অনুমতি পাওয়া যায়নি — ওপরের লিংকটি সিলেক্ট করা আছে, হাতে কপি করুন।'
                )}
              </p>
            )}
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
        campaign={activeCampaign}
        isOpen={withdrawalModalOpen}
        onClose={() => setWithdrawalModalOpen(false)}
        onSubmitted={() => setOrganizerToolsOpen(true)}
      />
    </div>
  );
}
