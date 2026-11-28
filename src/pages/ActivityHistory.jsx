import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, TrendingUp, History, ArrowRight } from 'lucide-react';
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
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import TransactionRow from '../components/wallet/TransactionRow';
import { FlipGroup } from '../components/common/MotionPrimitives';
import { usePrefersReducedMotion } from '../hooks/useMotion';

const CHART_PERSONAL = '#1E1E1E';
const CHART_PURPOSE = '#FE754D';
const CHART_GRID = 'rgba(30,30,30,0.08)';
const CHART_TICK = '#636360';

function CustomFlowTooltip({ active, payload, label, fmtBDT }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="p-3.5 rounded-row bg-surface-card shadow-raised text-caption text-ink space-y-1.5">
      <p className="font-semibold text-ink border-b border-line pb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-5 num-tabular">
          <span className="flex items-center gap-1.5 text-ink-muted">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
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

export default function ActivityHistory() {
  const {
    isBn,
    t,
    tr,
    bnNum,
    fmtBDT,
    transactions,
    weeklyFlow,
    setActiveReceiptModal,
  } = usePurposePay();

  const reducedMotion = usePrefersReducedMotion();
  const [historyFilter, setHistoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [animateChartOnce, setAnimateChartOnce] = useState(!reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setAnimateChartOnce(false);
      return undefined;
    }
    const timer = setTimeout(() => setAnimateChartOnce(false), 900);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((txn) => {
      if (historyFilter === 'PURPOSE' && txn.walletType !== 'PURPOSE') return false;
      if (historyFilter === 'CASH_OUT' && txn.type !== 'CASH_OUT') return false;
      if (
        historyFilter === 'PERSONAL' &&
        (txn.walletType !== 'PERSONAL' || txn.type === 'CASH_OUT')
      ) {
        return false;
      }

      if (q) {
        const hayEn = `${txn.counterparty} ${txn.note} ${txn.txnId} ${
          txn.campaignTitle || ''
        }`.toLowerCase();
        const hayBn = `${txn.counterpartyBn || ''} ${txn.noteBn || ''} ${
          txn.campaignTitleBn || ''
        }`;
        if (!hayEn.includes(q) && !hayBn.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, historyFilter, searchQuery]);

  const flowTotals = useMemo(
    () =>
      weeklyFlow.reduce(
        (acc, d) => ({
          personal: acc.personal + d.personal,
          purpose: acc.purpose + d.purpose,
        }),
        { personal: 0, purpose: 0 }
      ),
    [weeklyFlow]
  );

  const localizedChartData = useMemo(
    () =>
      weeklyFlow.map((row) => ({
        ...row,
        displayDay: isBn ? row.dayBn || row.day : row.day,
      })),
    [weeklyFlow, isBn]
  );

  return (
    <div className="space-y-6 w-full">
      {/* Page Heading */}
      <div data-stage="heading">
        <h1 className="page-heading text-ink">
          {tr('Activity & Spending Insights', 'লেনদেন ইতিহাস ও প্রবাহ বিশ্লেষণ')}
        </h1>
        <p className="text-caption sm:text-body text-ink-muted mt-1">
          {tr(
            'Your chronological transfers, cash-outs, campaign donations, and 7-day flow breakdown.',
            'আপনার ধারাবাহিক লেনদেন, ক্যাশ-আউট, ক্যাম্পেইন অনুদান এবং ৭ দিনের প্রবাহ বিশ্লেষণ।'
          )}
        </p>
      </div>

      {/* Wide-Screen 2-Column Layout: Chronological FLIP List (Left 7) + 7-Day Flow Chart (Right 5) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Filters + Search + Chronological FLIP Transaction List */}
        <div data-stage="primary" className="xl:col-span-7 min-w-0">
          <Card padding="p-4 sm:p-5" className="space-y-4">
            <div className="flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {[
                  {
                    id: 'ALL',
                    label: tr(
                      `All (${transactions.length})`,
                      `সব (${bnNum(transactions.length)})`
                    ),
                  },
                  { id: 'PERSONAL', label: tr('Personal', 'পার্সোনাল') },
                  { id: 'PURPOSE', label: tr('Campaigns', 'ক্যাম্পেইন') },
                  { id: 'CASH_OUT', label: tr('Cash out', 'ক্যাশ আউট') },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHistoryFilter(tab.id)}
                    aria-pressed={historyFilter === tab.id}
                    className={`press-scale shrink-0 min-h-[40px] px-3.5 sm:px-4 py-1.5 rounded-full text-caption font-medium border num-tabular ${
                      historyFilter === tab.id
                        ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                        : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full 2xl:w-64 shrink-0">
                <Search
                  className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tr('Search name or note...', 'নাম বা নোট খুঁজুন...')}
                  aria-label={tr('Search transactions', 'লেনদেন খুঁজুন')}
                  className="w-full min-h-[44px] pl-10 pr-3.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink placeholder:text-ink-muted"
                />
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <EmptyState
                icon={<History className="w-6 h-6" aria-hidden="true" />}
                title={tr('No matching activity', 'কোনো মিলে যাওয়া লেনদেন নেই')}
                description={tr(
                  'Try another filter or clear your search term.',
                  'অন্য একটি ফিল্টার চেষ্টা করুন অথবা সার্চ মুছে ফেলুন।'
                )}
                actionLabel={tr('Show all activity', 'সব লেনদেন দেখান')}
                onAction={() => {
                  setHistoryFilter('ALL');
                  setSearchQuery('');
                }}
              />
            ) : (
              <div className="rounded-row border border-line overflow-hidden">
                <FlipGroup
                  data-testid="activity-flip-list"
                  items={filteredHistory}
                  getKey={(txn) => txn.id}
                  className="divide-y divide-line"
                  renderItem={(txn) => (
                    <TransactionRow
                      transaction={txn}
                      divided
                      onSelect={(selected) => setActiveReceiptModal(selected)}
                    />
                  )}
                />
              </div>
            )}
          </Card>
        </div>

        {/* 7-Day Personal vs. Purpose Chart */}
        <div data-stage="secondary" className="xl:col-span-5 min-w-0">
          <Card padding="p-4 sm:p-6" className="space-y-4">
            <div className="space-y-3">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-brand-ink shrink-0" aria-hidden="true" />
                  <h2 className="text-title text-ink">{t('cashflowTitle')}</h2>
                </div>
                <p className="text-caption text-ink-muted mt-0.5">
                  {tr(
                    'Segregated 7-day activity volume across Personal transfers and Purpose campaign contributions.',
                    'গত ৭ দিনে ব্যক্তিগত লেনদেন ও পারপাস ক্যাম্পেইন অনুদানের পৃথককৃত পরিমাণ।'
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-caption num-tabular">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-sunken text-ink-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-ink shrink-0" aria-hidden="true" />
                  {tr('Personal:', 'পার্সোনাল:')}{' '}
                  <strong className="font-semibold text-ink">{fmtBDT(flowTotals.personal)}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-sunken text-ink-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand shrink-0" aria-hidden="true" />
                  {tr('Campaigns:', 'ক্যাম্পেইন:')}{' '}
                  <strong className="font-semibold text-brand-ink">
                    {fmtBDT(flowTotals.purpose)}
                  </strong>
                </span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={localizedChartData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_GRID} />
                  <XAxis
                    dataKey="displayDay"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: CHART_TICK,
                      fontSize: 13,
                      fontWeight: 500,
                      fontFamily: 'Inter, "Noto Sans Bengali", sans-serif',
                    }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={56}
                    tick={{
                      fill: CHART_TICK,
                      fontSize: 13,
                      fontFamily: 'Inter, "Noto Sans Bengali", sans-serif',
                    }}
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
                    name={tr('Personal flow', 'পার্সোনাল প্রবাহ')}
                    fill={CHART_PERSONAL}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                    isAnimationActive={animateChartOnce && !reducedMotion}
                    animationDuration={560}
                    animationEasing="ease-out"
                  />
                  <Bar
                    dataKey="purpose"
                    name={tr('Campaign flow', 'ক্যাম্পেইন প্রবাহ')}
                    fill={CHART_PURPOSE}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                    isAnimationActive={animateChartOnce && !reducedMotion}
                    animationDuration={560}
                    animationBegin={70}
                    animationEasing="ease-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2 text-caption text-ink-muted">
              <span>
                {tr(
                  'Every campaign donation is also verifiable on the Public Ledger.',
                  'প্রতিটি ক্যাম্পেইন অনুদান পাবলিক লেজারেও যাচাইযোগ্য।'
                )}
              </span>
              <Link
                to="/ledger"
                className="inline-flex items-center gap-1 font-semibold text-brand-ink hover:underline"
              >
                <span>{tr('Open Public Ledger', 'পাবলিক লেজার খুলুন')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
