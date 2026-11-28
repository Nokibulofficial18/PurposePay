import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Home,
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

/*
 * Desktop translation of the design's floating dark pill nav (SKILL.md §5):
 * same dark surface, same lighter active circle, same orange primary action, as a left rail.
 */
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
    { to: '/', label: t('navHome'), icon: Home, end: true },
    {
      to: '/agents',
      label: t('navAgents'),
      icon: MapPin,
      badge: activeReservation
        ? tr('LOCKED', 'লককৃত')
        : tr(`${openHighAgentsCount} Open`, `${bnNum(openHighAgentsCount)}টি খোলা`),
      badgeTone: activeReservation ? 'sky' : 'neutral',
    },
    { to: '/send', label: t('navSend'), icon: Send, primary: true },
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
    <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:fixed lg:top-3 lg:bottom-3 lg:left-3 rounded-[28px] bg-surface-dark text-ink-inverse shadow-float z-40 select-none overflow-hidden">
      {/* Brand Header */}
      <div className="h-[72px] px-5 flex items-center justify-between">
        <Link to="/" className="rounded-btn focus-visible:outline-white" aria-label="PurposePay home">
          <PurposePayLogo size={36} lang={language} tone="dark" />
        </Link>
        <span className="px-2 py-0.5 rounded-full text-micro font-medium bg-white/10 text-white/80">
          {tr('R1', 'রাউন্ড ১')}
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto" aria-label="Primary Sidebar">
        <p className="px-3 pb-2 text-micro font-medium text-white/60">
          {tr('MFS Trust Architecture', 'এমএফএস আস্থা কাঠামো')}
        </p>
        <ul className="space-y-1">
          {navItems.map(({ to, label, icon: Icon, end, badge, badgeTone, primary }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `group flex items-center justify-between gap-2 min-h-[48px] pl-1.5 pr-3 rounded-full text-body font-medium transition-colors focus-visible:outline-white ${
                    isActive
                      ? 'bg-white/[0.12] text-ink-inverse'
                      : 'text-white/75 hover:text-ink-inverse hover:bg-white/[0.06]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          primary
                            ? 'bg-brand text-ink-inverse shadow-fab'
                            : isActive
                            ? 'bg-white/[0.16] text-ink-inverse'
                            : 'text-white/75 group-hover:text-ink-inverse'
                        }`}
                      >
                        <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                      </span>
                      <span className="truncate">{label}</span>
                    </span>

                    {badge && (
                      <span
                        className={`px-2 py-0.5 text-micro font-medium rounded-full num-tabular flex items-center gap-1 shrink-0 ${
                          badgeTone === 'sky'
                            ? 'bg-positive-soft text-positive'
                            : badgeTone === 'purpose'
                            ? 'bg-brand text-ink'
                            : 'bg-white/10 text-white/80'
                        }`}
                      >
                        {badgeTone === 'sky' && <Clock className="w-2.5 h-2.5" aria-hidden="true" />}
                        {badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Quick Dual-Wallet Snapshot — dark summary card treatment */}
      <div className="p-3 space-y-2">
        <div className="p-4 rounded-stat bg-surface-dark-2 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-micro font-medium text-white/60">
              {tr('Dual-Wallet Snapshot', 'ডুয়াল-ওয়ালেট সংক্ষেপ')}
            </span>
            <Link
              to="/ledger"
              className="text-micro font-medium text-brand hover:underline inline-flex items-center gap-0.5 rounded focus-visible:outline-white"
            >
              {tr('Audit', 'অডিট')} <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-caption text-white/70">{tr('Personal', 'পার্সোনাল')}</span>
              <span className="text-caption font-semibold text-ink-inverse num-tabular">
                {fmtBDT(user.personalBalance)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-caption text-white/70">{tr('Held Vault', 'জমা ভল্ট')}</span>
              <span className="text-caption font-semibold text-brand num-tabular">
                {fmtBDT(flagshipCampaign.heldBalance)}
              </span>
            </div>
          </div>

          <div className="pt-1">
            <div className="flex justify-between text-micro text-white/60 mb-1.5 num-tabular">
              <span>{tr('Rahim Goal', 'রহিম তহবিল লক্ষ্য')}</span>
              <span className="text-white/85">
                {fmtBDT(flagshipCampaign.totalCollected)} / {tr('৳1L', '৳১ লক্ষ')}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-brand-progress transition-all duration-500"
                style={{ width: `${flagshipCampaign.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="px-2 py-1 flex items-center justify-between text-micro text-white/60">
          <span className="inline-flex items-center gap-1.5 truncate">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{tr('Aethermind 2026', 'ইথারমাইন্ড ২০২৬')}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-positive-soft" />
            {tr('Static Sim', 'স্ট্যাটিক ডেমো')}
          </span>
        </div>
      </div>
    </aside>
  );
}
