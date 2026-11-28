import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Users, Calendar, ShieldCheck, ArrowRight } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { usePurposePay } from '../../context/PurposePayContext';

export default function CampaignProgressCard({
  campaign,
  onDonate,
  compact = false,
  isSelected = false,
  onSelect,
}) {
  const { tr, bnNum, fmtBDT } = usePurposePay();

  if (!campaign) return null;

  return (
    <Card
      interactive={Boolean(onSelect)}
      onClick={onSelect ? () => onSelect(campaign.id) : undefined}
      className={isSelected ? 'ring-2 ring-ink shadow-raised' : ''}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="purpose">{tr(campaign.category, campaign.categoryBn)}</Badge>
          <Badge variant="demo">{tr(campaign.badgeLabel, campaign.badgeLabelBn)}</Badge>
        </div>
        <span className="text-caption font-medium text-positive inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {tr(campaign.guardiansText, campaign.guardiansTextBn)}
        </span>
      </div>

      <h3 className="text-body font-medium sm:text-[15px] text-ink mt-3">
        {tr(campaign.title, campaign.titleBn)}
      </h3>
      <p className="text-caption text-ink-muted mt-1 line-clamp-2 leading-relaxed">
        {tr(campaign.story, campaign.storyBn)}
      </p>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <div className="min-w-0">
            <span className="text-amount text-ink num-tabular">
              {fmtBDT(campaign.totalCollected)}
            </span>
            <span className="text-caption text-ink-muted ml-1.5 num-tabular">
              {tr(`of ${fmtBDT(campaign.goalAmount)}`, `/ লক্ষ্য ${fmtBDT(campaign.goalAmount)}`)}
            </span>
          </div>
          <span className="text-caption font-semibold text-brand-ink num-tabular">
            {bnNum(campaign.progressPercent)}%
          </span>
        </div>

        <div className="mt-2 w-full h-2 rounded-full bg-surface-sunken overflow-hidden">
          <div
            className="h-full rounded-full bg-brand-progress transition-all duration-500"
            style={{ width: `${campaign.progressPercent}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-caption text-ink-muted num-tabular">
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-ink-subtle" aria-hidden="true" />
            {tr(`${campaign.donorsCount} donors`, `${bnNum(campaign.donorsCount)} জন দাতা`)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-ink-subtle" aria-hidden="true" />
            {tr(`${campaign.daysRemaining} days left`, `${bnNum(campaign.daysRemaining)} দিন বাকি`)}
          </span>
        </div>
      </div>

      {!compact && (
        <div className="mt-4 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/campaigns"
            className="inline-flex items-center gap-1 min-h-[44px] text-caption font-medium text-brand-ink hover:underline"
          >
            <span>{tr('Inspect Proof & Budget', 'প্রমাণপত্র ও বাজেট দেখুন')}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <Button
            variant="primary"
            size="md"
            leftIcon={<HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={(e) => {
              e.stopPropagation();
              onDonate?.(campaign);
            }}
          >
            {tr('Donate Now', 'অনুদান দিন')}
          </Button>
        </div>
      )}
    </Card>
  );
}
