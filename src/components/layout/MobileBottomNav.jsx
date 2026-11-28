import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, MapPin, Send, HeartHandshake, FileSpreadsheet } from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Ergonomic thumb-zone mobile navigation:
 * - Respects iOS/Android bottom home-indicator safe area (bottom-safe-nav).
 * - Pairs icons with crisp 10.5px labels so every destination is unmistakable on phones.
 * - Center orange Send button stands out as the primary thumb action.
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
    { to: '/send', label: language === 'bn' ? 'পাঠান' : 'Send', icon: Send, primary: true },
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
      className="lg:hidden fixed bottom-safe-nav inset-x-3 z-40 mx-auto max-w-[392px] h-[64px] px-1.5 rounded-full bg-surface-dark-2/95 backdrop-blur-md shadow-float"
    >
      <ul className="h-full grid grid-cols-5 items-center">
        {items.map(({ to, label, icon: Icon, end, primary, dot }) => (
          <li key={to} className="flex justify-center">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                primary
                  ? `press-scale relative flex flex-col items-center justify-center w-[52px] h-[52px] rounded-full bg-brand text-ink shadow-fab hover:bg-brand-hover focus-visible:outline-white ${
                      isActive ? 'ring-2 ring-white/90' : ''
                    }`
                  : `press-scale relative flex flex-col items-center justify-center min-w-[56px] h-[50px] px-1.5 rounded-full transition-colors focus-visible:outline-white ${
                      isActive
                        ? 'bg-white/[0.15] text-ink-inverse'
                        : 'text-white/70 hover:text-ink-inverse'
                    }`
              }
            >
              <Icon
                className={primary ? 'w-5 h-5' : 'w-[18px] h-[18px]'}
                strokeWidth={primary ? 2.3 : 2}
                aria-hidden="true"
              />
              <span
                className={`mt-0.5 text-[10.5px] leading-tight font-medium truncate max-w-[64px] ${
                  primary ? 'font-semibold text-ink' : ''
                }`}
              >
                {label}
              </span>
              {dot && (
                <span className="absolute top-1.5 right-2.5 w-2.5 h-2.5 rounded-full bg-brand ring-2 ring-surface-dark-2" />
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
