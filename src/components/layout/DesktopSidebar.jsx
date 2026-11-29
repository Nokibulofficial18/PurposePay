import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Home,
  Send,
  MapPin,
  HeartHandshake,
  FileSpreadsheet,
  History,
  UserCheck,
  Clock,
  BookOpen,
} from 'lucide-react';
import { PurposePayLogo } from '../../assets/BrandAssets';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Quiet Graphite Desktop Navigation Rail:
 * - 34px navigation rows with 2px vertical gaps, 16px line icons (1.5 stroke) aligned in one column.
 * - Quiet raised graphite selected state with hairline top highlight and visible keyboard focus.
 */
export default function DesktopSidebar() {
  const {
    language,
    t,
    tr,
    bnNum,
    agents,
    activeReservation,
    setIsDemoWalkthroughOpen,
  } = usePurposePay();

  const openAgentsCount = agents.filter(
    (a) => a.isOpen && (a.liquidityBand === 'HIGH' || a.liquidityBand === 'MEDIUM')
  ).length;

  const primaryNav = [
    { to: '/', label: t('navHome'), icon: Home, end: true },
    { to: '/send', label: t('navSend'), icon: Send },
    {
      to: '/agents',
      label: t('navAgents'),
      icon: MapPin,
      meta: activeReservation
        ? tr('Hold', 'হোল্ড')
        : tr(`${openAgentsCount} open`, `${bnNum(openAgentsCount)} খোলা`),
      metaActive: Boolean(activeReservation),
    },
    { to: '/activity', label: tr('Activity', 'লেনদেন ইতিহাস'), icon: History },
  ];

  const purposeNav = [
    { to: '/campaigns', label: t('navCampaigns'), icon: HeartHandshake },
    { to: '/ledger', label: t('navLedger'), icon: FileSpreadsheet },
  ];

  const accountNav = [
    { to: '/profile', label: t('navProfile'), icon: UserCheck },
  ];

  const renderGroup = (title, items) => (
    <div className="space-y-2">
      <p className="px-3 text-micro font-medium text-[#85858B]">{title}</p>
      <ul className="space-y-[2px]">
        {items.map(({ to, label, icon: Icon, end, meta, metaActive }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `group flex items-center justify-between gap-2 h-[34px] px-3 rounded-btn text-[14px] transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                  isActive
                    ? 'bg-[#232325] text-[#EDEDED] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'text-[#A1A1A6] hover:text-[#EDEDED] hover:bg-white/[0.04] font-normal'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? 'text-brand-mid'
                          : 'text-[#85858B] group-hover:text-[#A1A1A6]'
                      }`}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span className="truncate leading-snug">{label}</span>
                  </span>

                  {meta && (
                    <span
                      className={`text-micro num-tabular inline-flex items-center gap-1 shrink-0 ${
                        metaActive ? 'text-[#4CC38A] font-medium' : 'text-[#85858B]'
                      }`}
                    >
                      {metaActive && (
                        <Clock className="w-3 h-3" strokeWidth={1.5} aria-hidden="true" />
                      )}
                      {meta}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-[248px] lg:fixed lg:inset-y-0 lg:left-0 bg-surface-dark text-ink-inverse border-r border-white/[0.08] z-40 select-none">
      {/* Brand Mark Header (56px aligned with TopHeader) */}
      <div className="h-14 px-4 flex items-center border-b border-white/[0.08] shrink-0">
        <Link
          to="/"
          className="rounded-btn focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          aria-label="PurposePay home"
        >
          <PurposePayLogo size={28} lang={language} tone="dark" />
        </Link>
      </div>

      {/* Dense, Quiet Navigation Groups (34px rows, 2px gaps, 24px between sections) */}
      <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto" aria-label="Primary Sidebar">
        {renderGroup(tr('Wallet', 'ওয়ালেট'), primaryNav)}
        {renderGroup(tr('Purpose funds', 'পারপাস তহবিল'), purposeNav)}
        {renderGroup(tr('Account', 'অ্যাকাউন্ট'), accountNav)}
      </nav>

      {/* Quiet Walkthrough Shortcut at Bottom */}
      <div className="p-3 border-t border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={() => setIsDemoWalkthroughOpen(true)}
          className="w-full h-[34px] px-3 rounded-btn flex items-center gap-2.5 text-[14px] text-[#A1A1A6] hover:text-[#EDEDED] hover:bg-white/[0.05] transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <BookOpen className="w-4 h-4 text-[#85858B] shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span className="truncate">{tr('Demo walkthrough', 'ডেমো গাইড')}</span>
        </button>
      </div>
    </aside>
  );
}
