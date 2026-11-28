import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Send,
  HeartHandshake,
  FileSpreadsheet,
  UserCheck,
  ShieldCheck,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import { PurposePayLogo } from '../../assets/BrandAssets';
import { usePurposePay } from '../../context/PurposePayContext';

export default function DesktopSidebar() {
  const {
    language,
    t,
    tr,
    bnNum,
    fmtBDT,
    user,
    agents,
    flagshipCampaign,
    activeReservation,
  } = usePurposePay();

  const openHighAgentsCount = agents.filter(
    (a) => a.isOpen && (a.liquidityBand === 'HIGH' || a.liquidityBand === 'MEDIUM')
  ).length;

  const navItems = [
    { to: '/', label: t('navHome'), icon: LayoutDashboard, end: true },
    {
      to: '/agents',
      label: t('navAgents'),
      icon: MapPin,
      badge: activeReservation
        ? tr('LOCKED', 'লককৃত')
        : tr(`${openHighAgentsCount} Open`, `${bnNum(openHighAgentsCount)}টি খোলা`),
      badgeTone: activeReservation ? 'sky' : 'neutral',
    },
    { to: '/send', label: t('navSend'), icon: Send },
    {
      to: '/campaigns',
      label: t('navCampaigns'),
      icon: HeartHandshake,
      badge: `${bnNum(flagshipCampaign.progressPercent)}%`,
      badgeTone: 'purpose',
    },
    { to: '/ledger', label: t('navLedger'), icon: FileSpreadsheet },
    { to: '/profile', label: t('navProfile'), icon: UserCheck },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:fixed lg:inset-y-0 lg:left-0 bg-[#0D1322] border-r border-white/[0.07] z-40 select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.07]">
        <Link to="/" className="focus:outline-none group">
          <PurposePayLogo size={36} lang={language} />
        </Link>
        <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider bg-purpose/15 text-purpose-light border border-purpose/30">
          {tr('R1', 'রাউন্ড ১')}
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3.5 py-5 space-y-1 overflow-y-auto" aria-label="Primary Sidebar">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-subtle">
          {tr('MFS Trust Architecture', 'এমএফএস আস্থা কাঠামো')}
        </p>
        {navItems.map(({ to, label, icon: Icon, end, badge, badgeTone }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                isActive
                  ? 'bg-gradient-to-r from-purpose/20 via-purpose/10 to-transparent text-white border border-purpose/35 shadow-purpose-glow'
                  : 'text-ink-muted hover:text-ink-primary hover:bg-white/[0.04] border border-transparent'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-purpose-light shadow-[0_0_10px_#A78BFA]"
                  />
                )}
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-purpose/25 text-purpose-light'
                        : 'bg-white/[0.03] text-ink-muted group-hover:text-ink-primary group-hover:bg-white/[0.06]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="truncate">{label}</span>
                </span>

                {badge && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-bold rounded-md border num-tabular flex items-center gap-1 ${
                      badgeTone === 'sky'
                        ? 'bg-sky-electric/20 text-sky-electric border-sky-electric/35'
                        : badgeTone === 'purpose'
                        ? 'bg-purpose/15 text-purpose-light border-purpose/30'
                        : 'bg-white/[0.04] text-ink-muted border-white/[0.08]'
                    }`}
                  >
                    {badgeTone === 'sky' && <Clock className="w-2.5 h-2.5 animate-pulse" />}
                    {badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Quick Dual-Wallet Vault Telemetry Widget */}
      <div className="p-3.5 border-t border-white/[0.07] space-y-2.5 bg-[#0A0F1D]">
        <div className="p-3.5 rounded-2xl surface-elevated space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
              {tr('Dual-Wallet Snapshot', 'ডুয়াল-ওয়ালেট সংক্ষেপ')}
            </span>
            <Link
              to="/ledger"
              className="text-[10px] font-semibold text-sky-electric hover:underline inline-flex items-center gap-0.5"
            >
              {tr('Audit', 'অডিট')} <ArrowUpRight className="w-2.5 h-2.5" />
            </Link>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink-muted flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-electric" />
                {tr('Personal', 'পার্সোনাল')}
              </span>
              <span className="text-xs font-extrabold text-ink-primary num-tabular">
                {fmtBDT(user.personalBalance)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-ink-muted flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-purpose-light" />
                {tr('Held Vault', 'জমা ভল্ট')}
              </span>
              <span className="text-xs font-extrabold text-purpose-light num-tabular">
                {fmtBDT(flagshipCampaign.heldBalance)}
              </span>
            </div>
          </div>

          <div className="pt-1">
            <div className="flex justify-between text-[10px] text-ink-subtle mb-1 num-tabular">
              <span>{tr('Rahim Goal', 'রহিম তহবিল লক্ষ্য')}</span>
              <span className="text-liquidity-high font-semibold">
                {fmtBDT(flagshipCampaign.totalCollected)} / {tr('৳1L', '৳১ লক্ষ')}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-canvas overflow-hidden border border-white/[0.05]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purpose via-purpose-light to-sky-electric transition-all duration-500"
                style={{ width: `${flagshipCampaign.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="px-2 py-1 flex items-center justify-between text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5 truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-liquidity-high shrink-0" />
            <span className="truncate">{tr('Aethermind 2026', 'ইথারমাইন্ড ২০২৬')}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-liquidity-high font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-liquidity-high animate-pulse" />
            {tr('Static Sim', 'স্ট্যাটিক ডেমো')}
          </span>
        </div>
      </div>
    </aside>
  );
}
