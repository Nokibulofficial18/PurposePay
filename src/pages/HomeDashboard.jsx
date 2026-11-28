import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Send,
  Banknote,
  MapPin,
  ShieldCheck,
  BellRing,
  ArrowRight,
  TrendingUp,
  Sparkles,
  FileSpreadsheet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { usePurposePay } from '../context/PurposePayContext';
import WalletBalanceCard from '../components/wallet/WalletBalanceCard';
import TransactionRow from '../components/wallet/TransactionRow';
import ActiveReservationBanner from '../components/agents/ActiveReservationBanner';
import CampaignProgressCard from '../components/campaigns/CampaignProgressCard';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

function CustomFlowTooltip({ active, payload, label, fmtBDT }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="p-3.5 rounded-2xl bg-[#0F1628]/95 backdrop-blur-md border border-white/15 shadow-2xl text-xs space-y-1.5">
      <p className="font-bold text-ink-primary border-b border-white/[0.08] pb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-5 num-tabular">
          <span className="flex items-center gap-1.5 text-ink-muted">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: entry.dataKey === 'personal' ? '#38BDF8' : '#8B5CF6',
              }}
            />
            {entry.name}:
          </span>
          <span className="font-bold text-ink-primary">{fmtBDT(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function HomeDashboard() {
  const navigate = useNavigate();
  const {
    isBn,
    t,
    tr,
    bnNum,
    fmtBDT,
    user,
    flagshipCampaign,
    transactions,
    weeklyFlow,
    setActiveReceiptModal,
    setIsNotificationOpen,
    setSendPreFill,
  } = usePurposePay();

  const handleQuickDonateToRahim = () => {
    setSendPreFill({
      recipientId: 'rec-nadia',
      walletType: 'PURPOSE',
      campaignId: flagshipCampaign.id,
      suggestedAmount: '2000',
    });
    navigate('/send');
  };

  const flowTotals = useMemo(() => {
    return weeklyFlow.reduce(
      (acc, d) => ({
        personal: acc.personal + d.personal,
        purpose: acc.purpose + d.purpose,
      }),
      { personal: 0, purpose: 0 }
    );
  }, [weeklyFlow]);

  const localizedChartData = useMemo(
    () =>
      weeklyFlow.map((row) => ({
        ...row,
        displayDay: isBn ? row.dayBn || row.day : row.day,
      })),
    [weeklyFlow, isBn]
  );

  const actionDock = [
    {
      label: t('actionSend'),
      sub: tr('Dual-wallet send-time routing', 'ডুয়াল-ওয়ালেট তাৎক্ষণিক রাউটিং'),
      icon: Send,
      to: '/send',
      accent: 'from-purpose/30 to-purpose-dark/15 border-purpose/40 text-purpose-light',
      tag: tr('Core', 'মূল ফিচার'),
    },
    {
      label: t('actionReserve'),
      sub: tr('Lock 15-min cash float with QR', 'কিউআর কোডসহ ১৫ মিনিট ক্যাশ লক'),
      icon: Banknote,
      to: '/agents?reserve=1',
      accent: 'from-sky-electric/25 to-blue-600/10 border-sky-electric/40 text-sky-electric',
      tag: tr('15m Hold', '১৫মি. লক'),
    },
    {
      label: t('actionAgents'),
      sub: tr('Safe liquidity bands in Dhaka', 'ঢাকায় নিরাপদ ক্যাশ তারল্য ব্যান্ড'),
      icon: MapPin,
      to: '/agents',
      accent: 'from-liquidity-high/25 to-emerald-700/10 border-liquidity-high/40 text-liquidity-high',
      tag: tr('8 Nearby', '৮টি কাছে'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Personalized Executive Greeting & Quick Judge Tour */}
      <div className="p-5 sm:p-6 rounded-3xl surface-elevated relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 -top-16 w-56 h-56 rounded-full bg-purpose/10 blur-3xl"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-ink-muted font-medium">{t('welcomeBack')}</span>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink-primary">
                {tr(user.name, user.nameBn)}
              </h1>
              <Badge variant="emerald" icon={<ShieldCheck className="w-3 h-3" />}>
                {tr(user.tier, user.tierBn)}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-ink-muted mt-1.5 max-w-2xl">
              {tr(
                'Experience layer over licensed Bangladesh MFS rails — solving wasted cash-out walks and opaque personal-number fundraising.',
                'বাংলাদেশের লাইসেন্সপ্রাপ্ত এমএফএস প্ল্যাটফর্মের ওপর নির্মিত আস্থা স্তর — ক্যাশ-আউটে বৃথা হাঁটাহাঁটি ও ব্যক্তিগত নম্বরে অস্বচ্ছ অনুদান সমস্যার সমাধান।'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsNotificationOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-canvas/80 hover:bg-card-hover border border-purpose/35 text-xs font-bold text-ink-primary shadow-specular transition-all"
            >
              <BellRing className="w-3.5 h-3.5 text-purpose-light" />
              <span>{tr('Preview Rich Send Alert', 'রিচ সেন্ড অ্যালার্ট দেখুন')}</span>
            </button>

            <Link
              to="/ledger"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-xs font-semibold text-sky-electric transition-all"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{tr('Public Audit', 'পাবলিক অডিট')}</span>
            </Link>
          </div>
        </div>

        {/* Interactive 3-Step Judge Walkthrough Strip */}
        <div className="relative z-10 mt-4 pt-3.5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-amber-300/95">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{tr('Interactive Judge Flow:', 'বিচারকদের জন্য দ্রুত ডেমো ধাপ:')}</span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/agents"
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-sky-electric/15 border border-white/[0.08] hover:border-sky-electric/35 text-ink-muted hover:text-sky-electric font-medium transition-colors"
            >
              {tr('1. Filter ≥৳10k & Reserve Cash →', '১. ≥৳১০হা. ফিল্টার ও ক্যাশ রিজার্ভ →')}
            </Link>
            <Link
              to="/send"
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-purpose/15 border border-white/[0.08] hover:border-purpose/35 text-ink-muted hover:text-purpose-light font-medium transition-colors"
            >
              {tr('2. Route ৳2,000 to Purpose Vault →', '২. পারপাস ভল্টে ৳২,০০০ পাঠান →')}
            </Link>
            <Link
              to="/ledger"
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-liquidity-high/15 border border-white/[0.08] hover:border-liquidity-high/35 text-ink-muted hover:text-liquidity-high font-medium transition-colors"
            >
              {tr('3. Verify Live Ledger Entry →', '৩. লাইভ লেজার এন্ট্রি যাচাই →')}
            </Link>
          </div>
        </div>
      </div>

      {/* Conditional Active 15-Min Cash Reservation Strip */}
      <ActiveReservationBanner />

      {/* Dual Wallet Hero Cards */}
      <section
        aria-label={tr('Dual Wallets', 'ডুয়াল ওয়ালেটসমূহ')}
        className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5"
      >
        <WalletBalanceCard variant="PERSONAL" user={user} />
        <WalletBalanceCard
          variant="PURPOSE"
          user={user}
          campaign={flagshipCampaign}
          onQuickDonate={handleQuickDonateToRahim}
        />
      </section>

      {/* Primary Action Dock */}
      <section
        aria-label={tr('Primary Actions', 'প্রধান কার্যাবলী')}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3.5"
      >
        {actionDock.map(({ label, sub, icon: Icon, to, accent, tag }) => (
          <Link
            key={to}
            to={to}
            className="group p-4 rounded-2xl surface-elevated hover:-translate-y-0.5 hover:border-white/20 transition-all flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-11 h-11 rounded-2xl bg-gradient-to-br border shadow-specular flex items-center justify-center shrink-0 ${accent}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-ink-primary truncate">{label}</p>
                  <span className="hidden xl:inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/[0.05] text-ink-muted border border-white/[0.07]">
                    {tag}
                  </span>
                </div>
                <p className="text-xs text-ink-muted truncate mt-0.5">{sub}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-ink-subtle group-hover:text-ink-primary group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>
        ))}
      </section>

      {/* Analytics + Featured Campaign Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7-Day Cashflow Chart */}
        <Card className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-sky-electric" />
                  <h2 className="text-base font-bold text-ink-primary">
                    {t('cashflowTitle')}
                  </h2>
                </div>
                <p className="text-xs text-ink-muted mt-0.5">
                  {tr(
                    'Segregated volume across Personal transfers vs. Purpose Ledger contributions',
                    'ব্যক্তিগত লেনদেন বনাম পারপাস লেজার অনুদানের পৃথককৃত প্রবাহ'
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs num-tabular">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-canvas/80 border border-white/[0.07] text-ink-muted">
                  <span className="w-2 h-2 rounded-full bg-sky-electric" />
                  {tr('Personal:', 'পার্সোনাল:')}{' '}
                  <strong className="text-ink-primary">{fmtBDT(flowTotals.personal)}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-canvas/80 border border-white/[0.07] text-ink-muted">
                  <span className="w-2 h-2 rounded-full bg-purpose" />
                  {tr('Purpose:', 'পারপাস:')}{' '}
                  <strong className="text-purpose-light">{fmtBDT(flowTotals.purpose)}</strong>
                </span>
              </div>
            </div>

            <div className="mt-5 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={localizedChartData} barGap={5}>
                  <defs>
                    <linearGradient id="personalBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#0284C7" stopOpacity={0.45} />
                    </linearGradient>
                    <linearGradient id="purposeBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A78BFA" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#6D28D9" stopOpacity={0.5} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(255,255,255,0.06)"
                  />
                  <XAxis
                    dataKey="displayDay"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={52}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickFormatter={(v) =>
                      isBn ? `৳${bnNum(Math.round(v / 1000))}হা.` : `৳${Math.round(v / 1000)}k`
                    }
                  />
                  <Tooltip
                    content={<CustomFlowTooltip fmtBDT={fmtBDT} />}
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  />
                  <Bar
                    dataKey="personal"
                    name={tr('Personal Flow', 'পার্সোনাল প্রবাহ')}
                    fill="url(#personalBarGrad)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="purpose"
                    name={tr('Purpose Flow', 'পারপাস প্রবাহ')}
                    fill="url(#purposeBarGrad)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>
              {tr(
                '100% of Purpose flows carry verifiable receipt hashes on the Public Ledger.',
                'পারপাস ওয়ালেটের ১০০% লেনদেন যাচাইযোগ্য রসিদ হ্যাশসহ পাবলিক লেজারে সংরক্ষিত।'
              )}
            </span>
            <Link to="/ledger" className="text-purpose-light hover:underline font-semibold">
              {tr('Open Audit View →', 'অডিট ভিউ খুলুন →')}
            </Link>
          </div>
        </Card>

        {/* Featured Campaign Summary */}
        <div className="lg:col-span-5 flex flex-col">
          <CampaignProgressCard
            campaign={flagshipCampaign}
            onDonate={handleQuickDonateToRahim}
          />
        </div>
      </section>

      {/* Recent Transactions List */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-ink-primary">{t('recentTransactions')}</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              {tr(
                'Click any row to inspect its authenticated In-App Payment Voucher',
                'যেকোনো লেনদেনে ক্লিক করে অফিশিয়াল ইন-অ্যাপ পেমেন্ট ভাউচার দেখুন'
              )}
            </p>
          </div>
          <Link
            to="/profile"
            className="text-xs font-semibold text-sky-electric hover:underline inline-flex items-center gap-1"
          >
            <span>
              {tr(
                `Full History (${transactions.length})`,
                `সম্পূর্ণ ইতিহাস (${bnNum(transactions.length)}টি)`
              )}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-2.5">
          {transactions.slice(0, 5).map((txn) => (
            <TransactionRow
              key={txn.id}
              transaction={txn}
              onSelect={(selected) => setActiveReceiptModal(selected)}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}
