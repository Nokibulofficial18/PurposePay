import React, { useRef, useState, useLayoutEffect, useCallback } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  Send,
  MapPin,
  HeartHandshake,
  FileSpreadsheet,
  History,
  UserCheck,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { PurposePayLogo } from '../../assets/BrandAssets';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Desktop left navigation rail:
 * - Gliding active pill indicator tracks the current route smoothly.
 * - Duplicate wallet snapshot removed so personal balance lives cleanly on Home.
 */
export default function DesktopSidebar() {
  const { pathname } = useLocation();
  const {
    language,
    t,
    tr,
    bnNum,
    agents,
    activeReservation,
  } = usePurposePay();

  const listRef = useRef(null);
  const itemRefs = useRef({});
  const [indicator, setIndicator] = useState({ top: 0, height: 48, ready: false });

  const openAgentsCount = agents.filter(
    (a) => a.isOpen && (a.liquidityBand === 'HIGH' || a.liquidityBand === 'MEDIUM')
  ).length;

  const navItems = [
    { to: '/', label: t('navHome'), icon: Home, end: true },
    { to: '/send', label: t('navSend'), icon: Send, primary: true },
    {
      to: '/agents',
      label: t('navAgents'),
      icon: MapPin,
      badge: activeReservation
        ? tr('Hold', 'হোল্ড')
        : tr(`${openAgentsCount} open`, `${bnNum(openAgentsCount)} খোলা`),
      badgeTone: activeReservation ? 'active' : 'neutral',
    },
    { to: '/campaigns', label: t('navCampaigns'), icon: HeartHandshake },
    { to: '/ledger', label: t('navLedger'), icon: FileSpreadsheet },
    { to: '/activity', label: tr('Activity', 'লেনদেন ইতিহাস'), icon: History },
    { to: '/profile', label: t('navProfile'), icon: UserCheck },
  ];

  const activeKey =
    navItems.find((item) =>
      item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`)
    )?.to || '/';

  const measureActive = useCallback(() => {
    const el = itemRefs.current[activeKey];
    const parent = listRef.current;
    if (!el || !parent) return;
    setIndicator({
      top: el.offsetTop,
      height: el.offsetHeight,
      ready: true,
    });
  }, [activeKey]);

  useLayoutEffect(() => {
    measureActive();
  }, [measureActive, language]);

  useLayoutEffect(() => {
    const parent = listRef.current;
    if (!parent || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => measureActive());
    ro.observe(parent);
    return () => ro.disconnect();
  }, [measureActive]);

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-[256px] lg:fixed lg:top-3 lg:bottom-3 lg:left-3 rounded-[26px] bg-surface-dark text-ink-inverse shadow-float z-40 select-none overflow-hidden">
      {/* Brand Header */}
      <div className="h-[68px] px-5 flex items-center justify-between shrink-0">
        <Link to="/" className="rounded-btn focus-visible:outline-white" aria-label="PurposePay home">
          <PurposePayLogo size={34} lang={language} tone="dark" />
        </Link>
      </div>

      {/* Navigation Links with Gliding Active Indicator */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto" aria-label="Primary Sidebar">
        <ul ref={listRef} className="relative space-y-1">
          {/* Gliding active background pill */}
          <li
            aria-hidden="true"
            style={{
              transform: `translateY(${indicator.top}px)`,
              height: `${indicator.height}px`,
              opacity: indicator.ready ? 1 : 0,
            }}
            className="motion-spatial pointer-events-none absolute inset-x-0 top-0 rounded-2xl bg-white/[0.13] transition-[transform,height,opacity] duration-state ease-out"
          />

          {navItems.map(({ to, label, icon: Icon, end, badge, badgeTone, primary }) => (
            <li
              key={to}
              ref={(node) => {
                if (node) itemRefs.current[to] = node;
              }}
              className="relative z-10"
            >
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `press-scale group flex items-center justify-between gap-2 min-h-[48px] py-1.5 pl-2 pr-3 rounded-2xl text-[15px] font-medium transition-colors focus-visible:outline-white ${
                    isActive
                      ? 'text-ink-inverse font-semibold'
                      : 'text-white/75 hover:text-ink-inverse hover:bg-white/[0.05]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors duration-fast ${
                          primary
                            ? 'bg-brand text-ink shadow-fab'
                            : isActive
                            ? 'bg-white/[0.18] text-ink-inverse'
                            : 'text-white/75 group-hover:text-ink-inverse'
                        }`}
                      >
                        <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                      </span>
                      <span className="leading-snug">{label}</span>
                    </span>

                    {badge && (
                      <span
                        className={`px-2 py-0.5 text-micro font-medium rounded-full num-tabular inline-flex items-center gap-1 shrink-0 ${
                          badgeTone === 'active'
                            ? 'bg-positive-soft text-positive'
                            : 'bg-white/10 text-white/80'
                        }`}
                      >
                        {badgeTone === 'active' && <Clock className="w-3 h-3" aria-hidden="true" />}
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

      {/* Bottom Simulation Disclosure */}
      <div className="px-4 py-3.5 border-t border-white/10 shrink-0">
        <div className="flex items-center justify-between text-micro text-white/60">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-positive-soft" aria-hidden="true" />
            <span>{tr('Simulated MFS prototype', 'সিমুলেটেড এমএফএস প্রোটোটাইপ')}</span>
          </span>
          <span>2026</span>
        </div>
      </div>
    </aside>
  );
}
