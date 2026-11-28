import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  HeartHandshake,
  Share2,
  FileCheck2,
  Users,
  Calendar,
  FileSpreadsheet,
  PlusCircle,
  Copy,
  CheckCircle2,
  Eye,
  ArrowUpRight,
  UserCheck,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import { UserAvatar, StylizedQRCode } from '../assets/BrandAssets';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import DemoBanner from '../components/common/DemoBanner';
import WithdrawalRequestModal from '../components/campaigns/WithdrawalRequestModal';

function getBudgetStatusVariant(status = '') {
  const lower = status.toLowerCase();
  if (lower.startsWith('paid')) return 'emerald';
  if (lower.includes('partially') || lower.includes('progress')) return 'sky';
  if (lower.includes('scheduled') || lower.includes('ordered')) return 'purpose';
  return 'neutral';
}

export default function PurposeCampaigns() {
  const navigate = useNavigate();
  const {
    isBn,
    tr,
    bnNum,
    fmtBDT,
    user,
    recipients,
    campaigns,
    selectedCampaign,
    setSelectedCampaignId,
    sendMoney,
    setSendPreFill,
    addToast,
  } = usePurposePay();

  const [donateModalOpen, setDonateModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [withdrawalModalOpen, setWithdrawalModalOpen] = useState(false);
  const [inspectDoc, setInspectDoc] = useState(null);

  const [quickAmount, setQuickAmount] = useState('2000');
  const [quickNote, setQuickNote] = useState('Supporting urgent campaign goal');
  const [quickAnon, setQuickAnon] = useState(false);
  const [quickError, setQuickError] = useState('');

  useEffect(() => {
    setQuickNote(
      isBn ? 'জরুরি চিকিৎসা তহবিলে সহায়তা' : 'Supporting urgent campaign goal'
    );
  }, [isBn]);

  const organizerRecipient =
    recipients.find((r) => r.activeCampaignId === selectedCampaign.id) || recipients[0];

  const handleQuickDonateSubmit = (e) => {
    e.preventDefault();
    setQuickError('');
    const num = Number(quickAmount);
    if (!num || num < 100) {
      setQuickError(
        tr('Minimum campaign donation is ৳100.', 'ক্যাম্পেইনে সর্বনিম্ন অনুদান ৳১০০।')
      );
      return;
    }
    const res = sendMoney({
      recipient: organizerRecipient,
      walletType: 'PURPOSE',
      campaignId: selectedCampaign.id,
      amount: num,
      note: quickNote,
      isAnonymous: quickAnon,
    });
    if (res?.error) {
      setQuickError(res.error);
      return;
    }
    setDonateModalOpen(false);
  };

  const handleRouteToFullWizard = () => {
    setDonateModalOpen(false);
    setSendPreFill({
      recipientId: organizerRecipient.id,
      walletType: 'PURPOSE',
      campaignId: selectedCampaign.id,
      suggestedAmount: quickAmount || '2000',
    });
    navigate('/send');
  };

  const shareUrl = `https://purposepay-demo.app/campaigns/${selectedCampaign.id}`;
  const guardianList = isBn
    ? selectedCampaign.guardiansBn || selectedCampaign.guardians
    : selectedCampaign.guardians;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-title-lg text-ink">
            {tr('Verified Purpose Wallet Campaigns', 'যাচাইকৃত পারপাস ওয়ালেট ক্যাম্পেইনসমূহ')}
          </h1>
          <p className="text-body text-ink/80 mt-1 max-w-2xl">
            {tr(
              'Every taka collected sits in a segregated vault with mandatory reason-documented disbursements.',
              'সংগৃহীত প্রতিটি টাকা পৃথক ভল্টে জমা থাকে এবং সুনির্দিষ্ট কারণ ও প্রমাণ ছাড়া উত্তোলন করা যায় না।'
            )}
          </p>
        </div>
        <DemoBanner compact />
      </div>

      {/* Scalable Multi-Campaign Selector Pills */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
        {campaigns.map((camp) => {
          const active = camp.id === selectedCampaign.id;
          return (
            <button
              key={camp.id}
              type="button"
              onClick={() => setSelectedCampaignId(camp.id)}
              aria-pressed={active}
              className={`min-h-[44px] px-4 py-2.5 rounded-row text-left shrink-0 transition-colors ${
                active
                  ? 'bg-surface-ink text-ink-inverse'
                  : 'bg-surface-card text-ink border border-line-strong hover:bg-surface-sunken'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-caption font-semibold">
                  {tr(camp.title, camp.titleBn)}
                </span>
                {camp.isFlagship && (
                  <Badge variant="emerald">{tr('Flagship', 'প্রধান')}</Badge>
                )}
              </div>
              <p
                className={`text-micro num-tabular mt-0.5 ${
                  active ? 'text-white/70' : 'text-ink-muted'
                }`}
              >
                {fmtBDT(camp.totalCollected)} / {fmtBDT(camp.goalAmount)} (
                {bnNum(camp.progressPercent)}%)
              </p>
            </button>
          );
        })}
      </div>

      {/* Flagship Rich Trust Hero Card */}
      <div className="rounded-card bg-surface-card text-ink shadow-raised p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="purpose">
              {tr(selectedCampaign.category, selectedCampaign.categoryBn)}
            </Badge>
            <Badge variant="demo">
              {tr(selectedCampaign.badgeLabel, selectedCampaign.badgeLabelBn)}
            </Badge>
          </div>
          <Link
            to="/ledger"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-surface-sunken text-caption font-medium text-brand-ink hover:underline transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            <span>{tr('Audit Live Campaign Ledger', 'লাইভ ক্যাম্পেইন লেজার অডিট করুন')}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left 7 Cols */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-title-lg text-ink">
              {tr(selectedCampaign.title, selectedCampaign.titleBn)}
            </h2>

            {/* Organizer Trust Strip */}
            <div className="p-3.5 rounded-row bg-surface-canvas flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <UserAvatar
                  name={selectedCampaign.organizer.name}
                  color={selectedCampaign.organizer.avatarColor}
                  size="md"
                  verified={selectedCampaign.organizer.verified}
                />
                <div>
                  <p className="text-body font-medium text-ink">
                    {tr(selectedCampaign.organizer.name, selectedCampaign.organizer.nameBn)}
                  </p>
                  <p className="text-caption text-ink-muted num-tabular">
                    {tr(selectedCampaign.organizer.role, selectedCampaign.organizer.roleBn)} ·{' '}
                    {selectedCampaign.organizer.maskedPhone}
                  </p>
                </div>
              </div>
              <Badge variant="emerald">
                {tr(
                  `Trust Score ${selectedCampaign.organizer.trustScore}/100`,
                  `আস্থা স্কোর ${bnNum(selectedCampaign.organizer.trustScore)}/১০০`
                )}
              </Badge>
            </div>

            {/* Verification Checklist Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {selectedCampaign.verifications.map((v) => (
                <div
                  key={v.ref}
                  className="p-3 rounded-row bg-positive-soft flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-positive shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-caption font-medium text-ink">
                      {tr(v.label, v.labelBn)}
                    </p>
                    <p className="text-micro font-mono text-ink-muted mt-0.5 break-all">{v.ref}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 Cols */}
          <div className="lg:col-span-5 p-4 sm:p-5 rounded-row border border-line space-y-4">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                <span className="text-display text-positive num-tabular">
                  {fmtBDT(selectedCampaign.totalCollected)}
                </span>
                <span className="text-caption font-medium text-ink-muted num-tabular">
                  {bnNum(selectedCampaign.progressPercent)}%{' '}
                  {tr(
                    `of ${fmtBDT(selectedCampaign.goalAmount)}`,
                    `/ লক্ষ্য ${fmtBDT(selectedCampaign.goalAmount)}`
                  )}
                </span>
              </div>

              <div className="mt-2.5 w-full h-2.5 rounded-full bg-surface-sunken overflow-hidden">
                <div
                  className="h-full rounded-full bg-brand-progress transition-all duration-500"
                  style={{ width: `${selectedCampaign.progressPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="p-2.5 rounded-row bg-surface-sunken">
                <span className="text-micro text-ink-muted block">
                  {tr('Held Vault', 'ভল্টে জমা')}
                </span>
                <span className="text-caption sm:text-body font-semibold text-ink num-tabular">
                  {fmtBDT(selectedCampaign.heldBalance)}
                </span>
              </div>
              <div className="p-2.5 rounded-row bg-surface-sunken">
                <span className="text-micro text-ink-muted block">
                  {tr('Donors', 'দাতা')}
                </span>
                <span className="text-caption sm:text-body font-semibold text-ink inline-flex items-center gap-1 num-tabular">
                  <Users className="w-3 h-3 text-brand-ink" aria-hidden="true" />
                  {bnNum(selectedCampaign.donorsCount)}
                </span>
              </div>
              <div className="p-2.5 rounded-row bg-surface-sunken">
                <span className="text-micro text-ink-muted block">
                  {tr('Remaining', 'সময় বাকি')}
                </span>
                <span className="text-caption sm:text-body font-semibold text-ink inline-flex items-center gap-1 num-tabular">
                  <Calendar className="w-3 h-3 text-positive" aria-hidden="true" />
                  {isBn
                    ? `${bnNum(selectedCampaign.daysRemaining)} দিন`
                    : `${selectedCampaign.daysRemaining}d`}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<HeartHandshake className="w-4 h-4" aria-hidden="true" />}
                onClick={() => setDonateModalOpen(true)}
              >
                {tr('Donate Now', 'এখনই অনুদান দিন')}
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  leftIcon={<Share2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  onClick={() => setShareModalOpen(true)}
                >
                  {tr('Share Campaign', 'শেয়ার করুন')}
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  leftIcon={<PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />}
                  onClick={() => setWithdrawalModalOpen(true)}
                >
                  {tr('Simulate Withdrawal', 'উত্তোলন সিমুলেট')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Story, Budget Breakdown, Guardians, Supporting Documents & Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-5">
          <Card className="space-y-3">
            <h3 className="text-title text-ink">
              {tr('Case Narrative & Segregation Guarantee', 'উদ্যোগের বিবরণ ও তহবিল পৃথকীকরণ নিশ্চয়তা')}
            </h3>
            <p className="text-body text-ink-muted leading-relaxed">
              {tr(selectedCampaign.story, selectedCampaign.storyBn)}
            </p>
          </Card>

          <Card className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h3 className="text-title text-ink">
                {tr('Itemized Cost & Disbursement Breakdown', 'খাতওয়ারি বাজেট ও ব্যয়ের বিবরণ')}
              </h3>
              <span className="text-caption font-medium text-ink-muted num-tabular">
                {tr('Target:', 'লক্ষ্য:')} {fmtBDT(selectedCampaign.goalAmount)}
              </span>
            </div>

            <div className="space-y-2.5">
              {selectedCampaign.budgetBreakdown.map((row, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-row bg-surface-canvas flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="space-y-1.5 min-w-0">
                    <p className="text-body font-medium text-ink">
                      {tr(row.item, row.itemBn)}
                    </p>
                    <Badge variant={getBudgetStatusVariant(row.status)}>
                      {tr(row.status, row.statusBn)}
                    </Badge>
                  </div>
                  <span className="text-amount text-ink num-tabular shrink-0">
                    {fmtBDT(row.amount)}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Guardian Multisig Governance Quorum */}
          {guardianList && (
            <Card className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-positive shrink-0" aria-hidden="true" />
                  <h3 className="text-title text-ink">
                    {tr(
                      'Community Guardian Multisig Panel',
                      'কমিউনিটি অভিভাবক মাল্টি-সিগ প্যানেল'
                    )}
                  </h3>
                </div>
                <Badge variant="emerald">
                  {tr('2-of-3 Quorum Active', '৩ জনের মধ্যে ২ জনের অনুমোদন সক্রিয়')}
                </Badge>
              </div>
              <p className="text-body text-ink-muted">
                {tr(
                  'No organizer withdrawal can leave the Purpose Vault without co-signatures from independent verifiers:',
                  'স্বাধীন যাচাইকারীদের যৌথ অনুমোদন ছাড়া সংগঠক পারপাস ভল্ট থেকে কোনো অর্থ উত্তোলন করতে পারেন না:'
                )}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                {guardianList.map((g, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-row bg-surface-canvas space-y-1.5"
                  >
                    <span
                      className={`inline-block text-micro font-medium px-2.5 py-1 rounded-full ${
                        idx < 2
                          ? 'bg-positive-soft text-positive'
                          : 'bg-surface-card text-settled border border-line-strong'
                      }`}
                    >
                      {idx < 2
                        ? tr('✓ Co-Signer Active', '✓ সক্রিয় অনুমোদনকারী')
                        : tr('Standby Verifier', 'বিকল্প যাচাইকারী')}
                    </span>
                    <p className="text-caption font-medium text-ink">{g}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right 5 Cols */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-title text-ink">
                {tr('Supporting Proof Documents', 'সহায়ক প্রমাণপত্র ও নথিসমূহ')}
              </h3>
              <Badge variant="demo">{tr('Demo Preview', 'ডেমো প্রিভিউ')}</Badge>
            </div>

            <div className="space-y-2.5">
              {selectedCampaign.supportingDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="p-3.5 rounded-row bg-surface-canvas space-y-2"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-soft flex items-center justify-center text-brand-ink shrink-0">
                      <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-body font-medium text-ink">
                        {tr(doc.title, doc.titleBn)}
                      </p>
                      <p className="text-caption text-ink-muted mt-0.5">
                        {tr(doc.issuer, doc.issuerBn)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-line">
                    <span className="text-caption font-mono text-ink-muted num-tabular truncate">
                      {doc.docCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInspectDoc(doc)}
                      className="inline-flex items-center gap-1 min-h-[44px] shrink-0 text-caption font-medium text-brand-ink hover:underline"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{tr('Inspect Proof', 'প্রমাণপত্র দেখুন')}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3.5">
            <h3 className="text-title text-ink">
              {tr('Verified Campaign Updates', 'যাচাইকৃত ক্যাম্পেইন আপডেট')}
            </h3>
            <div className="space-y-4">
              {selectedCampaign.updates.map((upd, idx) => (
                <div key={idx} className="relative pl-4 border-l-2 border-line-strong space-y-1">
                  <span aria-hidden="true" className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-brand" />
                  <p className="text-caption text-brand-ink font-medium num-tabular">
                    {tr(upd.date, upd.dateBn)}
                  </p>
                  <p className="text-body font-medium text-ink">
                    {tr(upd.title, upd.titleBn)}
                  </p>
                  <p className="text-caption text-ink-muted leading-relaxed">
                    {tr(upd.body, upd.bodyBn)}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Quick Donate Modal */}
      <Modal
        isOpen={donateModalOpen}
        onClose={() => setDonateModalOpen(false)}
        title={tr(
          `Donate to ${selectedCampaign.title}`,
          `${selectedCampaign.titleBn || selectedCampaign.title}-এ অনুদান দিন`
        )}
        subtitle={tr(
          '100% routed to segregated Purpose Wallet & published on Public Ledger',
          '১০০% অর্থ পৃথক পারপাস ওয়ালেটে জমা হবে এবং পাবলিক লেজারে প্রকাশিত হবে'
        )}
      >
        <form onSubmit={handleQuickDonateSubmit} className="space-y-4">
          <div className="p-3.5 rounded-row bg-surface-card flex justify-between gap-3 text-caption">
            <span className="text-ink-muted">
              {tr('Your Personal Wallet Balance', 'আপনার পার্সোনাল ওয়ালেট ব্যালেন্স')}
            </span>
            <span className="text-body font-semibold text-ink num-tabular">
              {fmtBDT(user.personalBalance)}
            </span>
          </div>

          <div>
            <label htmlFor="quick-donate-amt" className="block text-caption font-medium text-ink mb-1.5">
              {tr('Contribution Amount (BDT)', 'অনুদানের পরিমাণ (টাকা)')}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-title font-semibold text-ink-muted">
                ৳
              </span>
              <input
                id="quick-donate-amt"
                type="number"
                min="100"
                step="100"
                value={quickAmount}
                onChange={(e) => {
                  setQuickAmount(e.target.value);
                  setQuickError('');
                }}
                className="w-full min-h-[44px] pl-9 pr-4 py-2.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-title font-semibold text-ink placeholder:text-ink-muted num-tabular"
              />
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {[500, 1000, 2000, 5000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setQuickAmount(String(v))}
                  aria-pressed={Number(quickAmount) === v}
                  className={`min-h-[44px] px-3.5 rounded-full text-caption font-medium border num-tabular transition-colors ${
                    Number(quickAmount) === v
                      ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                      : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                  }`}
                >
                  {fmtBDT(v)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="quick-donate-note" className="block text-caption font-medium text-ink mb-1.5">
              {tr('Donor Message', 'দাতার বার্তা')}
            </label>
            <input
              id="quick-donate-note"
              type="text"
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink placeholder:text-ink-muted"
            />
          </div>

          <label className="flex items-center gap-2.5 min-h-[44px] text-caption text-ink-muted cursor-pointer">
            <input
              type="checkbox"
              checked={quickAnon}
              onChange={(e) => setQuickAnon(e.target.checked)}
              className="w-5 h-5 shrink-0 accent-ink"
            />
            <span>
              {tr(
                'Display as Anonymous Donor on Public Ledger',
                'পাবলিক লেজারে নাম প্রকাশে অনিচ্ছুক দাতা হিসেবে দেখান'
              )}
            </span>
          </label>

          {quickError && (
            <p className="px-3.5 py-2.5 rounded-pill bg-negative-soft text-caption text-negative font-medium">{quickError}</p>
          )}

          <div className="space-y-2 pt-1">
            <Button type="submit" variant="primary" size="lg" fullWidth>
              {tr(
                `Instant Donate ${fmtBDT(quickAmount)}`,
                `তাৎক্ষণিক ${fmtBDT(quickAmount)} অনুদান দিন`
              )}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              onClick={handleRouteToFullWizard}
            >
              {tr(
                'Or Open Full 6-Step Send Wizard →',
                'অথবা সম্পূর্ণ ৬-ধাপের টাকা পাঠানোর উইজার্ড খুলুন →'
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Share Campaign Modal */}
      <Modal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title={tr('Share Verified Purpose Campaign', 'যাচাইকৃত পারপাস ক্যাম্পেইন শেয়ার করুন')}
        subtitle={tr(
          'Donors can inspect hospital proof & live ledger before contributing',
          'দাতারা অনুদান দেওয়ার আগেই হাসপাতালের প্রমাণপত্র ও লাইভ লেজার যাচাই করতে পারবেন'
        )}
      >
        <div className="space-y-4 text-center">
          <div className="flex justify-center">
            <StylizedQRCode code={selectedCampaign.id.toUpperCase()} accent="#FE754D" size={148} />
          </div>
          <div className="p-3 rounded-row bg-surface-card flex items-center justify-between gap-2 text-caption">
            <span className="font-mono text-ink-muted truncate">{shareUrl}</span>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Copy className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => {
                if (navigator?.clipboard?.writeText) {
                  navigator.clipboard.writeText(shareUrl).catch(() => {});
                }
                addToast({
                  title: 'Campaign Link Copied',
                  titleBn: 'ক্যাম্পেইনের লিংক কপি হয়েছে',
                  message: 'Verified PurposePay campaign URL copied to clipboard.',
                  messageBn: 'যাচাইকৃত পারপাস-পে ক্যাম্পেইনের লিংক ক্লিপবোর্ডে কপি হয়েছে।',
                  variant: 'success',
                });
              }}
            >
              {tr('Copy', 'কপি')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Supporting Document Preview Modal */}
      <Modal
        isOpen={Boolean(inspectDoc)}
        onClose={() => setInspectDoc(null)}
        title={inspectDoc ? tr(inspectDoc.title, inspectDoc.titleBn) : ''}
        subtitle={tr(
          'Simulated Supporting Proof — Round 1 Static Prototype',
          'সিমুলেটেড সহায়ক প্রমাণপত্র — রাউন্ড ১ স্ট্যাটিক প্রোটোটাইপ'
        )}
      >
        {inspectDoc && (
          <div className="space-y-4">
            <div className="p-4 rounded-row bg-surface-card space-y-2.5 text-caption">
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">
                  {tr('Issuing Institution', 'প্রদানকারী প্রতিষ্ঠান')}
                </span>
                <span className="font-semibold text-ink text-right">
                  {tr(inspectDoc.issuer, inspectDoc.issuerBn)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">
                  {tr('Document Reference', 'নথির রেফারেন্স কোড')}
                </span>
                <span className="font-mono font-semibold text-ink text-right break-all">{inspectDoc.docCode}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Date Verified', 'যাচাইয়ের তারিখ')}</span>
                <span className="text-ink text-right">{tr(inspectDoc.date, inspectDoc.dateBn)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-ink-muted">{tr('Verified Amount', 'যাচাইকৃত অঙ্ক')}</span>
                <span className="font-semibold text-positive text-right num-tabular">
                  {tr(inspectDoc.amountText, inspectDoc.amountTextBn)}
                </span>
              </div>
              <div className="h-px bg-line" />
              <p className="text-ink-muted leading-relaxed">
                {tr(inspectDoc.summary, inspectDoc.summaryBn)}
              </p>
            </div>
            <div className="px-3.5 py-2.5 rounded-pill bg-positive-soft flex items-center gap-2 text-caption font-medium text-positive">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {tr(
                  'Matched with Organizer KYC & Guardian Multi-Approval Check',
                  'সংগঠকের কেওয়াইসি ও অভিভাবক যৌথ অনুমোদনের সাথে মিলিয়ে যাচাইকৃত'
                )}
              </span>
            </div>
          </div>
        )}
      </Modal>

      <WithdrawalRequestModal
        campaign={selectedCampaign}
        isOpen={withdrawalModalOpen}
        onClose={() => setWithdrawalModalOpen(false)}
      />
    </div>
  );
}
