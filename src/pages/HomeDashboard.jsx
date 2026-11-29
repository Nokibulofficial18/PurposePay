import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake, ShieldCheck } from 'lucide-react';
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
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { FlipGroup } from '../components/common/MotionPrimitives';
import { usePrefersReducedMotion } from '../hooks/useMotion';

const CHART_PERSONAL = '#27272A';
const CHART_PURPOSE = '#EA5E2C';

function HomeFlowTooltip({ active, payload, label, fmtBDT }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="p-3 rounded-row bg-surface-card border border-line-strong shadow-raised text-caption text-ink space-y-1">
      <p className="font-medium text-ink border-b border-line pb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 num-tabular">
          <span className="inline-flex items-center gap-1.5 text-ink-muted">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: entry.dataKey === 'purpose' ? CHART_PURPOSE : CHART_PERSONAL,
              }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-ink">{fmtBDT(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

/*
 * Dashboard:
 * 1. Top row answers "How much can I spend?" (Personal Balance + Send money, Cash out, Find an agent)
 *    alongside a clearly separate Active Purpose Fund summary (labeled non-spendable campaign money).
 * 2. Asymmetric desktop grid below: wider 7-day money-flow chart (7 cols, orange Purpose vs. graphite Personal,
 *    animated once on entry) and narrower recent activity list (5 cols).
 * 3. Mobile reading order: Balance & actions → Active campaign → Recent activity → 7-day chart.
 */
export default function HomeDashboard() {
  const {
    isBn,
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
      {/* Quiet Context Heading (no greeting headline / emoji) */}
      <div data-stage="heading" className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="page-heading text-ink">{tr('Overview', 'সংক্ষিপ্ত চিত্র')}</h1>
          <p className="text-caption text-ink-muted mt-0.5">
            {tr(
              `${user.name} · Personal wallet and active campaign funds`,
              `${user.nameBn || user.name} · পার্সোনাল ওয়ালেট ও সক্রিয় ক্যাম্পেইন তহবিল`
            )}
          </p>
        </div>
      </div>

      {/* Row 1: Personal Balance Hero (Left 7) + Separate Active Purpose Fund Summary (Right 5) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <section
          aria-label={tr('Personal balance and primary actions', 'ব্যক্তিগত ব্যালেন্স ও প্রধান কাজ')}
          className="xl:col-span-7 flex"
        >
          <WalletBalanceCard user={user} />
        </section>

        {flagshipCampaign && (
          <section
            data-stage="controls"
            aria-label={tr('Active purpose fund summary', 'সক্রিয় পারপাস তহবিল সংক্ষেপ')}
            className="xl:col-span-5 flex"
          >
            <Card padding="p-5" className="w-full flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant="purpose"
                    icon={<HeartHandshake className="w-3.5 h-3.5" strokeWidth={1.5} />}
                  >
                    {tr('Campaign money · Not spendable', 'ক্যাম্পেইন অর্থ · ব্যয়যোগ্য নয়')}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-micro text-positive font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    {tr('2-of-3 guardians', '২/৩ অভিভাবক')}
                  </span>
                </div>

                <div>
                  <h2 className="text-title text-ink leading-snug">
                    {tr(flagshipCampaign.title, flagshipCampaign.titleBn)}
                  </h2>
                  <p className="text-body text-ink num-tabular mt-1">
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

                <div className="space-y-1.5">
                  <div className="w-full h-2 rounded-full bg-surface-sunken overflow-hidden">
                    <div
                      className="motion-spatial h-full rounded-full bg-brand transition-[width] duration-[500ms] ease-out"
                      style={{
                        width: progressReady ? `${flagshipCampaign.progressPercent}%` : '0%',
                      }}
                    />
                  </div>
                  <p className="text-micro text-ink-muted num-tabular">
                    {tr(
                      `${flagshipCampaign.donorsCount} donors · ${fmtBDT(
                        flagshipCampaign.totalOutflow
                      )} spent · ${fmtBDT(flagshipCampaign.heldBalance)} remaining`,
                      `${bnNum(flagshipCampaign.donorsCount)} জন দাতা · ${fmtBDT(
                        flagshipCampaign.totalOutflow
                      )} ব্যয় · ${fmtBDT(flagshipCampaign.heldBalance)} অবশিষ্ট`
                    )}
                  </p>
                </div>
              </div>

              <div>
                <Link
                  to={`/campaigns/${flagshipCampaign.id}`}
                  className="press-scale w-full sm:w-auto min-h-[44px] sm:min-h-[36px] px-4 py-2 rounded-btn bg-surface-card hover:bg-surface-sunken border border-line-strong text-ink text-caption font-medium inline-flex items-center justify-center gap-2"
                >
                  <span>{tr('View campaign', 'ক্যাম্পেইন দেখুন')}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
            </Card>
          </section>
        )}
      </div>

      {/* Confirmed Cash Reservation Hold Banner (rendered ONLY when an active/expired hold exists) */}
      <ActiveReservationBanner />

      {/* Row 2: Asymmetric Grid — Desktop: Wider 7-Day Money-Flow Chart (Left 7) + Narrower Recent Activity (Right 5)
          Mobile: Recent Activity (order-1) renders BEFORE 7-Day Chart (order-2) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Expressive Color Moment: 7-Day Money-Flow Chart (Wider Left on Desktop, Below Activity on Mobile) */}
        <section
          data-stage="primary"
          aria-label={tr('Seven-day money flow', '৭ দিনের অর্থ প্রবাহ')}
          className="order-2 xl:order-1 xl:col-span-7 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-title text-ink">
                {tr('Seven-day money flow', '৭ দিনের অর্থ প্রবাহ')}
              </h2>
              <p className="text-caption text-ink-muted">
                {tr(
                  'Personal transfers compared with segregated Purpose campaign contributions',
                  'ব্যক্তিগত লেনদেন বনাম পৃথক পারপাস ক্যাম্পেইন অনুদান'
                )}
              </p>
            </div>
            <Link
              to="/activity"
              className="press-scale inline-flex items-center gap-1 min-h-[36px] px-2 rounded-btn text-caption font-medium text-ink-muted hover:text-ink"
            >
              <span>{tr('Full statement', 'পূর্ণ বিবরণী')}</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <Card padding="p-5" className="space-y-4">
            {/* Direct Series Labels with 7-Day Totals */}
            <div className="flex flex-wrap items-center gap-4 text-caption num-tabular">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-[3px] bg-[#EA5E2C] shrink-0" aria-hidden="true" />
                <span className="text-ink-muted">{tr('Purpose', 'পারপাস')}</span>
                <strong className="font-semibold text-brand-ink">
                  {fmtBDT(flowTotals.purpose)}
                </strong>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-[3px] bg-[#27272A] shrink-0" aria-hidden="true" />
                <span className="text-ink-muted">{tr('Personal', 'পার্সোনাল')}</span>
                <strong className="font-semibold text-ink">
                  {fmtBDT(flowTotals.personal)}
                </strong>
              </div>
            </div>

            <div className="h-[280px] sm:h-[304px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={localizedChartData} barGap={6} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(31,27,22,0.08)" />
                  <XAxis
                    dataKey="displayDay"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#5E554A',
                      fontSize: 12,
                      fontWeight: 500,
                      fontFamily: 'Inter, "Noto Sans Bengali", sans-serif',
                    }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={54}
                    tick={{
                      fill: '#7B7266',
                      fontSize: 12,
                      fontFamily: 'ui-monospace, Inter, "Noto Sans Bengali", sans-serif',
                    }}
                    tickFormatter={(v) =>
                      isBn ? `৳${bnNum(Math.round(v / 1000))}হা.` : `৳${Math.round(v / 1000)}k`
                    }
                  />
                  <Tooltip
                    content={<HomeFlowTooltip fmtBDT={fmtBDT} />}
                    cursor={{ fill: 'rgba(31,27,22,0.04)' }}
                  />
                  <Bar
                    dataKey="personal"
                    name={tr('Personal', 'পার্সোনাল')}
                    fill={CHART_PERSONAL}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={22}
                    isAnimationActive={animateChartOnce && !reducedMotion}
                    animationDuration={500}
                    animationEasing="ease-out"
                  />
                  <Bar
                    dataKey="purpose"
                    name={tr('Purpose', 'পারপাস')}
                    fill={CHART_PURPOSE}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={22}
                    isAnimationActive={animateChartOnce && !reducedMotion}
                    animationDuration={500}
                    animationBegin={60}
                    animationEasing="ease-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </section>

        {/* Narrower Recent Activity List (Right on Desktop, Above Chart on Mobile) */}
        <section
          data-stage="secondary"
          aria-label={tr('Recent activity', 'সাম্প্রতিক লেনদেন')}
          className="order-1 xl:order-2 xl:col-span-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-title text-ink">{tr('Recent activity', 'সাম্প্রতিক লেনদেন')}</h2>
              <p className="text-caption text-ink-muted">
                {tr('Select any row to view its receipt', 'রসিদ দেখতে যেকোনো সারিতে ক্লিক করুন')}
              </p>
            </div>
            <Link
              to="/activity"
              className="press-scale inline-flex items-center gap-1 min-h-[36px] px-2 rounded-btn text-caption font-medium text-brand-ink hover:underline"
            >
              <span>{tr('See all', 'সব দেখুন')}</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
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
      </div>
    </div>
  );
}
