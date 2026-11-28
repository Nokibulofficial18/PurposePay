import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Send,
  MapPin,
  ShieldCheck,
  FileSpreadsheet,
  ArrowUpRight,
  ArrowDownLeft,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import DemoBanner from '../common/DemoBanner';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Card from '../common/Card';
import { usePurposePay } from '../../context/PurposePayContext';

/* Decorative diagonal arrow glyph from the design's dark summary cards ("You Owe" / "Owes you"). */
function CornerGlyph({ icon: Icon }) {
  return (
    <Icon
      aria-hidden="true"
      strokeWidth={1.5}
      className="ml-auto self-end w-9 h-9 shrink-0 text-white/60"
    />
  );
}

export default function WalletBalanceCard({
  variant = 'PERSONAL',
  user,
  campaign,
  onQuickDonate,
}) {
  const { tr, bnNum, fmtBDT } = usePurposePay();
  const [hidden, setHidden] = useState(false);

  if (variant === 'PURPOSE' && campaign) {
    const heldPct = Math.min(
      100,
      Math.round((campaign.heldBalance / campaign.goalAmount) * 100)
    );
    const disbursedPct = Math.min(
      100 - heldPct,
      Math.round((campaign.totalOutflow / campaign.goalAmount) * 100)
    );

    return (
      <Card
        tone="dark"
        padding="p-5 sm:p-6"
        className="relative overflow-hidden flex flex-col justify-between"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-ink-inverse shrink-0">
                <Lock className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-body font-medium text-ink-inverse">
                    {tr('Purpose Wallet', 'পারপাস ওয়ালেট')}
                  </h2>
                  <span className="text-micro font-mono font-medium px-2 py-0.5 rounded-full bg-brand-soft text-brand-ink">
                    {tr('VAULT', 'ভল্ট')}
                  </span>
                </div>
                <p className="text-caption text-white/70">
                  {tr(
                    'Segregated Cause Vault · 2/3 Guardian Multisig',
                    'পৃথককৃত অনুদান ভল্ট · ২/৩ অভিভাবক মাল্টি-সিগ'
                  )}
                </p>
              </div>
            </div>
            <Badge variant="emerald" dot>
              {tr('Live Ledger Synced', 'লাইভ লেজার সংযুক্ত')}
            </Badge>
          </div>

          <div className="mt-5">
            <p className="text-body text-white/80 flex items-center gap-1.5 min-w-0">
              <span className="shrink-0">{tr('Active Cause:', 'সক্রিয় উদ্যোগ:')}</span>
              <span className="text-ink-inverse font-medium truncate">
                {tr(campaign.title, campaign.titleBn)}
              </span>
            </p>

            <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
              <span className="text-display text-ink-inverse num-tabular">
                {fmtBDT(campaign.totalCollected)}
              </span>
              <span className="text-caption sm:text-body text-white/70 font-medium num-tabular">
                / {fmtBDT(campaign.goalAmount)} {tr('goal', 'লক্ষ্য')} (
                {bnNum(campaign.progressPercent)}%)
              </span>
              <CornerGlyph icon={ArrowDownLeft} />
            </div>

            {/* Segmented Dual-Tone Vault Bar (Held + Verified Disbursed) */}
            <div className="mt-4 w-full h-2.5 rounded-full bg-white/10 overflow-hidden flex p-0.5 gap-0.5">
              <div
                title={`${tr('Held in Vault', 'ভল্টে জমা')}: ${fmtBDT(campaign.heldBalance)}`}
                className="h-full rounded-l-full bg-brand-progress transition-all duration-500"
                style={{ width: `${heldPct}%` }}
              />
              {disbursedPct > 0 && (
                <div
                  title={`${tr('Verified Disbursed', 'যাচাইকৃত ব্যয়')}: ${fmtBDT(
                    campaign.totalOutflow
                  )}`}
                  className="h-full rounded-r-full bg-positive-soft transition-all duration-500"
                  style={{ width: `${disbursedPct}%` }}
                />
              )}
            </div>

            {/* Vault Telemetry Legend */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-caption">
              <div className="flex flex-wrap items-center gap-3 num-tabular">
                <span className="inline-flex items-center gap-1.5 text-white/70">
                  <span className="w-2 h-2 rounded-full bg-brand" />
                  {tr('Held:', 'ভল্টে জমা:')}{' '}
                  <strong className="text-ink-inverse font-semibold">
                    {fmtBDT(campaign.heldBalance)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-white/70">
                  <span className="w-2 h-2 rounded-full bg-positive-soft" />
                  {tr('Disbursed:', 'ব্যয়কৃত:')}{' '}
                  <strong className="text-ink-inverse font-semibold">
                    {fmtBDT(campaign.totalOutflow)}
                  </strong>
                </span>
              </div>
              <span className="text-brand font-medium num-tabular">
                {tr(`${campaign.donorsCount} Donors`, `${bnNum(campaign.donorsCount)} জন দাতা`)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
          <DemoBanner compact />
          <div className="flex flex-wrap items-center gap-2">
            {onQuickDonate && (
              <Button variant="secondary" size="xs" onClick={onQuickDonate}>
                {tr('Donate', 'অনুদান দিন')}
              </Button>
            )}
            <Link
              to="/ledger"
              className="inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-btn bg-white/10 hover:bg-white/20 text-caption font-medium text-ink-inverse whitespace-nowrap transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-white/70" aria-hidden="true" />
              <span>{tr('Public Ledger', 'পাবলিক লেজার')}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-white/70" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      tone="dark"
      padding="p-5 sm:p-6"
      className="relative overflow-hidden flex flex-col justify-between"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-ink-inverse shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-body font-medium text-ink-inverse">
                  {tr('Personal Wallet', 'পার্সোনাল ওয়ালেট')}
                </h2>
                <span className="text-micro font-mono font-medium px-2 py-0.5 rounded-full bg-white/10 text-ink-inverse">
                  {tr('PRIVATE', 'ব্যক্তিগত')}
                </span>
              </div>
              <p className="text-caption font-mono text-white/70 num-tabular">
                {user.maskedPhone}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHidden((prev) => !prev)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white/10 hover:bg-white/20 text-caption font-medium text-white/80 hover:text-ink-inverse transition-colors"
            aria-label={hidden ? tr('Show balance', 'ব্যালেন্স দেখান') : tr('Hide balance', 'ব্যালেন্স লুকান')}
          >
            {hidden ? (
              <Eye className="w-4 h-4" aria-hidden="true" />
            ) : (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{hidden ? tr('Show', 'দেখান') : tr('Hide', 'লুকান')}</span>
          </button>
        </div>

        <div className="mt-5">
          <p className="text-body text-white/80">
            {tr('Available Everyday MFS Balance', 'দৈনন্দিন ব্যবহারযোগ্য এমএফএস ব্যালেন্স')}
          </p>
          <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
            <span className="text-display text-ink-inverse num-tabular">
              {hidden ? '৳ ••••••' : fmtBDT(user.personalBalance)}
            </span>
            <Badge variant="purpose">{tr('Zero Mixing', 'তহবিল মিশ্রণমুক্ত')}</Badge>
            <CornerGlyph icon={ArrowUpRight} />
          </div>

          {/* Micro Trust Telemetry Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-micro">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-white/80">
              <CheckCircle2 className="w-3 h-3 text-positive-soft" aria-hidden="true" />
              {tr('৳0 Experience Fee', '৳০ প্ল্যাটফর্ম ফি')}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-white/80">
              {tr('15-Min Cash Lock Ready', '১৫ মিনিট ক্যাশ রিজার্ভ প্রস্তুত')}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
        <DemoBanner compact />
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/send" className="shrink-0">
            <Button variant="sky" size="xs" className="whitespace-nowrap" leftIcon={<Send className="w-3.5 h-3.5" aria-hidden="true" />}>
              {tr('Send', 'পাঠান')}
            </Button>
          </Link>
          <Link to="/agents" className="shrink-0">
            <Button variant="secondary" size="xs" className="whitespace-nowrap" leftIcon={<MapPin className="w-3.5 h-3.5" aria-hidden="true" />}>
              {tr('Cash Out', 'ক্যাশ আউট')}
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
