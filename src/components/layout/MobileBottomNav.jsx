import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, MapPin, Send, HeartHandshake, FileSpreadsheet } from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Quiet Graphite Mobile Bottom Navigation:
 * - 44px+ touch targets for every tab, 16px line icons, sentence-case labels.
 * - Respects bottom safe area without oversized floating shadows or glowing FABs.
 */
export default function MobileBottomNav() {
  const { language, activeReservation } = usePurposePay();

  const items = [
    { to: '/', label: language === 'bn' ? 'হোম' : 'Home', icon: Home, end: true },
    {
      to: '/agents',
      label: language === 'bn' ? 'এজেন্ট' : 'Agents',
      icon: MapPin,
      dot: Boolean(activeReservation),
    },
    { to: '/send', label: language === 'bn' ? 'পাঠান' : 'Send', icon: Send },
    {
      to: '/campaigns',
      label: language === 'bn' ? 'ক্যাম্পেইন' : 'Campaigns',
      icon: HeartHandshake,
    },
    { to: '/ledger', label: language === 'bn' ? 'লেজার' : 'Ledger', icon: FileSpreadsheet },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-dark border-t border-white/[0.08] pb-[env(safe-area-inset-bottom,0px)]"
    >
      <ul className="h-[60px] px-2 grid grid-cols-5 items-center max-w-lg mx-auto">
        {items.map(({ to, label, icon: Icon, end, dot }) => (
          <li key={to} className="flex justify-center">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `press-scale relative flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-1.5 rounded-btn transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                  isActive
                    ? 'bg-[#232325] text-[#EDEDED] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'text-[#85858B] hover:text-[#EDEDED]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-4 h-4 ${isActive ? 'text-brand-mid' : ''}`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className="mt-1 text-[11px] leading-tight font-medium truncate max-w-[64px]">
                    {label}
                  </span>
                  {dot && (
                    <span className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-brand" />
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
