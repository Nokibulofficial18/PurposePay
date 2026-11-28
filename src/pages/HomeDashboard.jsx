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
import { formatBDT } from '../utils/formatters';

function CustomFlowTooltip({ active, payload, label }) {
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
          <span className="font-bold text-ink-primary">{formatBDT(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function HomeDashboard() {
  const navigate = useNavigate();
  const {
    t,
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

  const actionDock = [
    {
      label: t('actionSend'),
      sub: 'Dual-wallet send-time routing',
      icon: Send,
      to: '/send',
      accent: 'from-purpose/30 to-purpose-dark/15 border-purpose/40 text-purpose-light',
      tag: 'Core',
    },
    {
      label: t('actionReserve'),
      sub: 'Lock 15-min cash float with QR',
      icon: Banknote,
      to: '/agents?reserve=1',
      accent: 'from-sky-electric/25 to-blue-600/10 border-sky-electric/40 text-sky-electric',
      tag: '15m Hold',
    },
    {
      label: t('actionAgents'),
      sub: 'Safe liquidity bands in Dhaka',
      icon: MapPin,
      to: '/agents',
      accent: 'from-liquidity-high/25 to-emerald-700/10 border-liquidity-high/40 text-liquidity-high',
      tag: '8 Nearby',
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
                {user.name}
              </h1>
              <Badge variant="emerald" icon={<ShieldCheck className="w-3 h-3" />}>
                {user.tier}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-ink-muted mt-1.5 max-w-2xl">
              Experience layer over licensed Bangladesh MFS rails — solving wasted cash-out walks and opaque personal-number fundraising.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsNotificationOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-canvas/80 hover:bg-card-hover border border-purpose/35 text-xs font-bold text-ink-primary shadow-specular transition-all"
            >
              <BellRing className="w-3.5 h-3.5 text-purpose-light" />
              <span>Preview Rich Send Alert</span>
            </button>

            <Link
              to="/ledger"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-xs font-semibold text-sky-electric transition-all"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Public Audit</span>
            </Link>
          </div>
        </div>

        {/* Interactive 3-Step Judge Walkthrough Strip */}
        <div className="relative z-10 mt-4 pt-3.5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-amber-300/95">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Interactive Judge Flow:</span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/agents"
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-sky-electric/15 border border-white/[0.08] hover:border-sky-electric/35 text-ink-muted hover:text-sky-electric font-medium transition-colors"
            >
              1. Filter ≥৳10k &amp; Reserve Cash →
            </Link>
            <Link
              to="/send"
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-purpose/15 border border-white/[0.08] hover:border-purpose/35 text-ink-muted hover:text-purpose-light font-medium transition-colors"
            >
              2. Route ৳2,000 to Purpose Vault →
            </Link>
            <Link
              to="/ledger"
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-liquidity-high/15 border border-white/[0.08] hover:border-liquidity-high/35 text-ink-muted hover:text-liquidity-high font-medium transition-colors"
            >
              3. Verify Live Ledger Entry →
            </Link>
          </div>
        </div>
      </div>

      {/* Conditional Active 15-Min Cash Reservation Strip */}
      <ActiveReservationBanner />

      {/* Dual Wallet Hero Cards */}
      <section
        aria-label="Dual Wallets"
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
      <section aria-label="Primary Actions" className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {actionDock.map(({ label, sub, icon: Icon, to, accent, tag }) => (
          <Link
            key={label}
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
                  Segregated volume across Personal transfers vs. Purpose Ledger contributions
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs num-tabular">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-canvas/80 border border-white/[0.07] text-ink-muted">
                  <span className="w-2 h-2 rounded-full bg-sky-electric" />
                  Personal: <strong className="text-ink-primary">{formatBDT(flowTotals.personal)}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-canvas/80 border border-white/[0.07] text-ink-muted">
                  <span className="w-2 h-2 rounded-full bg-purpose" />
                  Purpose: <strong className="text-purpose-light">{formatBDT(flowTotals.purpose)}</strong>
                </span>
              </div>
            </div>

            <div className="mt-5 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyFlow} barGap={5}>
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
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={46}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickFormatter={(v) => `৳${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    content={<CustomFlowTooltip />}
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  />
                  <Bar
                    dataKey="personal"
                    name="Personal Flow"
                    fill="url(#personalBarGrad)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="purpose"
                    name="Purpose Flow"
                    fill="url(#purposeBarGrad)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>100% of Purpose flows carry verifiable receipt hashes on the Public Ledger.</span>
            <Link to="/ledger" className="text-purpose-light hover:underline font-semibold">
              Open Audit View →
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
              Click any row to inspect its authenticated In-App Payment Voucher
            </p>
          </div>
          <Link
            to="/profile"
            className="text-xs font-semibold text-sky-electric hover:underline inline-flex items-center gap-1"
          >
            <span>Full History ({transactions.length})</span>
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
