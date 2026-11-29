import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Send, Banknote, MapPin } from 'lucide-react';
import Card from '../common/Card';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Hero Personal Balance Card:
 * - Answers "How much can I spend?" and "What can I do next?" immediately on load.
 * - Solid graphite surface, crisp tabular BDT amount, Hide/Show toggle, and Send money, Cash out, Find an agent actions.
 */
export default function WalletBalanceCard({ user }) {
  const { tr, fmtBDT } = usePurposePay();
  const [hidden, setHidden] = useState(false);

  return (
    <Card tone="dark" padding="p-5 sm:p-6" className="w-full flex flex-col justify-between gap-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-caption text-[#A1A1A6] font-medium">
            {tr('Available to spend', 'ব্যবহারযোগ্য ব্যালেন্স')}
          </p>

          <div className="mt-1.5 grid items-center min-h-[44px]">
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

          <p className="text-micro text-[#85858B] num-tabular mt-1">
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
          className="press-scale inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-3 rounded-btn bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.08] text-caption font-medium text-ink-inverse shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          {hidden ? (
            <Eye className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <EyeOff className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          )}
          <span>{hidden ? tr('Show', 'দেখান') : tr('Hide', 'লুকান')}</span>
        </button>
      </div>

      {/* Primary Actions Directly Below: Send money, Cash out, Find an agent */}
      <div className="pt-4 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-2">
        <Link
          to="/send"
          className="press-scale min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-btn bg-brand hover:bg-brand-hover text-white font-medium text-caption sm:text-body inline-flex items-center justify-center gap-2 text-center leading-snug focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <Send className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{tr('Send money', 'টাকা পাঠান')}</span>
        </Link>

        <Link
          to="/agents?cashout=1"
          className="press-scale min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-btn bg-surface-card hover:bg-surface-sunken text-ink font-medium text-caption sm:text-body inline-flex items-center justify-center gap-2 text-center leading-snug focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <Banknote className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{tr('Cash out', 'ক্যাশ আউট')}</span>
        </Link>

        <Link
          to="/agents"
          className="press-scale min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-btn bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.08] text-ink-inverse font-medium text-caption sm:text-body inline-flex items-center justify-center gap-2 text-center leading-snug focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{tr('Find an agent', 'এজেন্ট খুঁজুন')}</span>
        </Link>
      </div>
    </Card>
  );
}
