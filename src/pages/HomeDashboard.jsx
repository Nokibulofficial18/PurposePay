import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake, ShieldCheck, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { usePurposePay } from '../context/PurposePayContext';
import WalletBalanceCard from '../components/wallet/WalletBalanceCard';
import TransactionRow from '../components/wallet/TransactionRow';
import ActiveReservationBanner from '../components/agents/ActiveReservationBanner';
import Card from '../components/common/Card';
import { FlipGroup } from '../components/common/MotionPrimitives';
import { usePrefersReducedMotion } from '../hooks/useMotion';

function HomeFlowTooltip({ active, payload, label, fmtBDT }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="p-3 rounded-row bg-surface-card shadow-raised text-micro sm:text-caption text-ink space-y-1">
      <p className="font-semibold text-ink border-b border-line pb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 num-tabular">
          <span className="text-ink-muted">{entry.name}:</span>
          <span className="font-semibold text-ink">{fmtBDT(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

/*
 * Dashboard choreographed after 00:00–00:02 of the reference video:
 * 1. Personal Balance & Primary Actions (Send money + Cash out) render immediately on frame 0 with steady balance.
 * 2. Active Campaign summary card reveals next (+45ms) and animates its fundraising progress bar once.
 * 3. Recent Activity list (+85ms, staggered rows) and 7-day Personal vs. Campaign chart (+125ms, bars animated once)
 *    fill the wide desktop workspace cleanly without adding a second spendable balance card.
 */
export default function HomeDashboard() {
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
  } = usePurposePay();

  const reducedMotion = usePrefersReducedMotion();
  const [progressReady, setProgressReady] = useState(reducedMotion);
  const [animateChartOnce, setAnimateChartOnce] = useState(!reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setProgressReady(true);
      setAnimateChartOnce(false);
      return undefined;
    }
    const raf1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => setProgressReady(true));
    });
    const chartTimer = setTimeout(() => setAnimateChartOnce(false), 900);
    return () => {
      cancelAnimationFrame(raf1);
      clearTimeout(chartTimer);
    };
  }, [reducedMotion]);

  const localizedChartData = useMemo(
    () =>
      weeklyFlow.map((row) => ({
        ...row,
        displayDay: isBn ? row.dayBn || row.day : row.day,
      })),
    [weeklyFlow, isBn]
  );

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

  const recentTxns = useMemo(() => transactions.slice(0, 5), [transactions]);

  return (
    <div className="space-y-6 w-full">
      {/* Row 1: Immediate Personal Balance Hero + Secondary Active Campaign Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* 1. Primary Hero: Personal Balance + Send Money & Cash Out (revealed immediately, zero delay) */}
        <section
          aria-label={tr(
            'Personal balance and primary actions',
            'ব্যক্তিগত ব্যালেন্স ও প্রধান কাজ'
          )}
          className="xl:col-span-7 flex"
        >
          <WalletBalanceCard user={user} />
        </section>

        {/* 2. Secondary Summary: Active Campaign (never styled as a spendable wallet) */}
        {flagshipCampaign && (
          <section
            data-stage="controls"
            aria-label={tr('Active campaign summary', 'সক্রিয় ক্যাম্পেইন সংক্ষেপ')}
            className="xl:col-span-5 flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 mb-2 xl:sr-only">
              <h2 className="text-title text-ink">
                {tr('Active campaign', 'সক্রিয় ক্যাম্পেইন')}
              </h2>
            </div>

            <Card padding="p-4 sm:p-5" className="flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-micro font-semibold uppercase tracking-wide text-brand-ink bg-brand-soft px-2.5 py-1 rounded-full">
                    <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {tr('Active campaign', 'সক্রিয় ক্যাম্পেইন')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-micro font-medium text-positive">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {tr('2-of-3 guardian vault', '২/৩ অভিভাবক ভল্ট')}
                  </span>
                </div>

                <div>
                  <h3 className="text-card-title sm:text-title text-ink leading-snug">
                    {tr(flagshipCampaign.title, flagshipCampaign.titleBn)}
                  </h3>
                  <p className="text-caption sm:text-body text-ink font-medium num-tabular mt-1">
                    {isBn ? (
                      <>
                        {fmtBDT(flagshipCampaign.goalAmount)} লক্ষ্যের মধ্যে{' '}
                        <strong className="font-semibold text-positive">
                          {fmtBDT(flagshipCampaign.totalCollected)} সংগৃহীত
                        </strong>
                      </>
                    ) : (
                      <>
                        <strong className="font-semibold text-positive">
                          {fmtBDT(flagshipCampaign.totalCollected)} raised
                        </strong>{' '}
                        of {fmtBDT(flagshipCampaign.goalAmount)}
                      </>
                    )}
                  </p>
                </div>

                {/* Progress bar animates once on entry */}
                <div className="space-y-1.5">
                  <div className="w-full h-2.5 rounded-full bg-surface-sunken overflow-hidden">
                    <div
                      className="motion-spatial h-full rounded-full bg-brand-progress transition-[width] duration-[520ms] ease-out"
                      style={{
                        width: progressReady ? `${flagshipCampaign.progressPercent}%` : '0%',
                      }}
                    />
                  </div>
                  <p className="text-micro sm:text-caption text-ink-muted num-tabular">
                    {tr(
                      `${flagshipCampaign.donorsCount} donors · ${fmtBDT(
                        flagshipCampaign.totalOutflow
                      )} spent with proof`,
                      `${bnNum(flagshipCampaign.donorsCount)} জন দাতা · প্রমাণসহ ব্যয় ${fmtBDT(
                        flagshipCampaign.totalOutflow
                      )}`
                    )}
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <Link
                  to={`/campaigns/${flagshipCampaign.id}`}
                  className="press-scale w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-btn bg-surface-ink hover:bg-surface-dark-3 text-ink-inverse text-caption sm:text-body font-medium inline-flex items-center justify-center gap-2"
                >
                  <span>{tr('View campaign', 'ক্যাম্পেইন দেখুন')}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          </section>
        )}
      </div>

      {/* Confirmed Cash Reservation Hold Banner (rendered ONLY after reservation succeeds) */}
      <ActiveReservationBanner />

      {/* Row 2: Chronological Recent Activity + 7-Day Segregated Flow Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* 3. Chronological Recent Activity List */}
        <section
          data-stage="primary"
          aria-label={t('recentTransactions')}
          className="xl:col-span-7 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-title text-ink">{t('recentTransactions')}</h2>
            <Link
              to="/activity"
              className="press-scale inline-flex items-center gap-1 min-h-[40px] px-2 rounded-btn text-caption font-semibold text-brand-ink hover:underline"
            >
              <span>{tr('See all activity', 'সব লেনদেন দেখুন')}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <Card padding="p-0" className="overflow-hidden">
            <FlipGroup
              items={recentTxns}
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
          </Card>
        </section>

        {/* 4. Compact 7-Day Personal vs. Campaign Flow Card (chart bars animate once like reference video) */}
        <section
          data-stage="secondary"
          aria-label={t('cashflowTitle')}
          className="xl:col-span-5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-title text-ink">{t('cashflowTitle')}</h2>
            <Link
              to="/activity"
              className="press-scale inline-flex items-center gap-1 min-h-[40px] px-2 rounded-btn text-caption font-semibold text-ink-muted hover:text-ink"
            >
              <span>{tr('Insights', 'বিশ্লেষণ')}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          <Card padding="p-4 sm:p-5" className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-micro sm:text-caption num-tabular">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-sunken text-ink-muted">
                <span className="w-2 h-2 rounded-full bg-ink shrink-0" aria-hidden="true" />
                {tr('Personal:', 'পার্সোনাল:')}{' '}
                <strong className="font-semibold text-ink">{fmtBDT(flowTotals.personal)}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-soft text-brand-ink">
                <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {tr('Campaigns:', 'ক্যাম্পেইন:')}{' '}
                <strong className="font-semibold">{fmtBDT(flowTotals.purpose)}</strong>
              </span>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={localizedChartData} barGap={5}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(30,30,30,0.08)" />
                  <XAxis
                    dataKey="displayDay"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#636360',
                      fontSize: 12,
                      fontWeight: 500,
                      fontFamily: 'Inter, "Noto Sans Bengali", sans-serif',
                    }}
                  />
                  <Tooltip
                    content={<HomeFlowTooltip fmtBDT={fmtBDT} />}
                    cursor={{ fill: 'rgba(30,30,30,0.04)' }}
                  />
                  <Bar
                    dataKey="personal"
                    name={tr('Personal flow', 'পার্সোনাল প্রবাহ')}
                    fill="#1E1E1E"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={20}
                    isAnimationActive={animateChartOnce && !reducedMotion}
                    animationDuration={560}
                    animationEasing="ease-out"
                  />
                  <Bar
                    dataKey="purpose"
                    name={tr('Campaign flow', 'ক্যাম্পেইন প্রবাহ')}
                    fill="#FE754D"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={20}
                    isAnimationActive={animateChartOnce && !reducedMotion}
                    animationDuration={560}
                    animationBegin={70}
                    animationEasing="ease-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
