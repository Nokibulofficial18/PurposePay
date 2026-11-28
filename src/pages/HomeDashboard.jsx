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

/* Chart colours per design spec §3.12 (ESTIMATED, pixel-sampled) */
const CHART_PERSONAL = '#1E1E1E';
const CHART_PURPOSE = '#FE754D';
const CHART_GRID = 'rgba(30,30,30,0.08)';
const CHART_TICK = '#6B6B6B';

function CustomFlowTooltip({ active, payload, label, fmtBDT }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="p-3.5 rounded-row bg-surface-card shadow-raised text-caption text-ink space-y-1.5">
      <p className="font-semibold text-ink border-b border-line pb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-5 num-tabular">
          <span className="flex items-center gap-1.5 text-ink-muted">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: entry.dataKey === 'personal' ? CHART_PERSONAL : CHART_PURPOSE,
              }}
            />
            {entry.name}:
          </span>
          <span className="font-semibold text-ink">{fmtBDT(entry.value)}</span>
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
      accent: 'bg-brand-soft text-brand-ink',
      tag: tr('Core', 'মূল ফিচার'),
    },
    {
      label: t('actionReserve'),
      sub: tr('Lock 15-min cash float with QR', 'কিউআর কোডসহ ১৫ মিনিট ক্যাশ লক'),
      icon: Banknote,
      to: '/agents?reserve=1',
      accent: 'bg-surface-sunken text-ink',
      tag: tr('15m Hold', '১৫মি. লক'),
    },
    {
      label: t('actionAgents'),
      sub: tr('Safe liquidity bands in Dhaka', 'ঢাকায় নিরাপদ ক্যাশ তারল্য ব্যান্ড'),
      icon: MapPin,
      to: '/agents',
      accent: 'bg-positive-soft text-positive',
      tag: tr('8 Nearby', '৮টি কাছে'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Personalized Executive Greeting & Quick Judge Tour (page intro on the orange band) */}
      <div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-body text-ink/80">{t('welcomeBack')}</span>
              <h1 className="text-title-lg text-ink">
                {tr(user.name, user.nameBn)}
              </h1>
              <Badge variant="emerald" icon={<ShieldCheck className="w-3 h-3" aria-hidden="true" />}>
                {tr(user.tier, user.tierBn)}
              </Badge>
            </div>
            <p className="text-body text-ink/80 mt-1.5 max-w-2xl">
              {tr(
                'Experience layer over licensed Bangladesh MFS rails — solving wasted cash-out walks and opaque personal-number fundraising.',
                'বাংলাদেশের লাইসেন্সপ্রাপ্ত এমএফএস প্ল্যাটফর্মের ওপর নির্মিত আস্থা স্তর — ক্যাশ-আউটে বৃথা হাঁটাহাঁটি ও ব্যক্তিগত নম্বরে অস্বচ্ছ অনুদান সমস্যার সমাধান।'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap lg:shrink-0">
            <button
              type="button"
              onClick={() => setIsNotificationOpen(true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-white/30 hover:bg-white/45 text-caption font-medium text-ink whitespace-nowrap transition-colors"
            >
              <BellRing className="w-4 h-4" aria-hidden="true" />
              <span>{tr('Preview Rich Send Alert', 'রিচ সেন্ড অ্যালার্ট দেখুন')}</span>
            </button>

            <Link
              to="/ledger"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-white/30 hover:bg-white/45 text-caption font-medium text-ink whitespace-nowrap transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
              <span>{tr('Public Audit', 'পাবলিক অডিট')}</span>
            </Link>
          </div>
        </div>

        {/* Interactive 3-Step Judge Walkthrough Strip */}
        <Card
          padding="p-3 sm:px-4"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 text-caption"
        >
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            <Sparkles className="w-4 h-4 text-brand-ink" aria-hidden="true" />
            <span>{tr('Interactive Judge Flow:', 'বিচারকদের জন্য দ্রুত ডেমো ধাপ:')}</span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/agents"
              className="inline-flex items-center min-h-[44px] px-3.5 rounded-full bg-surface-sunken hover:bg-brand-soft text-ink font-medium transition-colors"
            >
              {tr('1. Filter ≥৳10k & Reserve Cash →', '১. ≥৳১০হা. ফিল্টার ও ক্যাশ রিজার্ভ →')}
            </Link>
            <Link
              to="/send"
              className="inline-flex items-center min-h-[44px] px-3.5 rounded-full bg-surface-sunken hover:bg-brand-soft text-ink font-medium transition-colors"
            >
              {tr('2. Route ৳2,000 to Purpose Vault →', '২. পারপাস ভল্টে ৳২,০০০ পাঠান →')}
            </Link>
            <Link
              to="/ledger"
              className="inline-flex items-center min-h-[44px] px-3.5 rounded-full bg-surface-sunken hover:bg-brand-soft text-ink font-medium transition-colors"
            >
              {tr('3. Verify Live Ledger Entry →', '৩. লাইভ লেজার এন্ট্রি যাচাই →')}
            </Link>
          </div>
        </Card>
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
            className="group block rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <Card interactive padding="p-4" className="h-full flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${accent}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <p className="text-body font-medium text-ink">{label}</p>
                    <span className="hidden xl:inline-block whitespace-nowrap text-micro font-medium px-2 py-0.5 rounded-full bg-surface-sunken text-ink-muted">
                      {tag}
                    </span>
                  </div>
                  <p className="text-caption text-ink-muted truncate mt-0.5">{sub}</p>
                </div>
              </div>
              <ArrowRight
                className="w-4 h-4 text-ink group-hover:translate-x-0.5 transition-transform shrink-0"
                aria-hidden="true"
              />
            </Card>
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
                  <TrendingUp className="w-4 h-4 text-brand-ink" aria-hidden="true" />
                  <h2 className="text-title text-ink">
                    {t('cashflowTitle')}
                  </h2>
                </div>
                <p className="text-caption text-ink-muted mt-0.5">
                  {tr(
                    'Segregated volume across Personal transfers vs. Purpose Ledger contributions',
                    'ব্যক্তিগত লেনদেন বনাম পারপাস লেজার অনুদানের পৃথককৃত প্রবাহ'
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-caption num-tabular">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-sunken text-ink-muted">
                  <span className="w-2 h-2 rounded-full bg-ink" />
                  {tr('Personal:', 'পার্সোনাল:')}{' '}
                  <strong className="font-semibold text-ink">{fmtBDT(flowTotals.personal)}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-sunken text-ink-muted">
                  <span className="w-2 h-2 rounded-full bg-brand" />
                  {tr('Purpose:', 'পারপাস:')}{' '}
                  <strong className="font-semibold text-brand-ink">{fmtBDT(flowTotals.purpose)}</strong>
                </span>
              </div>
            </div>

            <div className="mt-5 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={localizedChartData} barGap={5}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={CHART_GRID}
                  />
                  <XAxis
                    dataKey="displayDay"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: CHART_TICK, fontSize: 11, fontWeight: 500 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={52}
                    tick={{ fill: CHART_TICK, fontSize: 11 }}
                    tickFormatter={(v) =>
                      isBn ? `৳${bnNum(Math.round(v / 1000))}হা.` : `৳${Math.round(v / 1000)}k`
                    }
                  />
                  <Tooltip
                    content={<CustomFlowTooltip fmtBDT={fmtBDT} />}
                    cursor={{ fill: 'rgba(30,30,30,0.04)' }}
                  />
                  <Bar
                    dataKey="personal"
                    name={tr('Personal Flow', 'পার্সোনাল প্রবাহ')}
                    fill={CHART_PERSONAL}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="purpose"
                    name={tr('Purpose Flow', 'পারপাস প্রবাহ')}
                    fill={CHART_PURPOSE}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2 text-caption text-ink-muted">
            <span>
              {tr(
                '100% of Purpose flows carry verifiable receipt hashes on the Public Ledger.',
                'পারপাস ওয়ালেটের ১০০% লেনদেন যাচাইযোগ্য রসিদ হ্যাশসহ পাবলিক লেজারে সংরক্ষিত।'
              )}
            </span>
            <Link to="/ledger" className="font-medium text-brand-ink hover:underline">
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

      {/* Recent Transactions List (Friends-style white rows on cream) */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-title text-ink">{t('recentTransactions')}</h2>
            <p className="text-caption text-ink-muted mt-0.5">
              {tr(
                'Click any row to inspect its authenticated In-App Payment Voucher',
                'যেকোনো লেনদেনে ক্লিক করে অফিশিয়াল ইন-অ্যাপ পেমেন্ট ভাউচার দেখুন'
              )}
            </p>
          </div>
          <Link
            to="/profile"
            className="text-caption font-medium text-brand-ink hover:underline inline-flex items-center gap-1"
          >
            <span>
              {tr(
                `Full History (${transactions.length})`,
                `সম্পূর্ণ ইতিহাস (${bnNum(transactions.length)}টি)`
              )}
            </span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {transactions.slice(0, 5).map((txn) => (
            <TransactionRow
              key={txn.id}
              transaction={txn}
              onSelect={(selected) => setActiveReceiptModal(selected)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
