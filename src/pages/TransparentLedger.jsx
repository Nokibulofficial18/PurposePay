import React, { useState, useMemo } from 'react';
import {
  Search,
  ShieldCheck,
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
import DemoBanner from '../components/common/DemoBanner';
import LedgerRow from '../components/campaigns/LedgerRow';
import WithdrawalRequestModal from '../components/campaigns/WithdrawalRequestModal';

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
    <div className="p-3.5 rounded-2xl bg-[#0F1628]/95 backdrop-blur-md border border-white/15 shadow-2xl text-xs space-y-1.5">
      <p className="font-bold text-ink-primary border-b border-white/[0.08] pb-1">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4 num-tabular">
          <span className="text-ink-muted">{p.name}:</span>
          <span className="font-bold text-ink-primary">{fmtBDT(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function TransparentLedger() {
  const { isBn, tr, bnNum, fmtBDT, flagshipCampaign, ledgerEntries } = usePurposePay();

  const [filterTab, setFilterTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [proofModalEntry, setProofModalEntry] = useState(null);
  const [withdrawalOpen, setWithdrawalOpen] = useState(false);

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
          entry.method.toLowerCase().includes(q);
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink-primary">
              {tr('Public Append-Only Campaign Ledger', 'উন্মুক্ত অপরিবর্তনীয় ক্যাম্পেইন লেজার')}
            </h1>
            <Badge variant="purpose">
              {tr(flagshipCampaign.title, flagshipCampaign.titleBn)}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            {tr(
              'Real-time public audit trail — every donation in and every reason-documented withdrawal out.',
              'রিয়েল-টাইম পাবলিক অডিট ট্রেইল — প্রতিটি অনুদান জমা এবং সুনির্দিষ্ট কারণসহ প্রতিটি অর্থ উত্তোলনের প্রকাশ্য হিসাব।'
            )}
          </p>
        </div>
        <DemoBanner compact />
      </div>

      {/* 4 Public Audit Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="space-y-1.5 border-liquidity-high/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted">
              {tr('Total Verified Inflow', 'মোট যাচাইকৃত অনুদান জমা')}
            </span>
            <span className="w-7 h-7 rounded-lg bg-liquidity-high/15 flex items-center justify-center text-liquidity-high">
              <ArrowDownLeft className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-liquidity-high num-tabular">
            {fmtBDT(auditTotals.inflow)}
          </p>
          <p className="text-[11px] text-ink-subtle num-tabular">
            {tr(
              `${donationCount} ledger records · ${flagshipCampaign.donorsCount} donors`,
              `${bnNum(donationCount)}টি লেজার এন্ট্রি · ${bnNum(flagshipCampaign.donorsCount)} জন দাতা`
            )}
          </p>
        </Card>

        <Card className="space-y-1.5 border-sky-electric/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted">
              {tr('Total Documented Outflow', 'মোট প্রমাণসহ ব্যয় ও উত্তোলন')}
            </span>
            <span className="w-7 h-7 rounded-lg bg-sky-electric/15 flex items-center justify-center text-sky-electric">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-sky-electric num-tabular">
            {fmtBDT(auditTotals.outflow)}
          </p>
          <p className="text-[11px] text-ink-subtle">
            {tr(
              'Hospital & diagnostic disbursements',
              'হাসপাতাল ও ডায়াগনস্টিক বিল পরিশোধ'
            )}
          </p>
        </Card>

        <Card className="space-y-1.5 border-purpose/40 shadow-purpose-glow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purpose-light">
              {tr('Current Held Purpose Balance', 'বর্তমান জমা পারপাস ব্যালেন্স')}
            </span>
            <span className="w-7 h-7 rounded-lg bg-purpose/20 flex items-center justify-center text-purpose-light">
              <Lock className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white num-tabular">
            {fmtBDT(auditTotals.heldBalance)}
          </p>
          <p className="text-[11px] text-ink-muted num-tabular">
            {tr(
              `Inflow (${fmtBDT(auditTotals.inflow)}) − Outflow (${fmtBDT(auditTotals.outflow)})`,
              `জমা (${fmtBDT(auditTotals.inflow)}) − ব্যয় (${fmtBDT(auditTotals.outflow)})`
            )}
          </p>
        </Card>

        <Card className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted">
              {tr('Reason-Documented Withdrawals', 'কারণসহ নথিভুক্ত উত্তোলন')}
            </span>
            <span className="w-7 h-7 rounded-lg bg-liquidity-high/15 flex items-center justify-center text-liquidity-high">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-ink-primary num-tabular">
            {bnNum(100)}%
          </p>
          <p className="text-[11px] text-liquidity-high font-semibold">
            {tr(
              '2-of-3 Guardians + Proof Voucher Required',
              '২/৩ অভিভাবক + প্রমাণ ভাউচার বাধ্যতামূলক'
            )}
          </p>
        </Card>
      </section>

      {/* Visual Breakdown Chart */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-ink-primary">
              {tr(
                'Donations In vs. Verified Disbursements Out',
                'অনুদান জমা বনাম যাচাইকৃত অর্থ ব্যয়ের তুলনা'
              )}
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              {tr(
                'Live visualization synced with every transfer and organizer withdrawal',
                'প্রতিটি অনুদান ও সংগঠকের উত্তোলনের সাথে তাৎক্ষণিকভাবে সমন্বিত গ্রাফ'
              )}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-ink-muted">
              <span className="w-2.5 h-2.5 rounded-sm bg-liquidity-high" />
              {tr('Donations In', 'অনুদান জমা')}
            </span>
            <span className="inline-flex items-center gap-1.5 text-ink-muted">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-electric" />
              {tr('Disbursements Out', 'যাচাইকৃত ব্যয়')}
            </span>
          </div>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartSeries} barGap={6}>
              <defs>
                <linearGradient id="inflowGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22C55E" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#15803D" stopOpacity={0.45} />
                </linearGradient>
                <linearGradient id="outflowGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#0369A1" stopOpacity={0.45} />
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
                content={<LedgerChartTooltip fmtBDT={fmtBDT} />}
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              />
              <Bar
                dataKey="donationsIn"
                name={tr('Donations In', 'অনুদান জমা')}
                fill="url(#inflowGrad)"
                radius={[6, 6, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="withdrawalsOut"
                name={tr('Withdrawals Out', 'অর্থ উত্তোলন')}
                fill="url(#outflowGrad)"
                radius={[6, 6, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Filter & Search Toolbar */}
      <div className="p-4 rounded-2xl surface-elevated flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            {
              id: 'ALL',
              label: tr(
                `All Entries (${campaignEntries.length})`,
                `সব এন্ট্রি (${bnNum(campaignEntries.length)})`
              ),
            },
            {
              id: 'DONATION',
              label: tr(
                `Donations In (${donationCount})`,
                `অনুদান জমা (${bnNum(donationCount)})`
              ),
            },
            {
              id: 'WITHDRAWAL',
              label: tr(
                `Withdrawals Out (${withdrawalCount})`,
                `অর্থ উত্তোলন (${bnNum(withdrawalCount)})`
              ),
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors num-tabular ${
                filterTab === tab.id
                  ? 'bg-purpose text-white border-purpose-light shadow-purpose-glow'
                  : 'bg-canvas text-ink-muted hover:text-ink-primary border-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr(
                'Search reason, TXN ID, donor...',
                'কারণ, লেনদেন আইডি বা দাতার নাম খুঁজুন...'
              )}
              aria-label={tr('Search ledger entries', 'লেজার এন্ট্রি খুঁজুন')}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-canvas border border-white/10 focus:border-purpose focus:outline-none text-xs text-ink-primary"
            />
          </div>

          <Button
            variant="sky"
            size="sm"
            leftIcon={<PlusCircle className="w-3.5 h-3.5" />}
            onClick={() => setWithdrawalOpen(true)}
          >
            {tr('Simulate Withdrawal', 'উত্তোলন সিমুলেট')}
          </Button>
        </div>
      </div>

      {/* Desktop Institutional Audit Table Header */}
      <div className="hidden lg:grid lg:grid-cols-12 px-5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-subtle">
        <div className="col-span-3">{tr('Entry Type & TXN Hash', 'এন্ট্রির ধরন ও হ্যাশ আইডি')}</div>
        <div className="col-span-3">{tr('Actor & Settlement Channel', 'দাতা/সংগঠক ও মাধ্যম')}</div>
        <div className="col-span-4">
          {tr('Stated Public Reason & Governance', 'প্রকাশ্য কারণ ও গভর্ন্যান্স স্ট্যাটাস')}
        </div>
        <div className="col-span-2 text-right">{tr('Amount & Proof', 'পরিমাণ ও ভাউচার')}</div>
      </div>

      {/* Append-Only Ledger Feed */}
      <div className="space-y-3">
        {visibleEntries.length === 0 ? (
          <EmptyState
            icon={<FileSpreadsheet className="w-6 h-6" />}
            title={tr('No matching ledger entries', 'কোনো মিলে যাওয়া লেজার এন্ট্রি পাওয়া যায়নি')}
            description={tr(
              'No public audit records match your current filter or search term.',
              'আপনার বর্তমান ফিল্টার বা অনুসন্ধানের সাথে কোনো পাবলিক অডিট রেকর্ড মেলেনি।'
            )}
            actionLabel={tr('Clear Search & Filters', 'সার্চ ও ফিল্টার মুছুন')}
            onAction={() => {
              setFilterTab('ALL');
              setSearchQuery('');
            }}
          />
        ) : (
          visibleEntries.map((entry) => (
            <LedgerRow
              key={entry.id}
              entry={entry}
              onInspectProof={(selected) => setProofModalEntry(selected)}
            />
          ))
        )}
      </div>

      {/* Proof / Voucher Inspection Modal */}
      <Modal
        isOpen={Boolean(proofModalEntry)}
        onClose={() => setProofModalEntry(null)}
        title={tr('Ledger Audit Proof & Voucher', 'লেজার অডিট প্রমাণপত্র ও ভাউচার')}
        subtitle={tr(
          'Immutable-Style Public Verification Record (Simulated Demo)',
          'অপরিবর্তনীয় ধাঁচের পাবলিক যাচাই রেকর্ড (সিমুলেটেড ডেমো)'
        )}
      >
        {proofModalEntry && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-canvas border border-white/10 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <Badge variant={proofModalEntry.type === 'DONATION' ? 'emerald' : 'sky'}>
                  {proofModalEntry.type === 'DONATION'
                    ? tr('DONATION', 'অনুদান জমা')
                    : tr('WITHDRAWAL', 'অর্থ উত্তোলন')}
                </Badge>
                <span className="font-mono font-bold text-purpose-light num-tabular">
                  {proofModalEntry.proofCode}
                </span>
              </div>

              <p className="text-2xl font-extrabold text-white num-tabular pt-1">
                {proofModalEntry.type === 'DONATION' ? '+' : '-'}
                {fmtBDT(proofModalEntry.amount)}
              </p>

              <div className="h-px bg-white/[0.07]" />

              <div className="flex justify-between">
                <span className="text-ink-muted">{tr('Ledger TXN ID', 'লেজার লেনদেন আইডি')}</span>
                <span className="font-mono text-ink-primary num-tabular">
                  {proofModalEntry.txnId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">{tr('Timestamp', 'সময়কাল')}</span>
                <span className="text-ink-primary num-tabular">
                  {tr(proofModalEntry.timestamp, proofModalEntry.timestampBn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">{tr('Actor', 'সংশ্লিষ্ট ব্যক্তি')}</span>
                <span className="font-bold text-ink-primary">
                  {tr(proofModalEntry.actorName, proofModalEntry.actorNameBn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">{tr('Settlement Method', 'নিষ্পত্তির মাধ্যম')}</span>
                <span className="text-ink-primary text-right">
                  {tr(proofModalEntry.method, proofModalEntry.methodBn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">{tr('Document Type', 'নথির ধরন')}</span>
                <span className="text-ink-primary text-right">
                  {tr(proofModalEntry.proofTitle, proofModalEntry.proofTitleBn)}
                </span>
              </div>
              {proofModalEntry.guardianBadge && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">
                    {tr('Governance Sign-Off', 'গভর্ন্যান্স অনুমোদন')}
                  </span>
                  <span className="font-bold text-liquidity-high">
                    {tr(proofModalEntry.guardianBadge, proofModalEntry.guardianBadgeBn)}
                  </span>
                </div>
              )}

              <div className="h-px bg-white/[0.07]" />
              <div>
                <span className="text-ink-muted block mb-1">
                  {tr('Stated Public Reason / Note', 'প্রকাশ্য কারণ / মন্তব্য')}
                </span>
                <p className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05] text-ink-primary">
                  {tr(proofModalEntry.reason, proofModalEntry.reasonBn)}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-liquidity-high/10 border border-liquidity-high/25 flex items-center gap-2 text-xs text-liquidity-high">
              <FileCheck2 className="w-4 h-4 shrink-0" />
              <span>
                {tr(
                  'Append-only entry verified — cannot be silently edited or deleted by organizer.',
                  'অপরিবর্তনীয় রেকর্ড যাচাইকৃত — সংগঠক গোপনে কোনো তথ্য পরিবর্তন বা মুছে ফেলতে পারবেন না।'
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
