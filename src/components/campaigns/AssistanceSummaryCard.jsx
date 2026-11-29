import React from 'react';
import { HandCoins, ArrowRight, Lock } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Donor-facing "Assistance distribution / সহায়তা বিতরণ" summary card on Sylhet Flood Relief:
 * - Shows ONLY aggregate figures (approved, collected, awaiting collection) and campaign commitment accounting.
 * - Never exposes private household names, phone numbers, pickup codes, or individual pickup shop locations.
 */
export default function AssistanceSummaryCard({ campaign, onOpenWalkthrough }) {
  const { isBn, tr, bnNum, fmtBDT, assistanceBatch, assistanceSummary } = usePurposePay();

  if (!campaign || campaign.id !== assistanceBatch.campaignId) return null;

  const {
    isCommitted,
    approvedCount,
    approvedTotal,
    collectedCount,
    collectedTotal,
    awaitingCount,
    awaitingTotal,
    needsReviewCount,
  } = assistanceSummary;

  const approvedLabel = isBn
    ? `${bnNum(approvedCount)}টি পরিবারের জন্য অনুমোদিত: ${fmtBDT(approvedTotal)}`
    : `Approved for ${approvedCount} ${approvedCount === 1 ? 'household' : 'households'}: ${fmtBDT(
        approvedTotal
      )}`;

  const collectedLabel = isBn
    ? `${bnNum(collectedCount)}টি পরিবার সংগ্রহ করেছে: ${fmtBDT(collectedTotal)}`
    : `Collected by ${collectedCount} ${
        collectedCount === 1 ? 'household' : 'households'
      }: ${fmtBDT(collectedTotal)}`;

  const awaitingLabel = isBn
    ? `${bnNum(awaitingCount)}টি পরিবারের সংগ্রহের অপেক্ষায়: ${fmtBDT(awaitingTotal)}`
    : `Awaiting collection by ${awaitingCount} ${
        awaitingCount === 1 ? 'household' : 'households'
      }: ${fmtBDT(awaitingTotal)}`;

  return (
    <Card
      padding="p-5 sm:p-6"
      className="space-y-4"
      data-testid="assistance-distribution-summary"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-[240px]">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-title text-ink inline-flex items-center gap-2">
              <HandCoins className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
              <span>{tr('Assistance distribution', 'সহায়তা বিতরণ')}</span>
            </h2>
            <Badge
              variant={
                !isCommitted
                  ? 'neutral'
                  : assistanceBatch.status === 'PENDING_GUARDIAN_APPROVAL'
                  ? 'amber'
                  : 'emerald'
              }
            >
              {!isCommitted
                ? tr('Batch prepared (draft)', 'ব্যাচ প্রস্তুত (খসড়া)')
                : assistanceBatch.status === 'PENDING_GUARDIAN_APPROVAL'
                ? tr('Earmarked · Guardian co-sign pending', 'বরাদ্দকৃত · অভিভাবক অনুমোদনের অপেক্ষায়')
                : tr('Active for pickup', 'সংগ্রহের জন্য সক্রিয়')}
            </Badge>
          </div>
          <p className="text-caption text-ink-muted mt-1">
            {tr(
              'Approved household cash grants paid directly from this campaign vault. Recipients are never charged.',
              'এই ক্যাম্পেইন ভল্ট থেকে সরাসরি অনুমোদিত পারিবারিক নগদ সহায়তা। প্রাপকের ব্যক্তিগত ওয়ালেট থেকে টাকা কাটা হয় না।'
            )}
          </p>
        </div>

        {onOpenWalkthrough && (
          <Button
            variant="secondary"
            size="sm"
            className="shrink-0"
            rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
            onClick={onOpenWalkthrough}
          >
            {tr('Collect assistance demo', 'সহায়তার টাকা তুলুন ডেমো')}
          </Button>
        )}
      </div>

      {/* Aggregate Donor-Safe Totals */}
      {isCommitted ? (
        <div
          data-testid="donor-assistance-aggregates"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 animate-page-enter"
        >
          <div className="p-3.5 rounded-row bg-surface-canvas space-y-1">
            <p className="text-micro font-medium text-ink-muted">
              {tr('Approved grants', 'অনুমোদিত সহায়তা')}
            </p>
            <p className="text-body font-bold text-ink num-tabular leading-snug">
              {approvedLabel}
            </p>
          </div>

          <div className="p-3.5 rounded-row bg-positive-soft space-y-1">
            <p className="text-micro font-medium text-positive">
              {tr('Completed payouts', 'সম্পন্ন বিতরণ')}
            </p>
            <p className="text-body font-bold text-positive num-tabular leading-snug">
              {collectedLabel}
            </p>
          </div>

          <div className="p-3.5 rounded-row bg-brand-soft space-y-1">
            <p className="text-micro font-medium text-brand-ink">
              {tr('Outstanding commitment', 'অপেক্ষমাণ বরাদ্দ')}
            </p>
            <p className="text-body font-bold text-brand-ink num-tabular leading-snug">
              {awaitingLabel}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="p-3.5 rounded-row bg-surface-canvas">
            <p className="text-micro text-ink-muted">{tr('Approved', 'অনুমোদিত')}</p>
            <p className="text-title text-ink num-tabular mt-0.5">{fmtBDT(0)}</p>
          </div>
          <div className="p-3.5 rounded-row bg-surface-canvas">
            <p className="text-micro text-ink-muted">{tr('Collected', 'সংগৃহীত')}</p>
            <p className="text-title text-positive num-tabular mt-0.5">{fmtBDT(0)}</p>
          </div>
          <div className="p-3.5 rounded-row bg-surface-canvas">
            <p className="text-micro text-ink-muted">{tr('Awaiting collection', 'অপেক্ষমাণ')}</p>
            <p className="text-title text-ink-muted num-tabular mt-0.5">{fmtBDT(0)}</p>
          </div>
        </div>
      )}

      {/* Campaign Funds on Hand vs. Available for New Allocations */}
      <div className="p-3.5 rounded-row bg-surface-canvas flex flex-wrap items-center justify-between gap-3 text-caption num-tabular">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span>
            <span className="text-ink-muted">{tr('Campaign funds on hand:', 'হাতে থাকা তহবিল:')}</span>{' '}
            <strong className="font-semibold text-ink">{fmtBDT(campaign.heldBalance)}</strong>
          </span>
          <span>
            <span className="text-ink-muted">
              {tr('Available for new allocations:', 'নতুন বরাদ্দের জন্য উপলব্ধ:')}
            </span>{' '}
            <strong className="font-semibold text-positive">
              {fmtBDT(campaign.availableForNewAllocations)}
            </strong>
          </span>
        </div>
        {needsReviewCount > 0 && (
          <Badge variant="rose">
            {tr(
              `${needsReviewCount} handover needs review`,
              `${bnNum(needsReviewCount)}টি হস্তান্তর পর্যালোচনায়`
            )}
          </Badge>
        )}
      </div>

      {/* Donor Privacy Disclosure */}
      <div className="flex items-start gap-2 text-micro text-ink-muted">
        <Lock className="w-3.5 h-3.5 text-positive shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          {tr(
            'Donor privacy protection: household names, phone numbers, pickup codes, and individual shop locations are never shown publicly or on the Public Ledger.',
            'গোপনীয়তা সুরক্ষা: পরিবারের নাম, ফোন নম্বর, পিকআপ কোড ও নির্দিষ্ট এজেন্টের অবস্থান কখনো দাতা বা পাবলিক লেজারে প্রকাশিত হয় না।'
          )}
        </span>
      </div>
    </Card>
  );
}
