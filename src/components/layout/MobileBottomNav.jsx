import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, MapPin, Send, HeartHandshake, FileSpreadsheet } from 'lucide-react';
import { usePurposePay } from '../../context/PurposePayContext';

/* Floating dark pill nav with the orange circular primary action (design: bottom of every frame). */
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
    { to: '/campaigns', label: language === 'bn' ? 'ক্যাম্পেইন' : 'Campaigns', icon: HeartHandshake },
    { to: '/ledger', label: language === 'bn' ? 'লেজার' : 'Ledger', icon: FileSpreadsheet },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-4 inset-x-4 z-40 mx-auto max-w-[340px] h-16 px-2 rounded-full bg-surface-dark-2 shadow-float"
    >
      <ul className="h-full flex items-center justify-between">
        {items.map(({ to, label, icon: Icon, end, primary, dot }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              title={label}
              className={({ isActive }) =>
                `relative flex items-center justify-center rounded-full transition-colors focus-visible:outline-white ${
                  primary
                    ? `w-[52px] h-[52px] bg-brand text-ink-inverse shadow-fab hover:bg-brand-hover ${
                        isActive ? 'ring-2 ring-white/80' : ''
                      }`
                    : isActive
                    ? 'w-12 h-12 bg-white/[0.16] text-ink-inverse'
                    : 'w-12 h-12 text-white/70 hover:text-ink-inverse hover:bg-white/[0.08]'
                }`
              }
            >
              <Icon className={primary ? 'w-6 h-6' : 'w-5 h-5'} strokeWidth={primary ? 2.25 : 2} aria-hidden="true" />
              <span className="sr-only">{label}</span>
              {dot && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-brand ring-2 ring-surface-dark-2" />
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
