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
      className={
        isSelected
          ? 'border-purpose/50 bg-card-hover shadow-purpose-glow'
          : ''
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="purpose">{tr(campaign.category, campaign.categoryBn)}</Badge>
          <Badge variant="demo">{tr(campaign.badgeLabel, campaign.badgeLabelBn)}</Badge>
        </div>
        <span className="text-xs font-bold text-liquidity-high inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" />
          {tr(campaign.guardiansText, campaign.guardiansTextBn)}
        </span>
      </div>

      <h3 className="text-base sm:text-lg font-bold text-ink-primary mt-3">
        {tr(campaign.title, campaign.titleBn)}
      </h3>
      <p className="text-xs text-ink-muted mt-1 line-clamp-2 leading-relaxed">
        {tr(campaign.story, campaign.storyBn)}
      </p>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-xl font-extrabold text-ink-primary num-tabular">
              {fmtBDT(campaign.totalCollected)}
            </span>
            <span className="text-xs text-ink-muted ml-1.5 num-tabular">
              {tr(`of ${fmtBDT(campaign.goalAmount)}`, `/ লক্ষ্য ${fmtBDT(campaign.goalAmount)}`)}
            </span>
          </div>
          <span className="text-xs font-bold text-purpose-light num-tabular">
            {bnNum(campaign.progressPercent)}%
          </span>
        </div>

        <div className="mt-2 w-full h-2 rounded-full bg-canvas border border-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purpose to-sky-electric transition-all duration-500"
            style={{ width: `${campaign.progressPercent}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs text-ink-muted num-tabular">
          <span className="inline-flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-sky-electric" />
            {tr(`${campaign.donorsCount} donors`, `${bnNum(campaign.donorsCount)} জন দাতা`)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-purpose-light" />
            {tr(`${campaign.daysRemaining} days left`, `${bnNum(campaign.daysRemaining)} দিন বাকি`)}
          </span>
        </div>
      </div>

      {!compact && (
        <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/campaigns"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink-primary transition-colors"
          >
            <span>{tr('Inspect Proof & Budget', 'প্রমাণপত্র ও বাজেট দেখুন')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<HeartHandshake className="w-3.5 h-3.5" />}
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
