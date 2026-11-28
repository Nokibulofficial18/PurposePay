import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Send,
  HeartHandshake,
  FileSpreadsheet,
} from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';

export default function MobileBottomNav() {
  const { language, activeReservation } = usePurposePay();

  const items = [
    { to: '/', label: language === 'bn' ? 'হোম' : 'Home', icon: LayoutDashboard, end: true },
    {
      to: '/agents',
      label: language === 'bn' ? 'এজেন্ট' : 'Agents',
      icon: MapPin,
      dot: Boolean(activeReservation),
    },
    { to: '/send', label: language === 'bn' ? 'পাঠান' : 'Send', icon: Send, primary: true },
    { to: '/campaigns', label: language === 'bn' ? 'ক্যাম্পেইন' : 'Campaigns', icon: HeartHandshake },
    { to: '/ledger', label: language === 'bn' ? 'লেজার' : 'Ledger', icon: FileSpreadsheet },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0D1322]/95 backdrop-blur-xl border-t border-white/[0.09] px-2 py-1.5 shadow-[0_-10px_30px_rgba(0,0,0,0.55)]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        {items.map(({ to, label, icon: Icon, end, primary, dot }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
                isActive ? 'text-ink-primary' : 'text-ink-muted hover:text-ink-primary'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`relative flex items-center justify-center transition-all ${
                    primary
                      ? isActive
                        ? 'w-11 h-8 rounded-2xl bg-gradient-to-br from-purpose-light to-purpose-dark text-white shadow-purpose-glow'
                        : 'w-11 h-8 rounded-2xl bg-purpose/20 text-purpose-light border border-purpose/35'
                      : isActive
                      ? 'w-9 h-7 rounded-xl bg-white/[0.09] text-purpose-light'
                      : 'w-9 h-7 rounded-xl'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {dot && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-sky-electric ring-2 ring-[#0D1322] animate-pulse" />
                  )}
                </div>
                <span
                  className={`text-[10px] font-semibold mt-0.5 truncate max-w-[64px] ${
                    isActive ? 'text-white' : ''
                  }`}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
