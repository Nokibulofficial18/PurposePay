import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  Lock,
  FileCheck2,
  PlusCircle,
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
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import LedgerRow from '../components/campaigns/LedgerRow';
import WithdrawalRequestModal from '../components/campaigns/WithdrawalRequestModal';
import { FlipGroup } from '../components/common/MotionPrimitives';
import { usePrefersReducedMotion } from '../hooks/useMotion';

const DAY_BN_MAP = {
  Mon: 'সোম',
  Tue: 'মঙ্গল',
  Wed: 'বুধ',
  Thu: 'বৃহঃ',
  Fri: 'শুক্র',
  Today: 'আজ',
};

function LedgerChartTooltip({ active, payload, label, fmtBDT }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="p-3.5 rounded-row bg-surface-card shadow-raised text-caption space-y-1.5">
      <p className="font-semibold text-ink border-b border-line pb-1">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4 num-tabular">
          <span className="text-ink-muted">{p.name}:</span>
          <span className="font-semibold text-ink">{fmtBDT(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

/*
 * Public Ledger organized for donor audit clarity:
 * 1. Three clearly labeled figures in exact order: Total raised → Total spent → Remaining funds
 * 2. Ledger entries immediately below (click any row to expand hash & approval proof in place)
 * 3. Daily inflow vs. outflow chart after the entries
 */
export default function TransparentLedger() {
  const { isBn, tr, bnNum, fmtBDT, flagshipCampaign, ledgerEntries } = usePurposePay();

  const reducedMotion = usePrefersReducedMotion();
  const [filterTab, setFilterTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [proofModalEntry, setProofModalEntry] = useState(null);
  const [withdrawalOpen, setWithdrawalOpen] = useState(false);
  const [animateChartOnce, setAnimateChartOnce] = useState(!reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setAnimateChartOnce(false);
      return undefined;
    }
    const timer = setTimeout(() => setAnimateChartOnce(false), 900);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  const campaignEntries = useMemo(
    () => ledgerEntries.filter((e) => e.campaignId === flagshipCampaign.id),
    [ledgerEntries, flagshipCampaign.id]
  );

  const auditTotals = useMemo(() => {
    const inflow = campaignEntries
      .filter((e) => e.type === 'DONATION')
      .reduce((acc, e) => acc + e.amount, 0);
    const outflow = campaignEntries
      .filter((e) => e.type === 'WITHDRAWAL')
      .reduce((acc, e) => acc + e.amount, 0);
    return {
      inflow,
      outflow,
      heldBalance: Math.max(0, inflow - outflow),
    };
  }, [campaignEntries]);

  const chartSeries = useMemo(() => {
    const dayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Today'];
    const map = {};
    dayOrder.forEach((d) => {
      map[d] = {
        day: d,
        displayDay: isBn ? DAY_BN_MAP[d] || d : d,
        donationsIn: 0,
        withdrawalsOut: 0,
      };
    });

    campaignEntries.forEach((entry) => {
      const bucket = map[entry.dayLabel] ? entry.dayLabel : 'Today';
      if (entry.type === 'DONATION') {
        map[bucket].donationsIn += entry.amount;
      } else {
        map[bucket].withdrawalsOut += entry.amount;
      }
    });

    return dayOrder
      .filter((d) => d !== 'Today' || map.Today.donationsIn > 0 || map.Today.withdrawalsOut > 0)
      .map((d) => map[d]);
  }, [campaignEntries, isBn]);

  const visibleEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaignEntries.filter((entry) => {
      if (filterTab !== 'ALL' && entry.type !== filterTab) return false;
      if (q) {
        const matchesEn =
          entry.txnId.toLowerCase().includes(q) ||
          entry.reason.toLowerCase().includes(q) ||
          entry.actorName.toLowerCase().includes(q) ||
          entry.method.toLowerCase().includes(q) ||
          entry.proofCode.toLowerCase().includes(q);
        const matchesBn =
          (entry.reasonBn || '').includes(q) ||
          (entry.actorNameBn || '').includes(q) ||
          (entry.methodBn || '').includes(q);
        if (!matchesEn && !matchesBn) return false;
      }
      return true;
    });
  }, [campaignEntries, filterTab, searchQuery]);

  const donationCount = campaignEntries.filter((e) => e.type === 'DONATION').length;
  const withdrawalCount = campaignEntries.filter((e) => e.type === 'WITHDRAWAL').length;

  return (
    <div className="space-y-6 w-full">
      {/* Page Heading */}
      <div data-stage="heading">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="page-heading text-ink">
            {tr('Public Ledger', 'পাবলিক ক্যাম্পেইন লেজার')}
          </h1>
          <Badge variant="purpose">
            {tr(flagshipCampaign.title, flagshipCampaign.titleBn)}
          </Badge>
        </div>
        <p className="text-caption sm:text-body text-ink-muted mt-1">
          {tr(
            'Every donation in and every documented expense out — tap any entry to inspect its hash and approvals.',
            'প্রতিটি অনুদান এবং প্রমাণসহ প্রতিটি খরচের প্রকাশ্য হিসাব — যেকোনো এন্ট্রিতে ট্যাপ করে হ্যাশ ও অনুমোদন দেখুন।'
          )}
        </p>
      </div>

      {/* 1. Three Clearly Labeled Figures in Exact Order: Total raised → Total spent → Remaining funds */}
      <section
        data-stage="controls"
        aria-label={tr('Campaign fund summary', 'ক্যাম্পেইন তহবিল সারসংক্ষেপ')}
        className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4"
      >
        <Card tone="dark" padding="p-3.5 sm:p-5" className="space-y-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-micro sm:text-body text-white/80 font-medium">
              {tr('Total raised', 'মোট সংগৃহীত')}
            </span>
            <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/10 flex items-center justify-center text-ink-inverse shrink-0">
              <ArrowDownLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="text-[22px] sm:text-display font-bold text-ink-inverse num-tabular leading-tight">
            {fmtBDT(auditTotals.inflow)}
          </p>
          <p className="text-micro text-white/70 num-tabular">
            {tr(
              `${donationCount} donations · ${flagshipCampaign.donorsCount} donors`,
              `${bnNum(donationCount)}টি অনুদান · ${bnNum(flagshipCampaign.donorsCount)} দাতা`
            )}
          </p>
        </Card>

        <Card tone="dark" padding="p-3.5 sm:p-5" className="space-y-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-micro sm:text-body text-white/80 font-medium">
              {tr('Total spent', 'মোট ব্যয়কৃত')}
            </span>
            <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/10 flex items-center justify-center text-ink-inverse shrink-0">
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            </span>
          </div>
          <p className="text-[22px] sm:text-display font-bold text-ink-inverse num-tabular leading-tight">
            {fmtBDT(auditTotals.outflow)}
          </p>
          <p className="text-micro text-white/70 num-tabular">
            {tr(
              `${withdrawalCount} documented expenses`,
              `${bnNum(withdrawalCount)}টি প্রমাণসহ ব্যয়`
            )}
          </p>
        </Card>

        <Card
          padding="p-3.5 sm:p-5"
          className="col-span-2 sm:col-span-1 flex sm:block items-center justify-between gap-3 sm:space-y-1"
        >
          <div className="min-w-0">
            <span className="text-caption sm:text-body font-medium text-brand-ink block">
              {tr('Remaining funds', 'অবশিষ্ট তহবিল')}
            </span>
            <p className="text-[24px] sm:text-display font-bold text-positive num-tabular leading-tight mt-0.5">
              {fmtBDT(auditTotals.heldBalance)}
            </p>
            <p className="text-micro text-ink-muted mt-0.5">
              {tr('Held in 2-of-3 guardian vault', '২/৩ অভিভাবক ভল্টে সংরক্ষিত')}
            </p>
          </div>
          <span className="sm:hidden w-10 h-10 rounded-full bg-brand-soft flex items-center justify-center text-brand-ink shrink-0">
            <Lock className="w-4 h-4" aria-hidden="true" />
          </span>
        </Card>
      </section>

      {/* 2. Immediately Below: Ledger Entries + Filter & Search */}
      <section
        data-stage="primary"
        aria-label={tr('Ledger entries', 'লেজার এন্ট্রিসমূহ')}
        className="space-y-3.5"
      >
        <Card padding="p-4" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              {
                id: 'ALL',
                label: tr(
                  `All (${campaignEntries.length})`,
                  `সব (${bnNum(campaignEntries.length)})`
                ),
              },
              {
                id: 'DONATION',
                label: tr(
                  `Raised (${donationCount})`,
                  `অনুদান (${bnNum(donationCount)})`
                ),
              },
              {
                id: 'WITHDRAWAL',
                label: tr(
                  `Spent (${withdrawalCount})`,
                  `ব্যয় (${bnNum(withdrawalCount)})`
                ),
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                aria-pressed={filterTab === tab.id}
                className={`press-scale min-h-[40px] px-4 py-1.5 rounded-full text-caption font-medium border num-tabular ${
                  filterTab === tab.id
                    ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                    : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr(
                'Search reason, donor, receipt...',
                'কারণ, দাতা বা রসিদ খুঁজুন...'
              )}
              aria-label={tr('Search ledger entries', 'লেজার এন্ট্রি খুঁজুন')}
              className="w-full min-h-[44px] pl-10 pr-3.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink placeholder:text-ink-muted"
            />
          </div>
        </Card>

        <div>
          {visibleEntries.length === 0 ? (
            <EmptyState
              icon={<FileSpreadsheet className="w-6 h-6" aria-hidden="true" />}
              title={tr('No matching ledger entries', 'কোনো মিলে যাওয়া লেজার এন্ট্রি পাওয়া যায়নি')}
              description={tr(
                'No public audit records match your current filter or search term.',
                'আপনার বর্তমান ফিল্টার বা অনুসন্ধানের সাথে কোনো পাবলিক অডিট রেকর্ড মেলেনি।'
              )}
              actionLabel={tr('Clear search & filters', 'সার্চ ও ফিল্টার মুছুন')}
              onAction={() => {
                setFilterTab('ALL');
                setSearchQuery('');
              }}
            />
          ) : (
            <FlipGroup
              data-testid="ledger-flip-list"
              items={visibleEntries}
              getKey={(entry) => entry.id}
              className="space-y-2.5"
              renderItem={(entry) => (
                <LedgerRow
                  entry={entry}
                  onInspectProof={(selected) => setProofModalEntry(selected)}
                />
              )}
            />
          )}
        </div>
      </section>

      {/* 3. After Entries: Daily Inflow vs. Outflow Chart */}
      <div data-stage="secondary">
        <Card padding="p-4 sm:p-6" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-title text-ink">
              {tr('Daily raised vs. spent', 'দৈনিক অনুদান বনাম ব্যয়')}
            </h2>
            <p className="text-caption text-ink-muted mt-0.5">
              {tr(
                'Updates automatically as donations arrive or verified expenses are logged.',
                'নতুন অনুদান বা প্রমাণসহ খরচ যুক্ত হলে তাৎক্ষণিকভাবে আপডেট হয়।'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-caption">
            <span className="inline-flex items-center gap-1.5 text-ink-muted">
              <span className="w-2.5 h-2.5 rounded-full bg-brand" aria-hidden="true" />
              {tr('Raised', 'সংগৃহীত')}
            </span>
            <span className="inline-flex items-center gap-1.5 text-ink-muted">
              <span className="w-2.5 h-2.5 rounded-full bg-ink" aria-hidden="true" />
              {tr('Spent', 'ব্যয়কৃত')}
            </span>
          </div>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartSeries} barGap={6}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(30,30,30,0.08)"
              />
              <XAxis
                dataKey="displayDay"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: '#636360',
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
                  fill: '#636360',
                  fontSize: 13,
                  fontFamily: 'Inter, "Noto Sans Bengali", sans-serif',
                }}
                tickFormatter={(v) =>
                  isBn ? `৳${bnNum(Math.round(v / 1000))}হা.` : `৳${Math.round(v / 1000)}k`
                }
              />
              <Tooltip
                content={<LedgerChartTooltip fmtBDT={fmtBDT} />}
                cursor={{ fill: 'rgba(30,30,30,0.04)' }}
              />
              <Bar
                dataKey="donationsIn"
                name={tr('Raised', 'সংগৃহীত')}
                fill="#FE754D"
                radius={[6, 6, 0, 0]}
                maxBarSize={26}
                isAnimationActive={animateChartOnce && !reducedMotion}
                animationDuration={560}
                animationEasing="ease-out"
              />
              <Bar
                dataKey="withdrawalsOut"
                name={tr('Spent', 'ব্যয়কৃত')}
                fill="#1E1E1E"
                radius={[6, 6, 0, 0]}
                maxBarSize={26}
                isAnimationActive={animateChartOnce && !reducedMotion}
                animationDuration={560}
                animationBegin={70}
                animationEasing="ease-out"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3">
          <p className="text-caption text-ink-muted">
            {tr(
              'Organizer demo tool: test logging a documented disbursement.',
              'সংগঠক ডেমো টুল: প্রমাণসহ একটি নতুন খরচ নথিভুক্ত করে দেখুন।'
            )}
          </p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<PlusCircle className="w-4 h-4" aria-hidden="true" />}
            onClick={() => setWithdrawalOpen(true)}
          >
            {tr('Simulate withdrawal', 'উত্তোলন সিমুলেট করুন')}
          </Button>
        </div>
        </Card>
      </div>

      {/* Full Proof Voucher Modal */}
      <Modal
        isOpen={Boolean(proofModalEntry)}
        onClose={() => setProofModalEntry(null)}
        title={tr('Ledger Proof Voucher', 'লেজার প্রমাণ ভাউচার')}
        subtitle={tr(
          'Append-only verification record (simulated demo)',
          'অপরিবর্তনীয় পাবলিক যাচাই রেকর্ড (সিমুলেটেড ডেমো)'
        )}
      >
        {proofModalEntry && (
          <div className="space-y-4">
            <div className="p-4 rounded-row bg-surface-card shadow-card space-y-2.5 text-caption">
              <div className="flex items-center justify-between gap-2">
                <Badge variant={proofModalEntry.type === 'DONATION' ? 'emerald' : 'rose'}>
                  {proofModalEntry.type === 'DONATION'
                    ? tr('Donation', 'অনুদান জমা')
                    : tr('Spent', 'অর্থ ব্যয়')}
                </Badge>
                <span className="font-mono font-semibold text-brand-ink num-tabular">
                  {proofModalEntry.proofCode}
                </span>
              </div>

              <p className="hero-balance text-ink num-tabular pt-1">
                {proofModalEntry.type === 'DONATION' ? '+' : '−'}
                {fmtBDT(proofModalEntry.amount)}
              </p>

              <div className="h-px bg-line" />

              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Reason', 'কারণ')}</span>
                <span className="font-semibold text-ink text-right max-w-xs">
                  {tr(proofModalEntry.reason, proofModalEntry.reasonBn)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Date', 'তারিখ')}</span>
                <span className="text-ink num-tabular">
                  {tr(proofModalEntry.timestamp, proofModalEntry.timestampBn)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Actor', 'সংশ্লিষ্ট ব্যক্তি')}</span>
                <span className="font-semibold text-ink text-right">
                  {tr(proofModalEntry.actorName, proofModalEntry.actorNameBn)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Channel', 'মাধ্যম')}</span>
                <span className="text-ink text-right">
                  {tr(proofModalEntry.method, proofModalEntry.methodBn)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Ledger hash', 'লেজার হ্যাশ')}</span>
                <span className="font-mono text-ink num-tabular break-all text-right">
                  {proofModalEntry.txnId}
                </span>
              </div>
              {proofModalEntry.guardianBadge && (
                <div className="flex justify-between gap-3">
                  <span className="text-ink-muted">{tr('Approval', 'অনুমোদন')}</span>
                  <span className="font-semibold text-positive text-right">
                    {tr(proofModalEntry.guardianBadge, proofModalEntry.guardianBadgeBn)}
                  </span>
                </div>
              )}
            </div>

            <div className="px-3.5 py-2.5 rounded-pill bg-positive-soft flex items-center gap-2 text-caption text-positive">
              <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {tr(
                  'Append-only entry verified — cannot be silently edited or deleted.',
                  'অপরিবর্তনীয় রেকর্ড যাচাইকৃত — গোপনে পরিবর্তন বা মুছে ফেলা যায় না।'
                )}
              </span>
            </div>
          </div>
        )}
      </Modal>

      <WithdrawalRequestModal
        campaign={flagshipCampaign}
        isOpen={withdrawalOpen}
        onClose={() => setWithdrawalOpen(false)}
      />
    </div>
  );
}
