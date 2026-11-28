import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Send, Banknote } from 'lucide-react';
import Card from '../common/Card';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Hero Personal Balance Card:
 * - "Your available balance" and current amount are the strongest elements on Home.
 * - Actual balance renders immediately on load (no entrance delay).
 * - Eye toggle crossfades smoothly between real amount and masked state with fixed card geometry.
 * - "Send money" and "Cash out" sit directly below so all three fit above the fold on a 390px phone.
 */
export default function WalletBalanceCard({ user }) {
  const { tr, fmtBDT } = usePurposePay();
  const [hidden, setHidden] = useState(false);

  return (
    <Card tone="dark" padding="p-4 sm:p-6" className="w-full">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-caption sm:text-body text-white/80 font-medium">
            {tr('Your available balance', 'আপনার ব্যবহারযোগ্য ব্যালেন্স')}
          </p>

          {/* Stacked grid cell ensures zero width/height shift during crossfade */}
          <div className="mt-1 grid items-center min-h-[44px] sm:min-h-[50px]">
            <span
              aria-hidden={hidden}
              className={`[grid-area:1/1] hero-balance text-ink-inverse num-tabular transition-opacity duration-state ease-out ${
                hidden ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'
              }`}
            >
              {fmtBDT(user.personalBalance)}
            </span>
            <span
              aria-hidden={!hidden}
              className={`[grid-area:1/1] hero-balance text-ink-inverse num-tabular tracking-wider transition-opacity duration-state ease-out ${
                hidden ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
              }`}
            >
              ৳ ••••••
            </span>
          </div>

          <p className="text-micro sm:text-caption text-white/65 num-tabular mt-0.5">
            {tr('Personal wallet', 'পার্সোনাল ওয়ালেট')} · {user.maskedPhone}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setHidden((prev) => !prev)}
          aria-pressed={hidden}
          aria-label={
            hidden
              ? tr('Show available balance', 'ব্যালেন্স দেখান')
              : tr('Hide available balance', 'ব্যালেন্স লুকান')
          }
          className="press-scale inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white/12 hover:bg-white/20 text-caption font-medium text-ink-inverse shrink-0 focus-visible:outline-white"
        >
          {hidden ? (
            <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{hidden ? tr('Show', 'দেখান') : tr('Hide', 'লুকান')}</span>
        </button>
      </div>

      {/* Primary Actions Directly Below */}
      <div className="mt-4 pt-3.5 border-t border-white/10 grid grid-cols-2 gap-2.5 sm:gap-3">
        <Link
          to="/send"
          className="press-scale min-h-[48px] px-4 py-2.5 rounded-btn bg-brand hover:bg-brand-hover text-ink font-semibold text-body inline-flex items-center justify-center gap-2 text-center leading-snug focus-visible:outline-white"
        >
          <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{tr('Send money', 'টাকা পাঠান')}</span>
        </Link>

        <Link
          to="/agents?cashout=1"
          className="press-scale min-h-[48px] px-4 py-2.5 rounded-btn bg-surface-card hover:bg-surface-sunken text-ink font-semibold text-body inline-flex items-center justify-center gap-2 text-center leading-snug focus-visible:outline-white"
        >
          <Banknote className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{tr('Cash out', 'ক্যাশ আউট')}</span>
        </Link>
      </div>
    </Card>
  );
}
