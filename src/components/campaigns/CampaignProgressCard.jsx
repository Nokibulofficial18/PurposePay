import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Users, Calendar, ShieldCheck, ArrowRight } from 'lucide-react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { formatBDT } from '../../utils/formatters';

export default function CampaignProgressCard({
  campaign,
  onDonate,
  compact = false,
  isSelected = false,
  onSelect,
}) {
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
          <Badge variant="purpose">{campaign.category}</Badge>
          <Badge variant="demo">{campaign.badgeLabel}</Badge>
        </div>
        <span className="text-xs font-bold text-liquidity-high inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" />
          {campaign.guardiansText}
        </span>
      </div>

      <h3 className="text-base sm:text-lg font-bold text-ink-primary mt-3">
        {campaign.title}
      </h3>
      <p className="text-xs text-ink-muted mt-1 line-clamp-2 leading-relaxed">
        {campaign.story}
      </p>

      {/* Progress Section */}
      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-xl font-extrabold text-ink-primary num-tabular">
              {formatBDT(campaign.totalCollected)}
            </span>
            <span className="text-xs text-ink-muted ml-1.5 num-tabular">
              of {formatBDT(campaign.goalAmount)}
            </span>
          </div>
          <span className="text-xs font-bold text-purpose-light num-tabular">
            {campaign.progressPercent}%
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
            {campaign.donorsCount} donors
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-purpose-light" />
            {campaign.daysRemaining} days left
          </span>
        </div>
      </div>

      {!compact && (
        <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/campaigns"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink-primary transition-colors"
          >
            <span>Inspect Proof &amp; Budget</span>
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
            Donate Now
          </Button>
        </div>
      )}
    </Card>
  );
}
