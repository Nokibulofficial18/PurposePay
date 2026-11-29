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

function getAllocationBadgeProps(status, tr) {
  switch (status) {
    case 'NOT_COMMITTED':
      return { variant: 'neutral', label: tr('Draft', 'খসড়া') };
    case 'AWAITING_GUARDIAN_RELEASE':
      return { variant: 'amber', label: tr('Awaiting guardian co-sign', 'অভিভাবকের অনুমোদনের অপেক্ষায়') };
    case 'READY_FOR_PICKUP':
      return { variant: 'purpose', label: tr('Ready for pickup', 'সংগ্রহের জন্য প্রস্তুত') };
    case 'REQUESTED_AT_AGENT':
      return { variant: 'amber', label: tr('Awaiting agent confirmation', 'এজেন্টের নিশ্চয়তার অপেক্ষায়') };
    case 'RESERVED':
      return { variant: 'sky', label: tr('15-min hold confirmed', '১৫ মিনিটের হোল্ড নিশ্চিত') };
    case 'AWAITING_RECIPIENT_CONFIRMATION':
      return {
        variant: 'amber',
        label: tr('Awaiting recipient confirmation', 'প্রাপকের নিশ্চিতকরণের অপেক্ষায়'),
      };
    case 'NEEDS_REVIEW':
      return { variant: 'rose', label: tr('Needs review', 'পর্যালোচনা প্রয়োজন') };
    case 'COLLECTED':
      return { variant: 'emerald', label: tr('Collected', 'সংগৃহীত') };
    default:
      return { variant: 'neutral', label: status };
  }
}

/*
 * Role-switched "সহায়তার টাকা তুলুন / Collect Assistance" Walkthrough Console:
 * - Explicit demo roles: Organizer, Recipient, Agent. Shows ONLY actions relevant to the selected role.
 * - Reused under Organizer Tools on /campaigns/camp-sylhet and inline inside Agent Finder during assistance pickup.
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

  // Hint dot on the role that currently has the next action in the story
  const nextRecommendedRole = (() => {
    if (assistanceBatch.status !== 'ACTIVE_FOR_PICKUP') return 'ORGANIZER';
    if (featured.status === 'REQUESTED_AT_AGENT') return 'AGENT';
    if (featured.status === 'RESERVED') return 'AGENT';
    if (featured.status === 'AWAITING_RECIPIENT_CONFIRMATION') return 'RECIPIENT';
    if (featured.status === 'NEEDS_REVIEW') return 'ORGANIZER';
    if (featured.status === 'COLLECTED') return 'ORGANIZER';
    return 'RECIPIENT';
  })();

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
      {/* Header + Explicit Demo Role Switcher + Restart Scenario */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-card-title text-ink">
              <HandCoins className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
              <span>{tr('Collect Assistance — Demo Roles', 'সহায়তার টাকা তুলুন — ডেমো ভূমিকা')}</span>
            </span>
            <Badge variant="demo">{tr('Demo scenario', 'ডেমো সিনারিও')}</Badge>
          </div>
          <p className="text-micro sm:text-caption text-ink-muted mt-0.5">
            {tr(
              'Switch roles to step through organizer approval, agent pickup, and recipient confirmation.',
              'সংগঠকের অনুমোদন, এজেন্টের পিকআপ ও প্রাপকের নিশ্চিতকরণ দেখতে ভূমিকা পরিবর্তন করুন।'
            )}
          </p>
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
          className="press-scale inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full bg-surface-sunken hover:bg-surface-canvas border border-line text-micro sm:text-caption font-medium text-ink-muted hover:text-ink shrink-0"
          title={tr(
            'Resets only this assistance demo without clearing unrelated personal transfers',
            'অন্যান্য ব্যক্তিগত লেনদেন অক্ষুণ্ণ রেখে শুধু এই সহায়তা ডেমো রিসেট করে'
          )}
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{tr('Restart assistance demo', 'সহায়তা ডেমো রিসেট')}</span>
        </button>
      </div>

      {/* Role Switcher Pills */}
      <div
        role="tablist"
        aria-label={tr('Select demo role', 'ডেমো ভূমিকা নির্বাচন করুন')}
        className="grid grid-cols-3 gap-1.5 p-1 rounded-pill bg-surface-canvas border border-line"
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
              className={`press-scale relative flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 py-1.5 rounded-pill text-micro sm:text-caption font-semibold transition-colors ${
                active
                  ? 'bg-surface-ink text-ink-inverse shadow-card'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-card'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{tr(label, labelBn)}</span>
              {hasNextAction && (
                <span
                  aria-label={tr('Next step here', 'পরবর্তী ধাপ এখানে')}
                  className="w-2 h-2 rounded-full bg-brand shrink-0"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* ROLE 1: ORGANIZER VIEW                                            */}
      {/* ================================================================= */}
      {assistanceDemoRole === 'ORGANIZER' && (
        <div
          key="role-organizer"
          data-testid="organizer-role-view"
          className="space-y-4 animate-page-enter"
        >
          {/* Distinct Campaign Accounting Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-caption num-tabular">
            <div className="p-3 rounded-row bg-surface-canvas">
              <p className="text-micro text-ink-muted">
                {tr('Campaign funds on hand', 'হাতে থাকা ক্যাম্পেইন তহবিল')}
              </p>
              <p className="text-card-title font-bold text-ink mt-0.5">
                {fmtBDT(sylhetCampaign.heldBalance)}
              </p>
            </div>
            <div className="p-3 rounded-row bg-brand-soft">
              <p className="text-micro text-brand-ink">
                {tr('Outstanding commitments', 'অপেক্ষমাণ বরাদ্দ')}
              </p>
              <p className="text-card-title font-bold text-brand-ink mt-0.5">
                {fmtBDT(sylhetCampaign.outstandingCommitments)}
              </p>
            </div>
            <div className="p-3 rounded-row bg-positive-soft">
              <p className="text-micro text-positive">
                {tr('Available for new allocations', 'নতুন বরাদ্দের জন্য উপলব্ধ')}
              </p>
              <p className="text-card-title font-bold text-positive mt-0.5">
                {fmtBDT(sylhetCampaign.availableForNewAllocations)}
              </p>
            </div>
          </div>

          {/* Exact Organizer Distribution Summary (visible once batch is committed) */}
          {assistanceSummary.isCommitted && (
            <div
              data-testid="organizer-distribution-summary"
              className="p-3.5 rounded-row bg-surface-canvas border border-line space-y-1.5 text-caption num-tabular"
            >
              <p className="font-semibold text-ink">{approvedSummaryText}</p>
              <p className="font-semibold text-positive">{collectedSummaryText}</p>
              <p className="font-semibold text-brand-ink">{awaitingSummaryText}</p>
            </div>
          )}

          {/* Step 1A: Draft Prepared Batch -> Organizer Action */}
          {assistanceBatch.status === 'DRAFT' && (
            <div className="p-4 rounded-row bg-surface-canvas border border-line space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <Badge variant="amber">{tr('Organizer demo action', 'সংগঠকের ডেমো পদক্ষেপ')}</Badge>
                  <h3 className="text-card-title text-ink mt-1.5">
                    {tr(assistanceBatch.title, assistanceBatch.titleBn)}
                  </h3>
                  <p className="text-micro sm:text-caption text-ink-muted mt-0.5">
                    {tr(
                      '3 fictional households × ৳3,000 each = ৳9,000 earmarked. Approving commits funds without posting any completed expense.',
                      '৩টি কাল্পনিক পরিবার × ৳৩,০০০ = ৳৯,০০০ বরাদ্দ। অনুমোদন করলে অর্থ সংরক্ষিত হবে, কিন্তু এখনো কোনো সম্পন্ন ব্যয় যুক্ত হবে না।'
                    )}
                  </p>
                </div>
                <span className="text-title font-bold text-ink num-tabular shrink-0">
                  {fmtBDT(assistanceBatch.totalAmount)}
                </span>
              </div>

              <div className="divide-y divide-line rounded-row bg-surface-card border border-line px-3">
                {assistanceBatch.allocations.map((alloc) => (
                  <div
                    key={alloc.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-caption"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">
                        {tr(alloc.householdName, alloc.householdNameBn)}
                      </p>
                      <p className="text-micro text-ink-muted font-mono num-tabular">
                        {alloc.reference} · {tr(alloc.ward, alloc.wardBn)}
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
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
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

          {/* Step 1B: Campaign Policy Guardian Co-Sign Step (Separate from Organizer Action) */}
          {assistanceBatch.status === 'PENDING_GUARDIAN_APPROVAL' && (
            <div className="p-4 rounded-row bg-caution-soft/60 border border-caution/25 space-y-3 animate-page-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-ink">
                  <ShieldCheck className="w-4 h-4 text-brand-ink shrink-0" aria-hidden="true" />
                  <span>
                    {tr(
                      'Campaign guardian policy: 2 distinct demo co-signs required before pickup',
                      'ক্যাম্পেইন অভিভাবক নীতি: সংগ্রহ চালুর আগে ২ জন ভিন্ন ডেমো অভিভাবকের অনুমোদন প্রয়োজন'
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
              <p className="text-micro text-ink-muted">
                {tr(
                  `Committed by ${assistanceBatch.committedBy}. ৳9,000 is earmarked (৳0 spent).`,
                  `${assistanceBatch.committedByBn} কর্তৃক বরাদ্দকৃত। ৳৯,০০০ সংরক্ষিত (৳০ সম্পন্ন ব্যয়)।`
                )}
              </p>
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
                      className={`press-scale inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full text-micro sm:text-caption font-medium border transition-colors ${
                        done
                          ? 'bg-positive-soft text-positive border-positive/30 cursor-default'
                          : 'bg-surface-card text-ink border-line-strong hover:bg-surface-ink hover:text-ink-inverse'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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

          {/* Step 1C: Active Household Allocation Tracker (Organizer-Only Private View) */}
          {assistanceBatch.status === 'ACTIVE_FOR_PICKUP' && (
            <div className="space-y-2.5 animate-page-enter">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-caption font-semibold text-ink">
                  {tr(
                    'Household allocation statuses (private to organizer)',
                    'পরিবারভিত্তিক সহায়তার অবস্থা (শুধু সংগঠকের জন্য)'
                  )}
                </p>
                {featured.status === 'READY_FOR_PICKUP' && (
                  <button
                    type="button"
                    onClick={() => setAssistanceDemoRole('RECIPIENT')}
                    className="press-scale inline-flex items-center gap-1 text-micro font-semibold text-brand-ink hover:underline"
                  >
                    <span>{tr('Continue as Recipient', 'প্রাপক হিসেবে এগিয়ে যান')}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {assistanceBatch.allocations.map((alloc) => {
                  const badge = getAllocationBadgeProps(alloc.status, tr);
                  return (
                    <div
                      key={alloc.id}
                      data-testid={`organizer-alloc-${alloc.reference}`}
                      className="p-3 rounded-row bg-surface-canvas border border-line flex flex-wrap items-center justify-between gap-2.5 text-caption"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-ink">
                            {tr(alloc.householdName, alloc.householdNameBn)}
                          </span>
                          <Badge variant={badge.variant}>{badge.label}</Badge>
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
                          onClick={() => organizerResolveAssistanceReview({ allocationId: alloc.id })}
                        >
                          {tr('Resolve & reopen pickup', 'সমাধান করে পুনরায় চালু করুন')}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* ROLE 2: RECIPIENT VIEW (Featured Household AST-SYL-01)            */}
      {/* ================================================================= */}
      {assistanceDemoRole === 'RECIPIENT' && (
        <div
          key="role-recipient"
          data-testid="recipient-role-view"
          className="space-y-4 animate-page-enter"
        >
          {/* Non-debit Grant Distinction Banner */}
          <div className="p-3 rounded-row bg-positive-soft flex items-start gap-2.5 text-caption text-positive font-medium">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {tr(
                'Campaign grant payout: your personal wallet is never charged when collecting this assistance.',
                'ক্যাম্পেইন সহায়তা অনুদান: এই টাকা তোলার সময় আপনার ব্যক্তিগত ওয়ালেট থেকে কখনো টাকা কাটা হবে না।'
              )}
            </span>
          </div>

          {/* Household Approved Grant Summary */}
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
                  {tr('Allocation Ref:', 'বরাদ্দ রেফারেন্স:')} {featured.reference}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-title-lg font-bold text-ink num-tabular">
                  {fmtBDT(featured.amount)}
                </p>
                <Badge variant={getAllocationBadgeProps(featured.status, tr).variant}>
                  {getAllocationBadgeProps(featured.status, tr).label}
                </Badge>
              </div>
            </div>

            {/* State: Not yet released by Organizer + Guardians */}
            {(featured.status === 'NOT_COMMITTED' ||
              featured.status === 'AWAITING_GUARDIAN_RELEASE') && (
              <div className="pt-2 border-t border-line flex flex-wrap items-center justify-between gap-2.5 text-caption text-ink-muted">
                <span>
                  {featured.status === 'NOT_COMMITTED'
                    ? tr(
                        'Waiting for organizer to approve & commit this assistance batch first.',
                        'প্রথমে সংগঠকের পক্ষ থেকে এই সহায়তা ব্যাচটি অনুমোদন ও বরাদ্দ হওয়ার অপেক্ষায় আছে।'
                      )
                    : tr(
                        'Batch is earmarked (৳9,000). Waiting for 2 demo guardian co-signs to unlock pickup.',
                        'ব্যাচ বরাদ্দ হয়েছে (৳৯,০০০)। সংগ্রহ চালুর জন্য ২ জন ডেমো অভিভাবকের সহ-অনুমোদনের অপেক্ষায় আছে।'
                      )}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setAssistanceDemoRole('ORGANIZER')}
                >
                  {tr('Open Organizer view', 'সংগঠক ভিউতে যান')}
                </Button>
              </div>
            )}

            {/* State: Ready for Pickup -> Carry ৳3,000 & AST-SYL-01 into Agent Finder */}
            {featured.status === 'READY_FOR_PICKUP' && (
              <div className="pt-2 border-t border-line space-y-2.5">
                {featured.lastDeclinedAgent && (
                  <div
                    role="status"
                    className="p-3 rounded-row bg-caution-soft text-caution text-caption font-medium"
                  >
                    {tr(
                      `${featured.lastDeclinedAgent.shopName} could not confirm ${fmtBDT(
                        featured.amount
                      )}. Your grant is still available — try another nearby agent.`,
                      `${
                        featured.lastDeclinedAgent.shopNameBn || featured.lastDeclinedAgent.shopName
                      } এখন ${fmtBDT(featured.amount)} নিশ্চিত করতে পারেননি। আপনার সহায়তা অটুট আছে — কাছের অন্য এজেন্ট বেছে নিন।`
                    )}
                  </div>
                )}
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  data-testid="find-pickup-agent"
                  leftIcon={<MapPin className="w-4 h-4" aria-hidden="true" />}
                  onClick={handleFindPickupAgent}
                >
                  {tr('Find pickup agent', 'টাকা তোলার এজেন্ট খুঁজুন')}
                </Button>
              </div>
            )}

            {/* State: Request Sent to Demo Agent -> Waiting for explicit Agent View confirmation */}
            {featured.status === 'REQUESTED_AT_AGENT' && featured.pendingAgentRequest && (
              <div className="pt-2 border-t border-line space-y-2.5 animate-page-enter">
                <div className="p-3 rounded-row bg-caution-soft text-caution text-caption flex items-start gap-2">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {tr(
                      `Waiting for ${featured.pendingAgentRequest.agent.shopName} to confirm ${fmtBDT(
                        featured.amount
                      )} in Agent view. The 15-minute hold starts only after the agent confirms.`,
                      `${
                        featured.pendingAgentRequest.agent.shopNameBn ||
                        featured.pendingAgentRequest.agent.shopName
                      }-এর এজেন্ট ভিউতে ${fmtBDT(
                        featured.amount
                      )} নিশ্চয়তার অপেক্ষায়। এজেন্ট নিশ্চিত করলেই ১৫ মিনিটের হোল্ড শুরু হবে।`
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

            {/* State: Confirmed 15-Min Hold -> Show 6-digit code & expiry time */}
            {featured.status === 'RESERVED' && activeHold && (
              <div className="pt-3 border-t border-line space-y-3 animate-page-enter">
                <div className="p-4 rounded-row bg-surface-card border border-line text-center space-y-2">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <Badge variant="emerald">
                      {tr('Confirmed by demo agent', 'ডেমো এজেন্ট নিশ্চিত করেছেন')}
                    </Badge>
                    <LiquidityBadge band={activeHold.agent.liquidityBand} showRange />
                  </div>
                  <p className="text-card-title text-ink">
                    {tr(activeHold.agent.shopName, activeHold.agent.shopNameBn)}
                  </p>
                  <p className="text-micro text-ink-muted">
                    {tr('6-digit reservation code (share at agent counter)', '৬ সংখ্যার রিজার্ভেশন কোড (এজেন্ট কাউন্টারে দেখান)')}
                  </p>
                  <p
                    data-testid="assistance-code-display"
                    className="text-title-lg font-mono tracking-[0.2em] font-bold text-brand-ink num-tabular select-all"
                  >
                    #{bnNum(activeHold.code)}
                  </p>
                  <p className="text-caption font-semibold text-ink num-tabular inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-brand-ink" aria-hidden="true" />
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
                    {tr('Go to Agent view for handover', 'হস্তান্তরের জন্য এজেন্ট ভিউ')}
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
                  className="w-full min-h-[36px] text-micro font-medium text-ink-muted hover:text-ink underline"
                >
                  {tr('Simulate 15-min expiry before handover (demo)', 'হস্তান্তরের আগে ১৫ মিনিটের মেয়াদ শেষ সিমুলেট করুন (ডেমো)')}
                </button>
              </div>
            )}

            {/* State: Awaiting Recipient Confirmation -> Confirm Cash Received OR Did Not Receive */}
            {featured.status === 'AWAITING_RECIPIENT_CONFIRMATION' && (
              <div className="pt-3 border-t border-line space-y-3 animate-page-enter">
                <div className="p-3.5 rounded-row bg-caution-soft text-caution text-caption font-medium flex items-start gap-2">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {tr(
                      `The agent recorded handing over ${fmtBDT(
                        featured.amount
                      )} in cash. Confirm below once you have the cash in hand — a second pickup cannot be started while this handover is open.`,
                      `এজেন্ট ${fmtBDT(
                        featured.amount
                      )} নগদ হস্তান্তর রেকর্ড করেছেন। হাতে নগদ টাকা পেলে নিচে নিশ্চিত করুন — এটি নিষ্পত্তি না হওয়া পর্যন্ত দ্বিতীয়বার সংগ্রহ করা যাবে না।`
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Button
                    variant="emerald"
                    size="lg"
                    fullWidth
                    data-testid="confirm-cash-received"
                    leftIcon={<CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                    onClick={handleRecipientConfirm}
                  >
                    {tr('Confirm cash received', 'টাকা পেয়েছি')}
                  </Button>
                  <Button
                    variant="danger"
                    size="lg"
                    fullWidth
                    data-testid="report-not-received"
                    leftIcon={<XCircle className="w-4 h-4" aria-hidden="true" />}
                    onClick={() =>
                      recipientReportAssistanceNotReceived({ allocationId: featured.id })
                    }
                  >
                    {tr('Did not receive money', 'টাকা পাইনি')}
                  </Button>
                </div>
              </div>
            )}

            {/* State: Needs Review (Disputed) -> Blocked from 2nd pickup */}
            {featured.status === 'NEEDS_REVIEW' && (
              <div className="pt-3 border-t border-line space-y-2.5 animate-page-enter">
                <div
                  role="alert"
                  className="p-3.5 rounded-row bg-negative-soft text-negative text-caption font-medium flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {tr(
                      'Marked “Needs review” for the organizer. No campaign expense was posted, and a second pickup is blocked until the organizer resolves this handover.',
                      'সংগঠকের জন্য “পর্যালোচনা প্রয়োজন” হিসেবে চিহ্নিত হয়েছে। কোনো ব্যয় যুক্ত হয়নি এবং সংগঠক সমাধান না করা পর্যন্ত দ্বিতীয়বার সংগ্রহ বন্ধ রয়েছে।'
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

            {/* State: Collected -> Private Receipt + Public Ledger Link */}
            {featured.status === 'COLLECTED' && (
              <div className="pt-3 border-t border-line space-y-3 animate-page-enter">
                <div className="p-3.5 rounded-row bg-positive-soft text-positive text-caption font-medium flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {tr(
                      `Collected ${fmtBDT(
                        featured.amount
                      )} from Sylhet Flood Relief (${featured.reference}). Your personal wallet balance was not charged.`,
                      `সিলেট বন্যা ত্রাণ ক্যাম্পেইন থেকে ${fmtBDT(
                        featured.amount
                      )} সংগ্রহ সম্পন্ন হয়েছে (${featured.reference})। আপনার ব্যক্তিগত ওয়ালেট থেকে কোনো টাকা কাটা হয়নি।`
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    data-testid="view-private-assistance-receipt"
                    leftIcon={<Receipt className="w-4 h-4" aria-hidden="true" />}
                    onClick={() =>
                      featured.privateReceipt && setActiveReceiptModal(featured.privateReceipt)
                    }
                  >
                    {tr('View private receipt', 'ব্যক্তিগত রসিদ দেখুন')}
                  </Button>
                  <Link to={`/ledger/${sylhetCampaign.id}`} className="w-full">
                    <Button
                      variant="secondary"
                      size="md"
                      fullWidth
                      leftIcon={<FileSpreadsheet className="w-4 h-4" aria-hidden="true" />}
                    >
                      {tr('View Public Ledger', 'পাবলিক লেজার দেখুন')}
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ROLE 3: SIMULATED AGENT VIEW                                      */}
      {/* ================================================================= */}
      {assistanceDemoRole === 'AGENT' && (
        <div
          key="role-agent"
          data-testid="agent-role-view"
          className="space-y-4 animate-page-enter"
        >
          {/* Incoming Pickup Request -> Explicit Agent Confirmation Starts 15-Min Hold */}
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
                    {tr('Allocation Ref:', 'বরাদ্দ রেফারেন্স:')} {featured.reference} ·{' '}
                    {tr(sylhetCampaign.title, sylhetCampaign.titleBn)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-title-lg font-bold text-ink num-tabular">
                    {fmtBDT(featured.amount)}
                  </p>
                  <LiquidityBadge
                    band={featured.pendingAgentRequest.agent.liquidityBand}
                    showRange
                  />
                </div>
              </div>

              <p className="text-caption text-ink-muted">
                {tr(
                  'Confirming reserves ৳3,000 at this shop for 15 minutes and sends a 6-digit pickup code to the recipient.',
                  'নিশ্চিত করলে এই দোকানে ১৫ মিনিটের জন্য ৳৩,০০০ রিজার্ভ হবে এবং প্রাপকের কাছে ৬ সংখ্যার কোড পাঠানো হবে।'
                )}
              </p>

              {agentError && (
                <div
                  role="alert"
                  className="p-3 rounded-row bg-negative-soft text-negative text-caption flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{agentError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Button
                  variant="emerald"
                  size="lg"
                  fullWidth
                  data-testid="agent-confirm-hold"
                  leftIcon={<CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                  onClick={handleAgentConfirm}
                >
                  {tr('Confirm ৳3,000 & hold 15 min', '৳৩,০০০ নিশ্চিত করে ১৫ মি. হোল্ড করুন')}
                </Button>
                <Button
                  variant="danger"
                  size="lg"
                  fullWidth
                  data-testid="agent-decline-request"
                  onClick={() => agentDeclineAssistanceRequest({ allocationId: featured.id })}
                >
                  {tr('Decline request', 'অনুরোধ প্রত্যাখ্যান করুন')}
                </Button>
              </div>
            </div>
          )}

          {/* Active 15-Min Hold -> Enter Recipient's 6-Digit Code to Record Handover */}
          {featured.status === 'RESERVED' && activeHold && (
            <form
              onSubmit={handleAgentHandoverSubmit}
              className="p-4 rounded-row bg-surface-canvas border border-line space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <Badge variant="emerald">
                    {tr('15-min hold active at counter', 'কাউন্টারে ১৫ মিনিটের হোল্ড সক্রিয়')}
                  </Badge>
                  <h3 className="text-card-title text-ink mt-1.5">
                    {tr(activeHold.agent.shopName, activeHold.agent.shopNameBn)}
                  </h3>
                  <p className="text-micro text-ink-muted font-mono num-tabular mt-0.5">
                    {featured.reference} · {tr('Expires in:', 'বাকি সময়:')}{' '}
                    {holdExpiredNow ? tr('00:00', '০০:০০') : holdTimer}
                  </p>
                </div>
                <span className="text-title-lg font-bold text-ink num-tabular shrink-0">
                  {fmtBDT(activeHold.amount)}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="agent-handover-code"
                    className="text-caption font-semibold text-ink inline-flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-brand-ink shrink-0" aria-hidden="true" />
                    <span>
                      {tr(
                        'Enter recipient’s 6-digit reservation code',
                        'প্রাপকের ৬ সংখ্যার রিজার্ভেশন কোড লিখুন'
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
                    className="press-scale min-h-[32px] px-2.5 rounded-full bg-brand-soft text-brand-ink text-micro font-semibold num-tabular"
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
                  className="w-full min-h-[44px] px-3.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body font-mono tracking-widest text-ink num-tabular"
                />
              </div>

              {agentError && (
                <div
                  role="alert"
                  className="p-3 rounded-row bg-negative-soft text-negative text-caption font-medium flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{agentError}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                data-testid="agent-handover-submit"
                leftIcon={<CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
              >
                {tr('Cash handed over', 'নগদ টাকা দেওয়া হয়েছে')}
              </Button>
            </form>
          )}

          {/* Awaiting Recipient Confirmation */}
          {featured.status === 'AWAITING_RECIPIENT_CONFIRMATION' && (
            <div className="p-4 rounded-row bg-caution-soft text-caution space-y-2.5 text-caption">
              <p className="font-semibold">
                {tr(
                  'Handover recorded — awaiting recipient confirmation',
                  'নগদ হস্তান্তর রেকর্ড হয়েছে — প্রাপকের নিশ্চিতকরণের অপেক্ষায়'
                )}
              </p>
              <p>
                {tr(
                  'Ask the recipient to tap “Confirm cash received” in Recipient view to finalize the campaign expense.',
                  'ক্যাম্পেইন ব্যয় চূড়ান্ত করতে প্রাপক ভিউতে “টাকা পেয়েছি” বাটনে ট্যাপ করুন।'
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

          {/* Needs Review */}
          {featured.status === 'NEEDS_REVIEW' && (
            <div className="p-4 rounded-row bg-negative-soft text-negative text-caption font-medium">
              {tr(
                'Recipient reported not receiving the cash — marked “Needs review” for the campaign organizer.',
                'প্রাপক টাকা না পাওয়ার কথা জানিয়েছেন — ক্যাম্পেইন সংগঠকের জন্য “পর্যালোচনা প্রয়োজন” হিসেবে চিহ্নিত।'
              )}
            </div>
          )}

          {/* Collected */}
          {featured.status === 'COLLECTED' && (
            <div className="p-4 rounded-row bg-positive-soft text-positive text-caption font-medium">
              {tr(
                `Handover confirmed by recipient and reconciled once (${fmtBDT(
                  featured.amount
                )} settled for ${featured.reference}).`,
                `প্রাপকের নিশ্চিতকরণে হস্তান্তর একবার নিষ্পত্তি হয়েছে (${featured.reference}-এর জন্য ${fmtBDT(
                  featured.amount
                )})।`
              )}
            </div>
          )}

          {/* Idle Agent State */}
          {featured.status !== 'REQUESTED_AT_AGENT' &&
            featured.status !== 'RESERVED' &&
            featured.status !== 'AWAITING_RECIPIENT_CONFIRMATION' &&
            featured.status !== 'NEEDS_REVIEW' &&
            featured.status !== 'COLLECTED' && (
              <div className="p-4 rounded-row bg-surface-canvas border border-line text-caption text-ink-muted flex flex-wrap items-center justify-between gap-3">
                <span>
                  {tr(
                    'No assistance pickup request is waiting at a demo agent counter right now.',
                    'এই মুহূর্তে কোনো ডেমো এজেন্ট কাউন্টারে সহায়তা পিকআপের অনুরোধ অপেক্ষমাণ নেই।'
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
                    ? tr('Go to Recipient view', 'প্রাপক ভিউতে যান')
                    : tr('Go to Organizer view', 'সংগঠক ভিউতে যান')}
                </Button>
              </div>
            )}
        </div>
      )}
    </div>
  );
}
