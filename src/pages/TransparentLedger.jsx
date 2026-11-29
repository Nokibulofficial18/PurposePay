import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  FileCheck2,
  PlusCircle,
  FileSpreadsheet,
  AlertCircle,
  Info,
  ArrowLeft,
  Copy,
  ShieldCheck,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import WithdrawalRequestModal from '../components/campaigns/WithdrawalRequestModal';
import PendingWithdrawalsPanel from '../components/campaigns/PendingWithdrawalsPanel';

/*
 * Public Ledger (/ledger & /ledger/:campaignId):
 * - Leads with campaign name, campaign switcher, and three plain tabular figures: Raised, Spent, Remaining.
 * - Filters and search sit directly above a full-width neutral transaction table (Date, Entry type, Reason, Amount, Proof).
 * - Neutral rows with small labeled status icons replace full-row green/red fills.
 * - Mobile stacks Reason, Date, and Amount first; selecting any row opens its receipt/proof detail modal.
 */
export default function TransparentLedger() {
  const navigate = useNavigate();
  const { campaignId } = useParams();
  const {
    tr,
    bnNum,
    fmtBDT,
    campaigns,
    flagshipCampaign,
    ledgerEntries,
    pendingWithdrawals,
    addToast,
  } = usePurposePay();

  const [filterTab, setFilterTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [proofModalEntry, setProofModalEntry] = useState(null);
  const [withdrawalOpen, setWithdrawalOpen] = useState(false);

  const activeCampaign = useMemo(() => {
    if (!campaignId) return flagshipCampaign;
    return campaigns.find((c) => c.id === campaignId) || null;
  }, [campaignId, campaigns, flagshipCampaign]);

  useEffect(() => {
    setFilterTab('ALL');
    setSearchQuery('');
  }, [campaignId]);

  const campaignEntries = useMemo(() => {
    if (!activeCampaign) return [];
    return ledgerEntries.filter((e) => e.campaignId === activeCampaign.id);
  }, [ledgerEntries, activeCampaign]);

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

  if (campaignId && !activeCampaign) {
    return (
      <div className="space-y-6 w-full">
        <div data-stage="heading">
          <h1 className="page-heading text-ink">
            {tr('Campaign not found', 'ক্যাম্পেইন পাওয়া যায়নি')}
          </h1>
          <p className="text-caption text-ink-muted mt-1">
            {tr(
              `No public ledger matches campaign ID “${campaignId}”.`,
              `“${campaignId}” আইডির কোনো পাবলিক লেজার পাওয়া যায়নি।`
            )}
          </p>
        </div>

        <EmptyState
          icon={<AlertCircle className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />}
          title={tr('Campaign not found', 'ক্যাম্পেইন পাওয়া যায়নি')}
          description={tr(
            'The campaign link may be invalid. Choose one of the active campaigns below.',
            'ক্যাম্পেইন লিংকটি সঠিক নয়। নিচের সক্রিয় ক্যাম্পেইনগুলোর একটি নির্বাচন করুন।'
          )}
          actionLabel={tr('View all campaigns', 'সব ক্যাম্পেইন দেখুন')}
          onAction={() => navigate('/campaigns')}
        />

        <div className="flex flex-wrap gap-2">
          {campaigns.map((camp) => (
            <Link
              key={camp.id}
              to={`/ledger/${camp.id}`}
              className="press-scale inline-flex items-center min-h-[40px] px-3.5 rounded-btn bg-surface-card border border-line-strong text-caption font-medium text-ink hover:bg-surface-sunken"
            >
              {tr(camp.title, camp.titleBn)}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  if (!activeCampaign) return null;

  const donationCount = campaignEntries.filter((e) => e.type === 'DONATION').length;
  const withdrawalCount = campaignEntries.filter((e) => e.type === 'WITHDRAWAL').length;
  const hasOpeningTotals = activeCampaign.openingCollected > 0 || activeCampaign.openingOutflow > 0;
  const campaignPendingCount = pendingWithdrawals.filter(
    (req) => req.campaignId === activeCampaign.id
  ).length;

  const handleCopyTxnId = (txnId) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(txnId).catch(() => {});
    }
    addToast({
      title: 'Transaction ID copied',
      titleBn: 'লেনদেন আইডি কপি হয়েছে',
      message: `${txnId} copied to clipboard.`,
      messageBn: `${txnId} ক্লিপবোর্ডে কপি হয়েছে।`,
      variant: 'info',
    });
  };

  return (
    <div className="space-y-6 w-full">
      {/* Campaign Header + Switcher */}
      <div data-stage="heading" className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-caption text-ink-muted">{tr('Public ledger', 'পাবলিক লেজার')}</p>
            <h1 className="page-heading text-ink mt-0.5">
              {tr(activeCampaign.title, activeCampaign.titleBn)}
            </h1>
            <p className="text-caption text-ink-muted mt-1">
              {tr(
                'Every recorded donation and approved expense for this campaign. Select any row to inspect its receipt or evidence.',
                'এই ক্যাম্পেইনের প্রতিটি তালিকাভুক্ত অনুদান ও অনুমোদিত ব্যয়। রসিদ বা প্রমাণ দেখতে যেকোনো সারিতে ক্লিক করুন।'
              )}
            </p>
          </div>

          <Link
            to={`/campaigns/${activeCampaign.id}`}
            className="press-scale inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3.5 rounded-btn bg-surface-card border border-line-strong text-caption font-medium text-ink hover:bg-surface-sunken shrink-0"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>{tr('Campaign page', 'ক্যাম্পেইন পেজ')}</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {campaigns.map((camp) => {
            const selected = camp.id === activeCampaign.id;
            return (
              <button
                key={camp.id}
                type="button"
                onClick={() => navigate(`/ledger/${camp.id}`)}
                aria-pressed={selected}
                className={`press-scale shrink-0 min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-btn text-caption font-medium border transition-colors ${
                  selected
                    ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                    : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                }`}
              >
                {tr(camp.title, camp.titleBn)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Three Plain Figures: Raised, Spent, Remaining */}
      <section
        data-stage="controls"
        aria-label={tr('Campaign fund summary', 'ক্যাম্পেইন তহবিল সারসংক্ষেপ')}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <Card padding="p-4 sm:p-5" className="space-y-1">
          <p className="text-caption text-ink-muted">{tr('Raised', 'মোট সংগৃহীত')}</p>
          <p
            data-testid="ledger-total-raised"
            className="text-display font-semibold text-ink num-tabular leading-tight"
          >
            {fmtBDT(activeCampaign.totalCollected)}
          </p>
          <p className="text-micro text-ink-muted num-tabular">
            {tr(
              `${activeCampaign.donorsCount} donors · ${donationCount} itemized entries`,
              `${bnNum(activeCampaign.donorsCount)} দাতা · ${bnNum(donationCount)}টি তালিকাভুক্ত এন্ট্রি`
            )}
          </p>
        </Card>

        <Card padding="p-4 sm:p-5" className="space-y-1">
          <p className="text-caption text-ink-muted">{tr('Spent', 'মোট ব্যয়কৃত')}</p>
          <p
            data-testid="ledger-total-spent"
            className="text-display font-semibold text-ink num-tabular leading-tight"
          >
            {fmtBDT(activeCampaign.totalOutflow)}
          </p>
          <p className="text-micro text-ink-muted num-tabular">
            {tr(
              `${withdrawalCount} itemized expenses${
                campaignPendingCount > 0 ? ` · ${campaignPendingCount} pending` : ''
              }`,
              `${bnNum(withdrawalCount)}টি তালিকাভুক্ত ব্যয়${
                campaignPendingCount > 0 ? ` · ${bnNum(campaignPendingCount)}টি অপেক্ষমাণ` : ''
              }`
            )}
          </p>
        </Card>

        <Card padding="p-4 sm:p-5" className="space-y-1">
          <p className="text-caption text-ink-muted">{tr('Remaining', 'অবশিষ্ট তহবিল')}</p>
          <p
            data-testid="ledger-remaining-funds"
            className="text-display font-semibold text-positive num-tabular leading-tight"
          >
            {fmtBDT(activeCampaign.heldBalance)}
          </p>
          <p className="text-micro text-ink-muted num-tabular">
            {activeCampaign.outstandingCommitments > 0
              ? tr(
                  `Earmarked: ${fmtBDT(activeCampaign.outstandingCommitments)} · Available: ${fmtBDT(
                    activeCampaign.availableForNewAllocations
                  )}`,
                  `বরাদ্দকৃত: ${fmtBDT(activeCampaign.outstandingCommitments)} · উপলব্ধ: ${fmtBDT(
                    activeCampaign.availableForNewAllocations
                  )}`
                )
              : tr('Held in 2-of-3 guardian vault', '২/৩ অভিভাবক ভল্টে সংরক্ষিত')}
          </p>
        </Card>
      </section>

      {/* Clearly Labeled Opening Totals When Seed Campaign Starts With Summarized Balances */}
      {hasOpeningTotals && (
        <Card
          padding="p-4"
          data-testid="ledger-opening-totals"
          className="space-y-3 bg-surface-warm"
        >
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-card-title text-ink">
                {tr(
                  'Opening totals (prior demo summary)',
                  'প্রারম্ভিক মোট হিসাব (পূর্ববর্তী ডেমো সারসংক্ষেপ)'
                )}
              </h2>
              <p className="text-caption text-ink-muted mt-0.5">
                {tr(
                  'Itemized receipts for prior opening balances are unavailable in this demo. New donations and approved disbursements appear in the table below.',
                  'পূর্ববর্তী প্রারম্ভিক ব্যালেন্সের তালিকাভুক্ত রসিদ এই ডেমোতে নেই। এই সেশনের নতুন অনুদান ও অনুমোদিত ব্যয় নিচের টেবিলে যুক্ত হবে।'
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-caption num-tabular">
            <div className="p-2.5 rounded-row bg-surface-canvas border border-line">
              <span className="text-micro text-ink-muted block">
                {tr('Opening raised', 'প্রারম্ভিক সংগৃহীত')}
              </span>
              <span className="font-semibold text-ink">{fmtBDT(activeCampaign.openingCollected)}</span>
            </div>
            <div className="p-2.5 rounded-row bg-surface-canvas border border-line">
              <span className="text-micro text-ink-muted block">
                {tr('Opening spent', 'প্রারম্ভিক ব্যয়কৃত')}
              </span>
              <span className="font-semibold text-ink">{fmtBDT(activeCampaign.openingOutflow)}</span>
            </div>
            <div className="p-2.5 rounded-row bg-surface-canvas border border-line">
              <span className="text-micro text-ink-muted block">
                {tr('Opening remaining', 'প্রারম্ভিক অবশিষ্ট')}
              </span>
              <span className="font-semibold text-positive">
                {fmtBDT(activeCampaign.openingRemaining)}
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Filters & Search Directly Above Full-Width Transaction Table */}
      <section
        data-stage="primary"
        aria-label={tr('Ledger entries', 'লেজার এন্ট্রিসমূহ')}
        className="space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              {
                id: 'ALL',
                label: tr(`All (${campaignEntries.length})`, `সব (${bnNum(campaignEntries.length)})`),
              },
              {
                id: 'DONATION',
                label: tr(`Raised (${donationCount})`, `অনুদান (${bnNum(donationCount)})`),
              },
              {
                id: 'WITHDRAWAL',
                label: tr(`Spent (${withdrawalCount})`, `ব্যয় (${bnNum(withdrawalCount)})`),
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                aria-pressed={filterTab === tab.id}
                className={`press-scale min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-btn text-caption font-medium border num-tabular ${
                  filterTab === tab.id
                    ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                    : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative sm:w-72">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr('Search reason, donor, or ID', 'কারণ, দাতা বা আইডি খুঁজুন')}
              aria-label={tr('Search ledger entries', 'লেজার এন্ট্রি খুঁজুন')}
              className="w-full min-h-[44px] sm:min-h-[36px] pl-9 pr-3 rounded-btn bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-caption text-ink placeholder:text-ink-subtle"
            />
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <EmptyState
            icon={<FileSpreadsheet className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />}
            title={
              campaignEntries.length === 0 && hasOpeningTotals
                ? tr(
                    'No itemized transactions recorded yet',
                    'এখনো কোনো তালিকাভুক্ত লেনদেন রেকর্ড হয়নি'
                  )
                : tr('No matching ledger entries', 'কোনো মিলে যাওয়া লেজার এন্ট্রি পাওয়া যায়নি')
            }
            description={
              campaignEntries.length === 0 && hasOpeningTotals
                ? tr(
                    'Opening totals for this campaign are summarized above. Record a demo donation or approved expense to see itemized rows here.',
                    'এই ক্যাম্পেইনের প্রারম্ভিক হিসাব ওপরে দেখানো হয়েছে। তালিকাভুক্ত সারি দেখতে ডেমো অনুদান দিন বা অনুমোদিত ব্যয় যুক্ত করুন।'
                  )
                : tr(
                    'No public ledger records match your current filter or search.',
                    'আপনার বর্তমান ফিল্টার বা অনুসন্ধানের সাথে কোনো লেজার রেকর্ড মেলেনি।'
                  )
            }
            actionLabel={
              campaignEntries.length === 0 && hasOpeningTotals
                ? tr('Go to campaign page', 'ক্যাম্পেইন পেজে যান')
                : tr('Clear filters', 'ফিল্টার মুছুন')
            }
            onAction={() => {
              if (campaignEntries.length === 0 && hasOpeningTotals) {
                navigate(`/campaigns/${activeCampaign.id}`);
              } else {
                setFilterTab('ALL');
                setSearchQuery('');
              }
            }}
          />
        ) : (
          <Card padding="p-0" className="overflow-hidden">
            {/* Desktop Full-Width Table: Date, Entry type, Reason, Amount (+/- right-aligned), Proof */}
            <div className="hidden md:block overflow-x-auto">
              <table
                data-testid="ledger-table"
                className="w-full text-left border-collapse text-caption"
              >
                <thead>
                  <tr className="border-b border-line bg-surface-canvas text-ink-muted font-medium">
                    <th className="py-3 pl-5 pr-3 font-medium whitespace-nowrap">
                      {tr('Date', 'তারিখ')}
                    </th>
                    <th className="py-3 px-3 font-medium whitespace-nowrap">
                      {tr('Entry type', 'ধরন')}
                    </th>
                    <th className="py-3 px-3 font-medium">{tr('Reason', 'কারণ')}</th>
                    <th className="py-3 px-3 font-medium text-right whitespace-nowrap">
                      {tr('Amount', 'পরিমাণ')}
                    </th>
                    <th className="py-3 pl-3 pr-5 font-medium text-right whitespace-nowrap">
                      {tr('Proof', 'প্রমাণ')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {visibleEntries.map((entry) => {
                    const isDonation = entry.type === 'DONATION';
                    return (
                      <tr
                        key={entry.id}
                        tabIndex={0}
                        onClick={() => setProofModalEntry(entry)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setProofModalEntry(entry);
                          }
                        }}
                        className="bg-surface-card hover:bg-surface-canvas/80 cursor-pointer transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
                      >
                        <td className="py-3.5 pl-5 pr-3 text-ink-muted num-tabular whitespace-nowrap align-top">
                          {tr(entry.timestamp, entry.timestampBn)}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap align-top">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-pill text-micro font-medium border ${
                              isDonation
                                ? 'bg-positive-soft text-positive border-positive/15'
                                : 'bg-surface-sunken text-ink border-line'
                            }`}
                          >
                            {isDonation ? (
                              <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                            ) : (
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-negative" strokeWidth={1.5} aria-hidden="true" />
                            )}
                            <span>{isDonation ? tr('Donation', 'অনুদান') : tr('Expense', 'ব্যয়')}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-3 align-top">
                          <p className="font-medium text-ink leading-snug break-words">
                            {tr(entry.reason, entry.reasonBn)}
                          </p>
                          <p className="text-micro text-ink-muted mt-0.5">
                            {tr(entry.actorName, entry.actorNameBn)}
                          </p>
                        </td>
                        <td
                          className={`py-3.5 px-3 text-right font-semibold num-tabular whitespace-nowrap align-top ${
                            isDonation ? 'text-positive' : 'text-negative'
                          }`}
                        >
                          {isDonation ? '+' : '−'}
                          {fmtBDT(entry.amount)}
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap align-top">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setProofModalEntry(entry);
                            }}
                            className="press-scale inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-btn bg-surface-canvas hover:bg-surface-sunken border border-line font-mono text-micro text-ink num-tabular"
                          >
                            <FileCheck2 className="w-3.5 h-3.5 text-ink-muted shrink-0" strokeWidth={1.5} aria-hidden="true" />
                            <span>{entry.proofCode}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked List: Reason, Date, and Amount first */}
            <div className="md:hidden divide-y divide-line">
              {visibleEntries.map((entry) => {
                const isDonation = entry.type === 'DONATION';
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setProofModalEntry(entry)}
                    className="press-scale w-full p-4 text-left bg-surface-card hover:bg-surface-canvas/80 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-card-title text-ink leading-snug break-words">
                        {tr(entry.reason, entry.reasonBn)}
                      </p>
                      <p className="text-micro text-ink-muted num-tabular">
                        {tr(entry.timestamp, entry.timestampBn)}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-pill text-micro font-medium border ${
                            isDonation
                              ? 'bg-positive-soft text-positive border-positive/15'
                              : 'bg-surface-sunken text-ink border-line'
                          }`}
                        >
                          {isDonation ? (
                            <ArrowDownLeft className="w-3 h-3" strokeWidth={1.5} aria-hidden="true" />
                          ) : (
                            <ArrowUpRight className="w-3 h-3 text-negative" strokeWidth={1.5} aria-hidden="true" />
                          )}
                          <span>{isDonation ? tr('Donation', 'অনুদান') : tr('Expense', 'ব্যয়')}</span>
                        </span>
                        <span className="font-mono text-micro text-ink-muted num-tabular">
                          {entry.proofCode}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-amount font-semibold num-tabular whitespace-nowrap shrink-0 ${
                        isDonation ? 'text-positive' : 'text-negative'
                      }`}
                    >
                      {isDonation ? '+' : '−'}
                      {fmtBDT(entry.amount)}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>
        )}
      </section>

      {/* Organizer & Guardian Demo Controls */}
      <div data-stage="secondary">
        <Card padding="p-4 sm:p-5" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-caption text-ink-muted">
              {tr(
                'Organizer demo controls: submit a pending withdrawal (0/3) and simulate 2 distinct guardian approvals.',
                'সংগঠকের ডেমো নিয়ন্ত্রণ: অপেক্ষমাণ উত্তোলন অনুরোধ (০/৩) জমা দিন এবং ২ জন ভিন্ন অভিভাবকের অনুমোদন সিমুলেট করুন।'
              )}
            </p>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<PlusCircle className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
              onClick={() => setWithdrawalOpen(true)}
            >
              {tr('Request withdrawal', 'উত্তোলন অনুরোধ')}
            </Button>
          </div>

          <PendingWithdrawalsPanel campaign={activeCampaign} />
        </Card>
      </div>

      {/* Entry Proof & Evidence Detail Modal */}
      <Modal
        isOpen={Boolean(proofModalEntry)}
        onClose={() => setProofModalEntry(null)}
        title={
          proofModalEntry
            ? tr(proofModalEntry.proofTitle, proofModalEntry.proofTitleBn)
            : ''
        }
        subtitle={tr(
          'Public ledger record and supporting evidence (demo)',
          'পাবলিক লেজার রেকর্ড এবং সহায়ক প্রমাণ (ডেমো)'
        )}
      >
        {proofModalEntry && (
          <div className="space-y-4">
            <div className="p-4 rounded-row bg-surface-card border border-line space-y-2.5 text-caption">
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-muted">{tr('Campaign', 'ক্যাম্পেইন')}</span>
                <span className="font-medium text-ink text-right">
                  {tr(activeCampaign.title, activeCampaign.titleBn)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-muted">{tr('Proof reference', 'প্রমাণ রেফারেন্স')}</span>
                <span className="font-mono font-semibold text-ink num-tabular">
                  {proofModalEntry.proofCode}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-muted">{tr('Transaction ID', 'লেনদেন আইডি')}</span>
                <button
                  type="button"
                  onClick={() => handleCopyTxnId(proofModalEntry.txnId)}
                  className="press-scale inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-btn bg-surface-sunken hover:bg-brand-soft font-mono text-micro text-ink num-tabular"
                >
                  <span>{proofModalEntry.txnId}</span>
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-muted">{tr('Amount', 'পরিমাণ')}</span>
                <span
                  className={`font-semibold num-tabular ${
                    proofModalEntry.type === 'DONATION' ? 'text-positive' : 'text-negative'
                  }`}
                >
                  {proofModalEntry.type === 'DONATION' ? '+' : '−'}
                  {fmtBDT(proofModalEntry.amount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-muted">{tr('Channel', 'মাধ্যম')}</span>
                <span className="font-medium text-ink text-right">
                  {tr(proofModalEntry.method, proofModalEntry.methodBn)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-muted">{tr('Status', 'অবস্থা')}</span>
                <span className="inline-flex items-center gap-1 text-positive font-medium">
                  <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{tr(proofModalEntry.status, proofModalEntry.statusBn)}</span>
                </span>
              </div>
              {proofModalEntry.guardianBadge && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted">{tr('Approvals', 'অনুমোদন')}</span>
                  <Badge variant="purpose">
                    {tr(proofModalEntry.guardianBadge, proofModalEntry.guardianBadgeBn)}
                  </Badge>
                </div>
              )}
              <div className="pt-2 border-t border-line">
                <span className="text-ink-muted block mb-1">{tr('Reason', 'কারণ')}</span>
                <p className="text-ink">{tr(proofModalEntry.reason, proofModalEntry.reasonBn)}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <WithdrawalRequestModal
        campaign={activeCampaign}
        isOpen={withdrawalOpen}
        onClose={() => setWithdrawalOpen(false)}
      />
    </div>
  );
}
