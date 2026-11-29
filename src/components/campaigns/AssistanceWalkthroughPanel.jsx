import React, { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  HandCoins,
  UserCheck,
  Users,
  Store,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  AlertCircle,
  RotateCcw,
  KeyRound,
  Receipt,
  FileSpreadsheet,
  ArrowRight,
  XCircle,
  Circle,
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import LiquidityBadge from '../agents/LiquidityBadge';
import { usePurposePay } from '../../context/PurposePayContext';
import { useCountdown } from '../../hooks/useCountdown';

const ROLE_OPTIONS = [
  { id: 'ORGANIZER', label: 'Organizer', labelBn: 'সংগঠক', icon: Users },
  { id: 'RECIPIENT', label: 'Recipient', labelBn: 'প্রাপক', icon: UserCheck },
  { id: 'AGENT', label: 'Agent', labelBn: 'এজেন্ট', icon: Store },
];

function getAllocationStatusMeta(status, tr) {
  switch (status) {
    case 'NOT_COMMITTED':
      return { variant: 'neutral', label: tr('Draft batch', 'খসড়া ব্যাচ'), icon: Clock };
    case 'AWAITING_GUARDIAN_RELEASE':
      return {
        variant: 'amber',
        label: tr('Awaiting guardian co-sign', 'অভিভাবকের অনুমোদনের অপেক্ষায়'),
        icon: ShieldCheck,
      };
    case 'READY_FOR_PICKUP':
      return { variant: 'purpose', label: tr('Ready for pickup', 'সংগ্রহের জন্য প্রস্তুত'), icon: MapPin };
    case 'REQUESTED_AT_AGENT':
      return {
        variant: 'amber',
        label: tr('Requested at shop', 'দোকানে অনুরোধ পাঠানো হয়েছে'),
        icon: Store,
      };
    case 'RESERVED':
      return {
        variant: 'sky',
        label: tr('Shop confirmed cash', 'দোকান ক্যাশ নিশ্চিত করেছে'),
        icon: CheckCircle2,
      };
    case 'AWAITING_RECIPIENT_CONFIRMATION':
      return {
        variant: 'amber',
        label: tr('Agent recorded handover', 'এজেন্ট হস্তান্তর রেকর্ড করেছেন'),
        icon: Clock,
      };
    case 'NEEDS_REVIEW':
      return { variant: 'rose', label: tr('Needs review', 'পর্যালোচনা প্রয়োজন'), icon: AlertCircle };
    case 'COLLECTED':
      return {
        variant: 'emerald',
        label: tr('Household confirmed receipt', 'পরিবার প্রাপ্তি নিশ্চিত করেছে'),
        icon: CheckCircle2,
      };
    default:
      return { variant: 'neutral', label: status, icon: Circle };
  }
}

/*
 * Unslopped "সহায়তার টাকা তুলুন / Collect Assistance" Walkthrough Console:
 * - Built around one household's allocation (AST-SYL-01): leads with grant amount, current status, and next action.
 * - Asymmetric 2-column layout on desktop: Main active pickup step (7 cols) + Narrower allocation history timeline (5 cols).
 * - Visibly distinguishes "Shop confirmed cash", "Agent recorded handover", "Household confirmed receipt", and "Needs review".
 * - Keeps pickup codes and household details strictly inside private participant views.
 */
export default function AssistanceWalkthroughPanel({ campaign, compact = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    language,
    isBn,
    tr,
    bnNum,
    fmtBDT,
    campaigns,
    assistanceBatch,
    assistanceSummary,
    assistanceDemoRole,
    setAssistanceDemoRole,
    commitAssistanceBatch,
    approveAssistanceBatchGuardian,
    agentConfirmAssistanceHold,
    agentDeclineAssistanceRequest,
    cancelAssistanceHold,
    expireAssistanceHold,
    agentRecordAssistanceHandover,
    recipientConfirmAssistanceReceived,
    recipientReportAssistanceNotReceived,
    organizerResolveAssistanceReview,
    resetAssistanceDemo,
    setActiveReceiptModal,
  } = usePurposePay();

  const [handoverCodeInput, setHandoverCodeInput] = useState('');
  const [agentError, setAgentError] = useState('');
  const [organizerError, setOrganizerError] = useState('');
  const confirmLockRef = useRef(false);

  const sylhetCampaign =
    campaign?.id === assistanceBatch.campaignId
      ? campaign
      : campaigns.find((c) => c.id === assistanceBatch.campaignId);

  const featured = assistanceSummary.featuredAllocation;
  const activeHold = featured?.status === 'RESERVED' ? featured.reservation : null;

  const { formatted: holdTimer, isExpired: holdExpiredNow } = useCountdown(
    activeHold?.expiresAt || null,
    900,
    language
  );

  if (!sylhetCampaign || !featured) return null;

  const guardians = isBn
    ? sylhetCampaign.guardiansBn || sylhetCampaign.guardians || []
    : sylhetCampaign.guardians || [];

  const isOnAgentsPage = location.pathname.startsWith('/agents');
  const statusMeta = getAllocationStatusMeta(featured.status, tr);
  const StatusIcon = statusMeta.icon;

  const nextRecommendedRole = (() => {
    if (assistanceBatch.status !== 'ACTIVE_FOR_PICKUP') return 'ORGANIZER';
    if (featured.status === 'REQUESTED_AT_AGENT' || featured.status === 'RESERVED') return 'AGENT';
    if (featured.status === 'AWAITING_RECIPIENT_CONFIRMATION') return 'RECIPIENT';
    if (featured.status === 'NEEDS_REVIEW' || featured.status === 'COLLECTED') return 'ORGANIZER';
    return 'RECIPIENT';
  })();

  const nextActionHint = (() => {
    if (assistanceBatch.status === 'DRAFT') {
      return tr('Next: Organizer commits batch', 'পরবর্তী: সংগঠক ব্যাচ অনুমোদন করবেন');
    }
    if (assistanceBatch.status === 'PENDING_GUARDIAN_APPROVAL') {
      return tr('Next: 2 guardian co-signs', 'পরবর্তী: ২ জন অভিভাবকের অনুমোদন');
    }
    if (featured.status === 'READY_FOR_PICKUP') {
      return tr('Next: Recipient finds pickup agent', 'পরবর্তী: প্রাপক এজেন্ট খুঁজবেন');
    }
    if (featured.status === 'REQUESTED_AT_AGENT') {
      return tr('Next: Agent confirms 15-min hold', 'পরবর্তী: এজেন্ট ১৫ মি. হোল্ড নিশ্চিত করবেন');
    }
    if (featured.status === 'RESERVED') {
      return tr('Next: Agent enters code & records handover', 'পরবর্তী: এজেন্ট কোড দিয়ে হস্তান্তর রেকর্ড করবেন');
    }
    if (featured.status === 'AWAITING_RECIPIENT_CONFIRMATION') {
      return tr('Next: Recipient confirms cash received', 'পরবর্তী: প্রাপক টাকা পাওয়া নিশ্চিত করবেন');
    }
    if (featured.status === 'NEEDS_REVIEW') {
      return tr('Next: Organizer resolves review', 'পরবর্তী: সংগঠক পর্যালোচনা সমাধান করবেন');
    }
    return tr('Completed · Reconciled once on ledger', 'সম্পন্ন · লেজারে একবার নিষ্পত্তিকৃত');
  })();

  // Allocation History Milestones (each step animates only once its demo event occurs)
  const batchApprovedDone = assistanceBatch.status === 'ACTIVE_FOR_PICKUP';
  const shopConfirmedDone = [
    'RESERVED',
    'AWAITING_RECIPIENT_CONFIRMATION',
    'NEEDS_REVIEW',
    'COLLECTED',
  ].includes(featured.status);
  const handoverRecordedDone = [
    'AWAITING_RECIPIENT_CONFIRMATION',
    'NEEDS_REVIEW',
    'COLLECTED',
  ].includes(featured.status);
  const receiptConfirmedDone = featured.status === 'COLLECTED';
  const isDisputed = featured.status === 'NEEDS_REVIEW';

  const historyMilestones = [
    {
      id: 'batch',
      label: tr('Batch approved for pickup', 'পিকআপের জন্য ব্যাচ অনুমোদিত'),
      detail: batchApprovedDone
        ? tr('3 households earmarked · ৳0 spent', '৩টি পরিবার বরাদ্দ · ৳০ ব্যয়')
        : tr('Waiting for organizer + 2 guardians', 'সংগঠক + ২ অভিভাবকের অপেক্ষায়'),
      done: batchApprovedDone,
      tone: batchApprovedDone ? 'done' : 'idle',
    },
    {
      id: 'shop-confirmed',
      label: tr('Shop confirmed cash', 'দোকান ক্যাশ নিশ্চিত করেছে'),
      detail: shopConfirmedDone
        ? tr('15-min hold locked by demo agent', 'ডেমো এজেন্ট ১৫ মিনিটের হোল্ড লক করেছেন')
        : featured.lastDeclinedAgent
        ? tr('Previous shop declined — pick another', 'পূর্বের দোকান অপারগ — অন্য দোকান বেছে নিন')
        : tr('Starts only after Agent confirms', 'এজেন্ট নিশ্চিত করলে শুরু হবে'),
      done: shopConfirmedDone,
      tone: shopConfirmedDone ? 'done' : featured.lastDeclinedAgent ? 'warn' : 'idle',
    },
    {
      id: 'handover-recorded',
      label: tr('Agent recorded handover', 'এজেন্ট হস্তান্তর রেকর্ড করেছেন'),
      detail: handoverRecordedDone
        ? tr(
            `Recorded ${featured.handoverRecordedAt || 'just now'} · Awaiting recipient`,
            `${featured.handoverRecordedAtBn || 'এইমাত্র'} রেকর্ডকৃত · প্রাপকের অপেক্ষায়`
          )
        : tr('Requires active 6-digit pickup code', 'সক্রিয় ৬ সংখ্যার কোড প্রয়োজন'),
      done: handoverRecordedDone,
      tone: handoverRecordedDone ? 'done' : 'idle',
    },
    {
      id: 'receipt-confirmed',
      label: isDisputed
        ? tr('Needs review (disputed)', 'পর্যালোচনা প্রয়োজন (অমীমাংসিত)')
        : tr('Household confirmed receipt', 'পরিবার প্রাপ্তি নিশ্চিত করেছে'),
      detail: isDisputed
        ? tr('Second pickup blocked until resolved', 'সমাধান না হওয়া পর্যন্ত দ্বিতীয় পিকআপ বন্ধ')
        : receiptConfirmedDone
        ? tr('৳3,000 posted once · Personal wallet ৳0', '৳৩,০০০ একবার যুক্ত · ব্যক্তিগত ওয়ালেট ৳০')
        : tr('Posts ৳3,000 expense once confirmed', 'নিশ্চিত হলে একবার ৳৩,০০০ ব্যয় যুক্ত হবে'),
      done: receiptConfirmedDone,
      tone: isDisputed ? 'error' : receiptConfirmedDone ? 'done' : 'idle',
    },
  ];

  const handleCommitBatch = () => {
    setOrganizerError('');
    const res = commitAssistanceBatch(sylhetCampaign.id);
    if (res?.error) setOrganizerError(res.error);
  };

  const handleFindPickupAgent = () => {
    const targetUrl = `/agents?assistance=${encodeURIComponent(featured.reference)}&amount=${
      featured.amount
    }`;
    if (isOnAgentsPage) {
      const grid = document.getElementById('agent-results-grid');
      grid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate(targetUrl);
    }
  };

  const handleAgentConfirm = () => {
    setAgentError('');
    const res = agentConfirmAssistanceHold({ allocationId: featured.id });
    if (res?.error) {
      setAgentError(res.error);
    } else {
      setHandoverCodeInput('');
    }
  };

  const handleAgentHandoverSubmit = (e) => {
    e.preventDefault();
    setAgentError('');
    if (!activeHold) return;
    const res = agentRecordAssistanceHandover({
      allocationId: featured.id,
      agentId: activeHold.agent.id,
      enteredCode: handoverCodeInput,
    });
    if (res?.error) {
      setAgentError(res.error);
    } else {
      setHandoverCodeInput('');
    }
  };

  const handleRecipientConfirm = () => {
    if (confirmLockRef.current) return;
    confirmLockRef.current = true;
    recipientConfirmAssistanceReceived({ allocationId: featured.id });
    setTimeout(() => {
      confirmLockRef.current = false;
    }, 150);
  };

  const approvedSummaryText = isBn
    ? `${bnNum(assistanceSummary.approvedCount)}টি পরিবারের জন্য অনুমোদিত: ${fmtBDT(
        assistanceSummary.approvedTotal
      )}`
    : `Approved for ${assistanceSummary.approvedCount} households: ${fmtBDT(
        assistanceSummary.approvedTotal
      )}`;
  const collectedSummaryText = isBn
    ? `${bnNum(assistanceSummary.collectedCount)}টি পরিবার সংগ্রহ করেছে: ${fmtBDT(
        assistanceSummary.collectedTotal
      )}`
    : `Collected by ${assistanceSummary.collectedCount} ${
        assistanceSummary.collectedCount === 1 ? 'household' : 'households'
      }: ${fmtBDT(assistanceSummary.collectedTotal)}`;
  const awaitingSummaryText = isBn
    ? `${bnNum(assistanceSummary.awaitingCount)}টি পরিবারের সংগ্রহের অপেক্ষায়: ${fmtBDT(
        assistanceSummary.awaitingTotal
      )}`
    : `Awaiting collection by ${assistanceSummary.awaitingCount} ${
        assistanceSummary.awaitingCount === 1 ? 'household' : 'households'
      }: ${fmtBDT(assistanceSummary.awaitingTotal)}`;

  return (
    <div
      data-testid="assistance-walkthrough-panel"
      className={`rounded-card bg-surface-card border border-line-strong shadow-card space-y-4 ${
        compact ? 'p-4' : 'p-4 sm:p-5'
      }`}
    >
      {/* 1. Household Allocation Header: Grant Amount + Current Status + Next Action + Reset */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-line">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-card-title text-ink">
              <HandCoins className="w-4 h-4 text-brand-ink shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>{tr('Collect assistance', 'সহায়তার টাকা তুলুন')}</span>
            </span>
            <span className="text-micro font-mono text-ink-muted num-tabular">
              {featured.reference}
            </span>
            <span className="text-card-title font-semibold text-ink num-tabular">
              {fmtBDT(featured.amount)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={statusMeta.variant}
              icon={<StatusIcon className="w-3.5 h-3.5" strokeWidth={1.5} />}
            >
              {statusMeta.label}
            </Badge>
            <span className="text-micro text-ink-muted">{nextActionHint}</span>
          </div>
        </div>

        <button
          type="button"
          data-testid="reset-assistance-demo"
          onClick={() => {
            setHandoverCodeInput('');
            setAgentError('');
            setOrganizerError('');
            resetAssistanceDemo();
          }}
          className="press-scale inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-btn bg-surface-sunken hover:bg-surface-canvas border border-line text-micro font-medium text-ink-muted hover:text-ink shrink-0"
          title={tr(
            'Resets only this assistance scenario without clearing unrelated personal transfers',
            'অন্যান্য ব্যক্তিগত লেনদেন অক্ষুণ্ণ রেখে শুধু এই সহায়তা ডেমো রিসেট করে'
          )}
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{tr('Restart demo', 'ডেমো রিসেট')}</span>
        </button>
      </div>

      {/* Role Switcher */}
      <div
        role="tablist"
        aria-label={tr('Select demo role', 'ডেমো ভূমিকা নির্বাচন করুন')}
        className="grid grid-cols-3 gap-1 p-1 rounded-btn bg-surface-canvas border border-line"
      >
        {ROLE_OPTIONS.map(({ id, label, labelBn, icon: Icon }) => {
          const active = assistanceDemoRole === id;
          const hasNextAction = nextRecommendedRole === id && !active;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`role-tab-${id}`}
              onClick={() => {
                setAssistanceDemoRole(id);
                setAgentError('');
                setOrganizerError('');
              }}
              className={`press-scale relative flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-2.5 rounded-[6px] text-micro sm:text-caption font-medium transition-colors ${
                active
                  ? 'bg-surface-ink text-ink-inverse'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-card'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span className="truncate">{tr(label, labelBn)}</span>
              {hasNextAction && (
                <span
                  aria-label={tr('Next step here', 'পরবর্তী ধাপ এখানে')}
                  className="w-1.5 h-1.5 rounded-full bg-brand shrink-0"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 2. Asymmetric 2-Column Layout: Active Step (7 cols) + Allocation History Timeline (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Column: Active Role-Scoped Step */}
        <div className="lg:col-span-7 min-w-0">
          {/* ROLE 1: ORGANIZER VIEW */}
          {assistanceDemoRole === 'ORGANIZER' && (
            <div
              key="role-organizer"
              data-testid="organizer-role-view"
              className="space-y-4 animate-page-enter"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-caption num-tabular">
                <div className="p-3 rounded-row bg-surface-canvas border border-line">
                  <p className="text-micro text-ink-muted">
                    {tr('Funds on hand', 'হাতে থাকা তহবিল')}
                  </p>
                  <p className="text-card-title font-semibold text-ink mt-0.5">
                    {fmtBDT(sylhetCampaign.heldBalance)}
                  </p>
                </div>
                <div className="p-3 rounded-row bg-brand-soft/60 border border-brand/15">
                  <p className="text-micro text-brand-ink">
                    {tr('Committed', 'বরাদ্দকৃত')}
                  </p>
                  <p className="text-card-title font-semibold text-brand-ink mt-0.5">
                    {fmtBDT(sylhetCampaign.outstandingCommitments)}
                  </p>
                </div>
                <div className="p-3 rounded-row bg-positive-soft/70 border border-positive/15">
                  <p className="text-micro text-positive">
                    {tr('Available', 'নতুন বরাদ্দে উপলব্ধ')}
                  </p>
                  <p className="text-card-title font-semibold text-positive mt-0.5">
                    {fmtBDT(sylhetCampaign.availableForNewAllocations)}
                  </p>
                </div>
              </div>

              {assistanceSummary.isCommitted && (
                <div
                  data-testid="organizer-distribution-summary"
                  className="p-3.5 rounded-row bg-surface-canvas border border-line space-y-1 text-caption num-tabular"
                >
                  <p className="font-medium text-ink">{approvedSummaryText}</p>
                  <p className="font-medium text-positive">{collectedSummaryText}</p>
                  <p className="font-medium text-brand-ink">{awaitingSummaryText}</p>
                </div>
              )}

              {assistanceBatch.status === 'DRAFT' && (
                <div className="p-4 rounded-row bg-surface-canvas border border-line space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Badge variant="amber">
                        {tr('Organizer action', 'সংগঠকের পদক্ষেপ')}
                      </Badge>
                      <h3 className="text-card-title text-ink mt-1.5">
                        {tr(assistanceBatch.title, assistanceBatch.titleBn)}
                      </h3>
                      <p className="text-micro text-ink-muted mt-0.5">
                        {tr(
                          '3 households × ৳3,000 = ৳9,000 earmarked. Records zero completed spending.',
                          '৩টি পরিবার × ৳৩,০০০ = ৳৯,০০০ বরাদ্দ। এখনো কোনো সম্পন্ন ব্যয় যুক্ত হবে না।'
                        )}
                      </p>
                    </div>
                    <span className="text-title font-semibold text-ink num-tabular shrink-0">
                      {fmtBDT(assistanceBatch.totalAmount)}
                    </span>
                  </div>

                  <div className="divide-y divide-line rounded-row bg-surface-card border border-line px-3">
                    {assistanceBatch.allocations.map((alloc) => (
                      <div
                        key={alloc.id}
                        className="py-2 flex items-center justify-between gap-2 text-caption"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-ink truncate">
                            {tr(alloc.householdName, alloc.householdNameBn)}
                          </p>
                          <p className="text-micro text-ink-muted font-mono num-tabular">
                            {alloc.reference}
                          </p>
                        </div>
                        <span className="font-semibold text-ink num-tabular shrink-0">
                          {fmtBDT(alloc.amount)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {organizerError && (
                    <div
                      role="alert"
                      className="p-3 rounded-row bg-negative-soft text-negative text-caption flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>{organizerError}</span>
                    </div>
                  )}

                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    data-testid="commit-assistance-batch"
                    onClick={handleCommitBatch}
                  >
                    {tr(
                      'Approve & commit ৳9,000 batch (Organizer action)',
                      '৳৯,০০০ ব্যাচ অনুমোদন ও বরাদ্দ করুন (সংগঠকের পদক্ষেপ)'
                    )}
                  </Button>
                </div>
              )}

              {assistanceBatch.status === 'PENDING_GUARDIAN_APPROVAL' && (
                <div className="p-4 rounded-row bg-caution-soft/50 border border-caution/20 space-y-3 animate-page-enter">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-caption font-medium text-ink">
                      <ShieldCheck className="w-4 h-4 text-brand-ink shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      <span>
                        {tr(
                          'Guardian co-sign required (2 distinct demo approvals)',
                          'অভিভাবকের অনুমোদন প্রয়োজন (২ জন ভিন্ন ডেমো অনুমোদন)'
                        )}
                      </span>
                    </span>
                    <Badge variant="purpose">
                      {tr(
                        `${assistanceBatch.guardianApprovals.length}/${guardians.length} co-signed`,
                        `${bnNum(assistanceBatch.guardianApprovals.length)}/${bnNum(
                          guardians.length
                        )} অনুমোদিত`
                      )}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {guardians.map((gName, idx) => {
                      const done = assistanceBatch.guardianApprovals.includes(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={done}
                          data-testid={`assistance-guardian-${idx}`}
                          onClick={() => approveAssistanceBatchGuardian({ guardianIndex: idx })}
                          className={`press-scale inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 rounded-btn text-micro font-medium border transition-colors ${
                            done
                              ? 'bg-positive-soft text-positive border-positive/25 cursor-default'
                              : 'bg-surface-card text-ink border-line-strong hover:bg-surface-ink hover:text-ink-inverse'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                          ) : (
                            <UserCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                          )}
                          <span>
                            {done
                              ? tr(`Co-signed · ${gName}`, `অনুমোদিত · ${gName}`)
                              : tr(`Co-sign: ${gName}`, `অনুমোদন: ${gName}`)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {assistanceBatch.status === 'ACTIVE_FOR_PICKUP' && (
                <div className="space-y-2 animate-page-enter">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-micro font-medium text-ink-muted">
                      {tr(
                        'Private household statuses (Organizer view only)',
                        'পরিবারভিত্তিক অবস্থা (শুধু সংগঠকের ভিউ)'
                      )}
                    </p>
                    {featured.status === 'READY_FOR_PICKUP' && (
                      <button
                        type="button"
                        onClick={() => setAssistanceDemoRole('RECIPIENT')}
                        className="press-scale inline-flex items-center gap-1 text-micro font-medium text-brand-ink hover:underline"
                      >
                        <span>{tr('Continue as Recipient', 'প্রাপক হিসেবে এগিয়ে যান')}</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {assistanceBatch.allocations.map((alloc) => {
                    const meta = getAllocationStatusMeta(alloc.status, tr);
                    const AllocIcon = meta.icon;
                    return (
                      <div
                        key={alloc.id}
                        data-testid={`organizer-alloc-${alloc.reference}`}
                        className="p-3 rounded-row bg-surface-canvas border border-line flex flex-wrap items-center justify-between gap-2 text-caption"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-ink">
                              {tr(alloc.householdName, alloc.householdNameBn)}
                            </span>
                            <Badge
                              variant={meta.variant}
                              icon={<AllocIcon className="w-3 h-3" strokeWidth={1.5} />}
                            >
                              {meta.label}
                            </Badge>
                          </div>
                          <p className="text-micro text-ink-muted font-mono num-tabular mt-0.5">
                            {alloc.reference} · {fmtBDT(alloc.amount)}
                            {alloc.ledgerTxnId ? ` · ${alloc.ledgerTxnId}` : ''}
                          </p>
                        </div>

                        {alloc.status === 'NEEDS_REVIEW' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            data-testid="organizer-resolve-review"
                            onClick={() =>
                              organizerResolveAssistanceReview({ allocationId: alloc.id })
                            }
                          >
                            {tr('Resolve & reopen pickup', 'সমাধান করে পুনরায় চালু করুন')}
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ROLE 2: RECIPIENT VIEW (Private Participant View) */}
          {assistanceDemoRole === 'RECIPIENT' && (
            <div
              key="role-recipient"
              data-testid="recipient-role-view"
              className="space-y-3 animate-page-enter"
            >
              <div className="p-3 rounded-row bg-positive-soft border border-positive/15 flex items-start gap-2 text-caption text-positive font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {tr(
                    'Campaign grant payout: your personal wallet is never charged when collecting this assistance.',
                    'ক্যাম্পেইন সহায়তা অনুদান: এই টাকা তোলার সময় আপনার ব্যক্তিগত ওয়ালেট থেকে কখনো টাকা কাটা হবে না।'
                  )}
                </span>
              </div>

              <div className="p-4 rounded-row bg-surface-canvas border border-line space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-micro text-ink-muted">
                      {tr(sylhetCampaign.title, sylhetCampaign.titleBn)}
                    </p>
                    <h3 className="text-card-title text-ink mt-0.5">
                      {tr(featured.householdName, featured.householdNameBn)}
                    </h3>
                    <p className="text-micro font-mono text-ink-muted num-tabular mt-0.5">
                      {featured.reference} · {tr('Private participant view', 'ব্যক্তিগত প্রাপক ভিউ')}
                    </p>
                  </div>
                  <p className="text-title-lg font-semibold text-ink num-tabular shrink-0">
                    {fmtBDT(featured.amount)}
                  </p>
                </div>

                {(featured.status === 'NOT_COMMITTED' ||
                  featured.status === 'AWAITING_GUARDIAN_RELEASE') && (
                  <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2 text-caption text-ink-muted">
                    <span>
                      {featured.status === 'NOT_COMMITTED'
                        ? tr(
                            'Waiting for organizer to approve & commit this assistance batch.',
                            'প্রথমে সংগঠকের অনুমোদন ও বরাদ্দের অপেক্ষায় আছে।'
                          )
                        : tr(
                            'Batch earmarked (৳9,000). Waiting for 2 guardian co-signs to open pickup.',
                            'ব্যাচ বরাদ্দ হয়েছে (৳৯,০০০)। পিকআপ চালুর জন্য ২ অভিভাবকের অনুমোদন প্রয়োজন।'
                          )}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setAssistanceDemoRole('ORGANIZER')}
                    >
                      {tr('Open Organizer view', 'সংগঠক ভিউ')}
                    </Button>
                  </div>
                )}

                {featured.status === 'READY_FOR_PICKUP' && (
                  <div className="pt-3 border-t border-line space-y-2.5">
                    {featured.lastDeclinedAgent && (
                      <div
                        role="status"
                        className="p-3 rounded-row bg-caution-soft border border-caution/20 text-caption text-caution font-medium"
                      >
                        {tr(
                          `${featured.lastDeclinedAgent.shopName} could not confirm ${fmtBDT(
                            featured.amount
                          )}. Choose another nearby agent below.`,
                          `${
                            featured.lastDeclinedAgent.shopNameBn ||
                            featured.lastDeclinedAgent.shopName
                          } এখন ${fmtBDT(
                            featured.amount
                          )} নিশ্চিত করতে পারেননি। কাছের অন্য এজেন্ট বেছে নিন।`
                        )}
                      </div>
                    )}
                    <Button
                      variant="primary"
                      size="lg"
                      fullWidth
                      data-testid="find-pickup-agent"
                      leftIcon={<MapPin className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                      onClick={handleFindPickupAgent}
                    >
                      {tr('Find pickup agent', 'টাকা তোলার এজেন্ট খুঁজুন')}
                    </Button>
                  </div>
                )}

                {featured.status === 'REQUESTED_AT_AGENT' && featured.pendingAgentRequest && (
                  <div className="pt-3 border-t border-line space-y-2.5 animate-page-enter">
                    <div className="p-3 rounded-row bg-caution-soft border border-caution/20 text-caution text-caption flex items-start gap-2">
                      <Clock className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>
                        {tr(
                          `Waiting for ${featured.pendingAgentRequest.agent.shopName} to confirm ${fmtBDT(
                            featured.amount
                          )} in Agent view. Hold starts only after agent confirmation.`,
                          `${
                            featured.pendingAgentRequest.agent.shopNameBn ||
                            featured.pendingAgentRequest.agent.shopName
                          }-এর এজেন্ট ভিউতে ${fmtBDT(
                            featured.amount
                          )} নিশ্চয়তার অপেক্ষায়। এজেন্ট নিশ্চিত করলেই হোল্ড শুরু হবে।`
                        )}
                      </span>
                    </div>
                    <Button
                      variant="sky"
                      size="md"
                      fullWidth
                      onClick={() => setAssistanceDemoRole('AGENT')}
                    >
                      {tr('Switch to Agent view to confirm', 'নিশ্চিত করতে এজেন্ট ভিউতে যান')}
                    </Button>
                  </div>
                )}

                {featured.status === 'RESERVED' && activeHold && (
                  <div className="pt-3 border-t border-line space-y-3 animate-page-enter">
                    <div className="p-4 rounded-row bg-surface-card border border-line text-center space-y-2">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <Badge
                          variant="emerald"
                          icon={<CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />}
                        >
                          {tr('Shop confirmed cash', 'দোকান ক্যাশ নিশ্চিত করেছে')}
                        </Badge>
                        <LiquidityBadge band={activeHold.agent.liquidityBand} showRange />
                      </div>
                      <p className="text-card-title text-ink">
                        {tr(activeHold.agent.shopName, activeHold.agent.shopNameBn)}
                      </p>
                      <p className="text-micro text-ink-muted">
                        {tr('Private 6-digit pickup code', 'ব্যক্তিগত ৬ সংখ্যার পিকআপ কোড')}
                      </p>
                      <p
                        data-testid="assistance-code-display"
                        className="text-title-lg font-mono tracking-[0.2em] font-semibold text-brand-ink num-tabular select-all"
                      >
                        #{bnNum(activeHold.code)}
                      </p>
                      <p className="text-caption font-medium text-ink num-tabular inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                        <span>
                          {tr('Hold expires in:', 'হোল্ডের মেয়াদ বাকি:')}{' '}
                          {holdExpiredNow ? tr('00:00', '০০:০০') : holdTimer}
                        </span>
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Button
                        variant="sky"
                        size="md"
                        fullWidth
                        onClick={() => setAssistanceDemoRole('AGENT')}
                      >
                        {tr('Agent view for handover', 'হস্তান্তরের জন্য এজেন্ট ভিউ')}
                      </Button>
                      <Button
                        variant="danger"
                        size="md"
                        fullWidth
                        data-testid="cancel-assistance-hold"
                        onClick={() => cancelAssistanceHold({ allocationId: featured.id })}
                      >
                        {tr('Cancel hold & release cash', 'হোল্ড বাতিল ও ক্যাশ ছাড়ুন')}
                      </Button>
                    </div>

                    <button
                      type="button"
                      data-testid="expire-assistance-hold"
                      onClick={() => expireAssistanceHold({ allocationId: featured.id })}
                      className="w-full min-h-[34px] text-micro font-medium text-ink-muted hover:text-ink underline"
                    >
                      {tr(
                        'Simulate 15-min expiry before handover (demo)',
                        'হস্তান্তরের আগে ১৫ মিনিটের মেয়াদ শেষ সিমুলেট করুন (ডেমো)'
                      )}
                    </button>
                  </div>
                )}

                {featured.status === 'AWAITING_RECIPIENT_CONFIRMATION' && (
                  <div className="pt-3 border-t border-line space-y-3 animate-page-enter">
                    <div className="p-3 rounded-row bg-caution-soft border border-caution/20 text-caution text-caption font-medium flex items-start gap-2">
                      <Clock className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>
                        {tr(
                          `Agent recorded handover of ${fmtBDT(
                            featured.amount
                          )}. Confirm only once you have the cash — a second pickup is blocked while open.`,
                          `এজেন্ট ${fmtBDT(
                            featured.amount
                          )} হস্তান্তর রেকর্ড করেছেন। হাতে নগদ টাকা পেলে নিচে নিশ্চিত করুন — এটি খোলা থাকা অবস্থায় দ্বিতীয় পিকআপ বন্ধ।`
                        )}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Button
                        variant="emerald"
                        size="lg"
                        fullWidth
                        data-testid="confirm-cash-received"
                        leftIcon={<CheckCircle2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                        onClick={handleRecipientConfirm}
                      >
                        {tr('Confirm cash received', 'টাকা পেয়েছি')}
                      </Button>
                      <Button
                        variant="danger"
                        size="lg"
                        fullWidth
                        data-testid="report-not-received"
                        leftIcon={<XCircle className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                        onClick={() =>
                          recipientReportAssistanceNotReceived({ allocationId: featured.id })
                        }
                      >
                        {tr('Did not receive money', 'টাকা পাইনি')}
                      </Button>
                    </div>
                  </div>
                )}

                {featured.status === 'NEEDS_REVIEW' && (
                  <div className="pt-3 border-t border-line space-y-2.5 animate-page-enter">
                    <div
                      role="alert"
                      className="p-3 rounded-row bg-negative-soft border border-negative/20 text-negative text-caption font-medium flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>
                        {tr(
                          'Marked “Needs review” for the organizer. No expense was posted and a second pickup is blocked while unresolved.',
                          'সংগঠকের জন্য “পর্যালোচনা প্রয়োজন” হিসেবে চিহ্নিত। কোনো ব্যয় যুক্ত হয়নি এবং সমাধান না হওয়া পর্যন্ত দ্বিতীয় পিকআপ বন্ধ।'
                        )}
                      </span>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setAssistanceDemoRole('ORGANIZER')}
                    >
                      {tr('View in Organizer controls', 'সংগঠক ভিউতে দেখুন')}
                    </Button>
                  </div>
                )}

                {featured.status === 'COLLECTED' && (
                  <div className="pt-3 border-t border-line space-y-3 animate-page-enter">
                    <div className="p-3 rounded-row bg-positive-soft border border-positive/15 text-positive text-caption font-medium flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>
                        {tr(
                          `Household confirmed receipt of ${fmtBDT(
                            featured.amount
                          )} (${featured.reference}). Personal wallet not charged.`,
                          `${featured.reference}-এর ${fmtBDT(
                            featured.amount
                          )} প্রাপ্তি নিশ্চিত হয়েছে। ব্যক্তিগত ওয়ালেট থেকে কাটা হয়নি।`
                        )}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Button
                        variant="primary"
                        size="md"
                        fullWidth
                        data-testid="view-private-assistance-receipt"
                        leftIcon={<Receipt className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                        onClick={() =>
                          featured.privateReceipt && setActiveReceiptModal(featured.privateReceipt)
                        }
                      >
                        {tr('View private receipt', 'ব্যক্তিগত রসিদ')}
                      </Button>
                      <Link to={`/ledger/${sylhetCampaign.id}`} className="w-full">
                        <Button
                          variant="secondary"
                          size="md"
                          fullWidth
                          leftIcon={
                            <FileSpreadsheet className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                          }
                        >
                          {tr('Public Ledger', 'পাবলিক লেজার')}
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ROLE 3: SIMULATED AGENT VIEW */}
          {assistanceDemoRole === 'AGENT' && (
            <div
              key="role-agent"
              data-testid="agent-role-view"
              className="space-y-3 animate-page-enter"
            >
              {featured.status === 'REQUESTED_AT_AGENT' && featured.pendingAgentRequest && (
                <div className="p-4 rounded-row bg-surface-canvas border border-line space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Badge variant="amber">
                        {tr('Incoming assistance pickup request', 'আগত সহায়তা পিকআপ অনুরোধ')}
                      </Badge>
                      <h3 className="text-card-title text-ink mt-1.5">
                        {tr(
                          featured.pendingAgentRequest.agent.shopName,
                          featured.pendingAgentRequest.agent.shopNameBn
                        )}
                      </h3>
                      <p className="text-micro text-ink-muted font-mono num-tabular mt-0.5">
                        {featured.reference} · {fmtBDT(featured.amount)}
                      </p>
                    </div>
                    <LiquidityBadge
                      band={featured.pendingAgentRequest.agent.liquidityBand}
                      showRange
                    />
                  </div>

                  {agentError && (
                    <div
                      role="alert"
                      className="p-3 rounded-row bg-negative-soft text-negative text-caption flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>{agentError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Button
                      variant="emerald"
                      size="lg"
                      fullWidth
                      data-testid="agent-confirm-hold"
                      leftIcon={<CheckCircle2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                      onClick={handleAgentConfirm}
                    >
                      {tr('Confirm ৳3,000 & hold 15 min', '৳৩,০০০ নিশ্চিত করে ১৫ মি. হোল্ড')}
                    </Button>
                    <Button
                      variant="danger"
                      size="lg"
                      fullWidth
                      data-testid="agent-decline-request"
                      onClick={() => agentDeclineAssistanceRequest({ allocationId: featured.id })}
                    >
                      {tr('Decline request', 'অনুরোধ প্রত্যাখ্যান')}
                    </Button>
                  </div>
                </div>
              )}

              {featured.status === 'RESERVED' && activeHold && (
                <form
                  onSubmit={handleAgentHandoverSubmit}
                  className="p-4 rounded-row bg-surface-canvas border border-line space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Badge
                        variant="emerald"
                        icon={<CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />}
                      >
                        {tr('15-min hold active at counter', 'কাউন্টারে ১৫ মিনিটের হোল্ড সক্রিয়')}
                      </Badge>
                      <h3 className="text-card-title text-ink mt-1.5">
                        {tr(activeHold.agent.shopName, activeHold.agent.shopNameBn)}
                      </h3>
                      <p className="text-micro text-ink-muted font-mono num-tabular mt-0.5">
                        {featured.reference} · {tr('Expires in:', 'বাকি:')}{' '}
                        {holdExpiredNow ? tr('00:00', '০০:০০') : holdTimer}
                      </p>
                    </div>
                    <span className="text-title-lg font-semibold text-ink num-tabular shrink-0">
                      {fmtBDT(activeHold.amount)}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="agent-handover-code"
                        className="text-caption font-medium text-ink inline-flex items-center gap-1.5"
                      >
                        <KeyRound className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        <span>
                          {tr(
                            'Recipient’s 6-digit reservation code',
                            'প্রাপকের ৬ সংখ্যার রিজার্ভেশন কোড'
                          )}
                        </span>
                      </label>
                      <button
                        type="button"
                        data-testid="fill-handover-code"
                        onClick={() => {
                          setHandoverCodeInput(activeHold.code);
                          setAgentError('');
                        }}
                        className="press-scale min-h-[32px] px-2.5 rounded-btn bg-brand-soft text-brand-ink text-micro font-medium num-tabular"
                      >
                        {tr(`Use #${activeHold.code}`, `#${bnNum(activeHold.code)} বসান`)}
                      </button>
                    </div>
                    <input
                      id="agent-handover-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={handoverCodeInput}
                      onChange={(e) => {
                        setHandoverCodeInput(e.target.value);
                        setAgentError('');
                      }}
                      placeholder={tr('Enter 6-digit code', '৬ সংখ্যার কোড লিখুন')}
                      className="w-full min-h-[44px] px-3.5 rounded-btn bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body font-mono tracking-widest text-ink num-tabular"
                    />
                  </div>

                  {agentError && (
                    <div
                      role="alert"
                      className="p-3 rounded-row bg-negative-soft text-negative text-caption font-medium flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>{agentError}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    data-testid="agent-handover-submit"
                    leftIcon={<CheckCircle2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
                  >
                    {tr('Cash handed over', 'নগদ টাকা দেওয়া হয়েছে')}
                  </Button>
                </form>
              )}

              {featured.status === 'AWAITING_RECIPIENT_CONFIRMATION' && (
                <div className="p-4 rounded-row bg-caution-soft border border-caution/20 text-caution space-y-2.5 text-caption">
                  <p className="font-semibold">
                    {tr(
                      'Agent recorded handover — awaiting recipient confirmation',
                      'এজেন্ট হস্তান্তর রেকর্ড করেছেন — প্রাপকের নিশ্চিতকরণের অপেক্ষায়'
                    )}
                  </p>
                  <Button
                    variant="sky"
                    size="sm"
                    onClick={() => setAssistanceDemoRole('RECIPIENT')}
                  >
                    {tr('Switch to Recipient view', 'প্রাপক ভিউতে যান')}
                  </Button>
                </div>
              )}

              {featured.status === 'NEEDS_REVIEW' && (
                <div className="p-4 rounded-row bg-negative-soft border border-negative/20 text-negative text-caption font-medium">
                  {tr(
                    'Recipient disputed handover — marked “Needs review” for the organizer.',
                    'প্রাপক টাকা না পাওয়ার কথা জানিয়েছেন — সংগঠকের জন্য “পর্যালোচনা প্রয়োজন”।'
                  )}
                </div>
              )}

              {featured.status === 'COLLECTED' && (
                <div className="p-4 rounded-row bg-positive-soft border border-positive/15 text-positive text-caption font-medium">
                  {tr(
                    `Household confirmed receipt (${fmtBDT(featured.amount)} settled once).`,
                    `পরিবার প্রাপ্তি নিশ্চিত করেছে (${fmtBDT(featured.amount)} একবার নিষ্পত্তি)।`
                  )}
                </div>
              )}

              {![
                'REQUESTED_AT_AGENT',
                'RESERVED',
                'AWAITING_RECIPIENT_CONFIRMATION',
                'NEEDS_REVIEW',
                'COLLECTED',
              ].includes(featured.status) && (
                <div className="p-4 rounded-row bg-surface-canvas border border-line text-caption text-ink-muted flex flex-wrap items-center justify-between gap-3">
                  <span>
                    {tr(
                      'No assistance pickup request is waiting at a demo shop right now.',
                      'এই মুহূর্তে কোনো ডেমো দোকানে সহায়তা পিকআপ অনুরোধ অপেক্ষমাণ নেই।'
                    )}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setAssistanceDemoRole(
                        assistanceBatch.status === 'ACTIVE_FOR_PICKUP' ? 'RECIPIENT' : 'ORGANIZER'
                      )
                    }
                  >
                    {assistanceBatch.status === 'ACTIVE_FOR_PICKUP'
                      ? tr('Go to Recipient view', 'প্রাপক ভিউ')
                      : tr('Go to Organizer view', 'সংগঠক ভিউ')}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Narrower Column: Allocation History Timeline */}
        <aside
          aria-label={tr('Allocation history', 'বরাদ্দের ধারাবাহিক ইতিহাস')}
          data-testid="allocation-history-timeline"
          className="lg:col-span-5 p-4 rounded-row bg-surface-canvas border border-line space-y-3"
        >
          <p className="text-caption font-medium text-ink">
            {tr('Allocation history', 'বরাদ্দের ইতিহাস')} · {featured.reference}
          </p>

          <ol className="space-y-3">
            {historyMilestones.map((step) => {
              const Icon =
                step.tone === 'error'
                  ? AlertCircle
                  : step.done
                  ? CheckCircle2
                  : step.tone === 'warn'
                  ? Clock
                  : Circle;
              return (
                <li
                  key={`${step.id}-${step.tone}`}
                  className={`flex items-start gap-2.5 text-caption ${
                    step.done || step.tone === 'error' ? 'animate-page-enter' : ''
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      step.tone === 'error'
                        ? 'text-negative'
                        : step.done
                        ? 'text-positive'
                        : step.tone === 'warn'
                        ? 'text-caution'
                        : 'text-ink-subtle'
                    }`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p
                      className={`font-medium leading-snug ${
                        step.tone === 'error'
                          ? 'text-negative'
                          : step.done
                          ? 'text-ink'
                          : 'text-ink-muted'
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-micro text-ink-muted mt-0.5">{step.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}
