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
  Lock,
  CheckCircle2,
} from 'lucide-react';
import DemoBanner from '../common/DemoBanner';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { usePurposePay } from '../../context/PurposePayContext';

function GuillochePattern({ stroke = '#38BDF8' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 220"
      fill="none"
      className="pointer-events-none absolute -right-10 -top-10 w-56 h-56 opacity-[0.11]"
    >
      <circle cx="150" cy="70" r="55" stroke={stroke} strokeWidth="1" />
      <circle cx="150" cy="70" r="78" stroke={stroke} strokeWidth="1" strokeDasharray="4 4" />
      <circle cx="150" cy="70" r="102" stroke={stroke} strokeWidth="1" />
      <circle cx="150" cy="70" r="126" stroke={stroke} strokeWidth="0.75" />
    </svg>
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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E173D] via-[#161C30] to-[#101F36] border border-purpose/40 p-5 sm:p-6 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(167,139,250,0.25)] flex flex-col justify-between group">
        <GuillochePattern stroke="#A78BFA" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-purpose/20 blur-3xl transition-opacity group-hover:opacity-90"
        />

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-purpose/20 border border-purpose/40 shadow-specular flex items-center justify-center text-purpose-light">
                <Lock className="w-4 h-4" />
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-extrabold tracking-tight text-ink-primary">
                    {tr('Purpose Wallet', 'পারপাস ওয়ালেট')}
                  </h2>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purpose/20 text-purpose-light border border-purpose/30">
                    {tr('VAULT', 'ভল্ট')}
                  </span>
                </div>
                <p className="text-[11px] text-purpose-light/90 font-medium">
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
            <p className="text-xs text-ink-muted font-medium flex items-center gap-1.5">
              <span>{tr('Active Cause:', 'সক্রিয় উদ্যোগ:')}</span>
              <span className="text-ink-primary font-bold truncate">
                {tr(campaign.title, campaign.titleBn)}
              </span>
            </p>

            <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
              <span className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-white num-tabular leading-none">
                {fmtBDT(campaign.totalCollected)}
              </span>
              <span className="text-xs sm:text-sm text-ink-muted font-semibold num-tabular">
                / {fmtBDT(campaign.goalAmount)} {tr('goal', 'লক্ষ্য')} (
                {bnNum(campaign.progressPercent)}%)
              </span>
            </div>

            {/* Segmented Dual-Tone Vault Bar (Held + Verified Disbursed) */}
            <div className="mt-4 w-full h-2.5 rounded-full bg-[#090D19] border border-white/[0.08] overflow-hidden flex p-0.5 gap-0.5">
              <div
                title={`${tr('Held in Vault', 'ভল্টে জমা')}: ${fmtBDT(campaign.heldBalance)}`}
                className="h-full rounded-l-full bg-gradient-to-r from-purpose to-sky-electric transition-all duration-500"
                style={{ width: `${heldPct}%` }}
              />
              {disbursedPct > 0 && (
                <div
                  title={`${tr('Verified Disbursed', 'যাচাইকৃত ব্যয়')}: ${fmtBDT(
                    campaign.totalOutflow
                  )}`}
                  className="h-full rounded-r-full bg-liquidity-high/85 transition-all duration-500"
                  style={{ width: `${disbursedPct}%` }}
                />
              )}
            </div>

            {/* Vault Telemetry Legend */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3 num-tabular">
                <span className="inline-flex items-center gap-1.5 text-ink-muted">
                  <span className="w-2 h-2 rounded-full bg-sky-electric" />
                  {tr('Held:', 'ভল্টে জমা:')}{' '}
                  <strong className="text-white font-bold">
                    {fmtBDT(campaign.heldBalance)}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink-muted">
                  <span className="w-2 h-2 rounded-full bg-liquidity-high" />
                  {tr('Disbursed:', 'ব্যয়কৃত:')}{' '}
                  <strong className="text-liquidity-high font-bold">
                    {fmtBDT(campaign.totalOutflow)}
                  </strong>
                </span>
              </div>
              <span className="text-purpose-light font-bold num-tabular">
                {tr(`${campaign.donorsCount} Donors`, `${bnNum(campaign.donorsCount)} জন দাতা`)}
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-5 pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <DemoBanner compact />
          <div className="flex items-center gap-2">
            {onQuickDonate && (
              <Button variant="primary" size="xs" onClick={onQuickDonate}>
                {tr('Donate', 'অনুদান দিন')}
              </Button>
            )}
            <Link
              to="/ledger"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-ink-primary transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-purpose-light" />
              <span>{tr('Public Ledger', 'পাবলিক লেজার')}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#182136] via-[#151C2E] to-[#101625] border border-white/[0.09] p-5 sm:p-6 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.09)] flex flex-col justify-between group">
      <GuillochePattern stroke="#38BDF8" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -bottom-14 w-48 h-48 rounded-full bg-sky-electric/10 blur-3xl"
      />

      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-sky-electric/15 border border-sky-electric/30 shadow-specular flex items-center justify-center text-sky-electric">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-extrabold tracking-tight text-ink-primary">
                  {tr('Personal Wallet', 'পার্সোনাল ওয়ালেট')}
                </h2>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-electric/15 text-sky-electric border border-sky-electric/25">
                  {tr('PRIVATE', 'ব্যক্তিগত')}
                </span>
              </div>
              <p className="text-[11px] font-mono text-ink-muted num-tabular">
                {user.maskedPhone}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHidden((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.07] text-xs font-medium text-ink-muted hover:text-ink-primary transition-colors"
            aria-label={hidden ? tr('Show balance', 'ব্যালেন্স দেখান') : tr('Hide balance', 'ব্যালেন্স লুকান')}
          >
            {hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{hidden ? tr('Show', 'দেখান') : tr('Hide', 'লুকান')}</span>
          </button>
        </div>

        <div className="mt-5">
          <p className="text-xs text-ink-muted font-medium">
            {tr('Available Everyday MFS Balance', 'দৈনন্দিন ব্যবহারযোগ্য এমএফএস ব্যালেন্স')}
          </p>
          <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
            <span className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-ink-primary num-tabular leading-none">
              {hidden ? '৳ ••••••' : fmtBDT(user.personalBalance)}
            </span>
            <Badge variant="sky">{tr('Zero Mixing', 'তহবিল মিশ্রণমুক্ত')}</Badge>
          </div>

          {/* Micro Trust Telemetry Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-canvas/65 border border-white/[0.06] text-ink-muted">
              <CheckCircle2 className="w-3 h-3 text-liquidity-high" />
              {tr('৳0 Experience Fee', '৳০ প্ল্যাটফর্ম ফি')}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-canvas/65 border border-white/[0.06] text-ink-muted">
              {tr('15-Min Cash Lock Ready', '১৫ মিনিট ক্যাশ রিজার্ভ প্রস্তুত')}
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-5 pt-4 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <DemoBanner compact />
        <div className="flex items-center gap-2">
          <Link to="/send">
            <Button variant="primary" size="xs" leftIcon={<Send className="w-3.5 h-3.5" />}>
              {tr('Send', 'পাঠান')}
            </Button>
          </Link>
          <Link to="/agents">
            <Button variant="secondary" size="xs" leftIcon={<MapPin className="w-3.5 h-3.5" />}>
              {tr('Cash Out', 'ক্যাশ আউট')}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
