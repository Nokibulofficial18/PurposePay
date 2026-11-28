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
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink-primary">
            {tr('Verified Purpose Wallet Campaigns', 'যাচাইকৃত পারপাস ওয়ালেট ক্যাম্পেইনসমূহ')}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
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
              className={`px-4 py-2.5 rounded-2xl border text-left shrink-0 transition-all ${
                active
                  ? 'bg-purpose/20 border-purpose text-white shadow-purpose-glow'
                  : 'surface-elevated hover:bg-card-hover text-ink-muted hover:text-ink-primary'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold">
                  {tr(camp.title, camp.titleBn)}
                </span>
                {camp.isFlagship && (
                  <Badge variant="emerald">{tr('Flagship', 'প্রধান')}</Badge>
                )}
              </div>
              <p className="text-[11px] opacity-80 num-tabular mt-0.5">
                {fmtBDT(camp.totalCollected)} / {fmtBDT(camp.goalAmount)} (
                {bnNum(camp.progressPercent)}%)
              </p>
            </button>
          );
        })}
      </div>

      {/* Flagship Rich Trust Hero Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#1B1638] via-[#151C2F] to-[#101E34] border border-purpose/40 p-5 sm:p-7 shadow-[0_20px_45px_-15px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(167,139,250,0.22)] space-y-6">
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-electric/10 hover:bg-sky-electric/20 border border-sky-electric/30 text-xs font-bold text-sky-electric transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{tr('Audit Live Campaign Ledger', 'লাইভ ক্যাম্পেইন লেজার অডিট করুন')}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {tr(selectedCampaign.title, selectedCampaign.titleBn)}
            </h2>

            {/* Organizer Trust Strip */}
            <div className="p-4 rounded-2xl bg-canvas/75 border border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <UserAvatar
                  name={selectedCampaign.organizer.name}
                  color={selectedCampaign.organizer.avatarColor}
                  size="md"
                  verified={selectedCampaign.organizer.verified}
                />
                <div>
                  <p className="text-sm font-extrabold text-ink-primary">
                    {tr(selectedCampaign.organizer.name, selectedCampaign.organizer.nameBn)}
                  </p>
                  <p className="text-xs text-ink-muted num-tabular">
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
                  className="p-3 rounded-2xl bg-liquidity-high/[0.07] border border-liquidity-high/25 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-liquidity-high shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-ink-primary leading-snug">
                      {tr(v.label, v.labelBn)}
                    </p>
                    <p className="text-[10px] font-mono text-ink-muted mt-0.5">{v.ref}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 Cols */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-canvas/85 border border-white/12 shadow-specular space-y-4">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-3xl font-extrabold text-white num-tabular">
                  {fmtBDT(selectedCampaign.totalCollected)}
                </span>
                <span className="text-xs font-bold text-purpose-light num-tabular">
                  {bnNum(selectedCampaign.progressPercent)}%{' '}
                  {tr(
                    `of ${fmtBDT(selectedCampaign.goalAmount)}`,
                    `/ লক্ষ্য ${fmtBDT(selectedCampaign.goalAmount)}`
                  )}
                </span>
              </div>

              <div className="mt-2.5 w-full h-2.5 rounded-full bg-white/10 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purpose via-purpose-light to-sky-electric transition-all duration-500"
                  style={{ width: `${selectedCampaign.progressPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-[10px] text-ink-muted block">
                  {tr('Held Vault', 'ভল্টে জমা')}
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-sky-electric num-tabular">
                  {fmtBDT(selectedCampaign.heldBalance)}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-[10px] text-ink-muted block">
                  {tr('Donors', 'দাতা')}
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-ink-primary inline-flex items-center gap-1 num-tabular">
                  <Users className="w-3 h-3 text-purpose-light" />
                  {bnNum(selectedCampaign.donorsCount)}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-[10px] text-ink-muted block">
                  {tr('Remaining', 'সময় বাকি')}
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-ink-primary inline-flex items-center gap-1 num-tabular">
                  <Calendar className="w-3 h-3 text-liquidity-high" />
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
                leftIcon={<HeartHandshake className="w-4 h-4" />}
                onClick={() => setDonateModalOpen(true)}
              >
                {tr('Donate Now', 'এখনই অনুদান দিন')}
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  leftIcon={<Share2 className="w-3.5 h-3.5" />}
                  onClick={() => setShareModalOpen(true)}
                >
                  {tr('Share Campaign', 'শেয়ার করুন')}
                </Button>
                <Button
                  variant="sky"
                  size="sm"
                  fullWidth
                  leftIcon={<PlusCircle className="w-3.5 h-3.5" />}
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
            <h3 className="text-base font-bold text-ink-primary">
              {tr('Case Narrative & Segregation Guarantee', 'উদ্যোগের বিবরণ ও তহবিল পৃথকীকরণ নিশ্চয়তা')}
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              {tr(selectedCampaign.story, selectedCampaign.storyBn)}
            </p>
          </Card>

          <Card className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-ink-primary">
                {tr('Itemized Cost & Disbursement Breakdown', 'খাতওয়ারি বাজেট ও ব্যয়ের বিবরণ')}
              </h3>
              <span className="text-xs font-bold text-ink-muted num-tabular">
                {tr('Target:', 'লক্ষ্য:')} {fmtBDT(selectedCampaign.goalAmount)}
              </span>
            </div>

            <div className="space-y-2.5">
              {selectedCampaign.budgetBreakdown.map((row, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-canvas/70 border border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="space-y-1">
                    <p className="text-xs sm:text-sm font-bold text-ink-primary">
                      {tr(row.item, row.itemBn)}
                    </p>
                    <Badge variant={getBudgetStatusVariant(row.status)}>
                      {tr(row.status, row.statusBn)}
                    </Badge>
                  </div>
                  <span className="text-sm sm:text-base font-extrabold text-ink-primary num-tabular">
                    {fmtBDT(row.amount)}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Guardian Multisig Governance Quorum */}
          {guardianList && (
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-liquidity-high" />
                  <h3 className="text-base font-bold text-ink-primary">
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
              <p className="text-xs text-ink-muted">
                {tr(
                  'No organizer withdrawal can leave the Purpose Vault without co-signatures from independent verifiers:',
                  'স্বাধীন যাচাইকারীদের যৌথ অনুমোদন ছাড়া সংগঠক পারপাস ভল্ট থেকে কোনো অর্থ উত্তোলন করতে পারেন না:'
                )}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                {guardianList.map((g, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-canvas/75 border border-white/[0.07] space-y-1.5"
                  >
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        idx < 2
                          ? 'bg-liquidity-high/15 text-liquidity-high border border-liquidity-high/30'
                          : 'bg-white/[0.06] text-ink-muted border border-white/10'
                      }`}
                    >
                      {idx < 2
                        ? tr('✓ Co-Signer Active', '✓ সক্রিয় অনুমোদনকারী')
                        : tr('Standby Verifier', 'বিকল্প যাচাইকারী')}
                    </span>
                    <p className="text-xs font-bold text-ink-primary leading-snug">{g}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right 5 Cols */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-ink-primary">
                {tr('Supporting Proof Documents', 'সহায়ক প্রমাণপত্র ও নথিসমূহ')}
              </h3>
              <Badge variant="demo">{tr('Demo Preview', 'ডেমো প্রিভিউ')}</Badge>
            </div>

            <div className="space-y-2.5">
              {selectedCampaign.supportingDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-2xl bg-canvas/75 border border-white/10 hover:border-purpose/35 transition-colors space-y-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-purpose/15 border border-purpose/30 flex items-center justify-center text-purpose-light shrink-0">
                      <FileCheck2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-ink-primary">
                        {tr(doc.title, doc.titleBn)}
                      </p>
                      <p className="text-[11px] text-ink-muted mt-0.5">
                        {tr(doc.issuer, doc.issuerBn)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                    <span className="text-[11px] font-mono text-sky-electric num-tabular">
                      {doc.docCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInspectDoc(doc)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-purpose-light hover:text-white transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{tr('Inspect Proof', 'প্রমাণপত্র দেখুন')}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3.5">
            <h3 className="text-base font-bold text-ink-primary">
              {tr('Verified Campaign Updates', 'যাচাইকৃত ক্যাম্পেইন আপডেট')}
            </h3>
            <div className="space-y-4">
              {selectedCampaign.updates.map((upd, idx) => (
                <div key={idx} className="relative pl-4 border-l-2 border-purpose/45 space-y-1">
                  <span className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-purpose-light" />
                  <p className="text-[11px] text-purpose-light font-semibold num-tabular">
                    {tr(upd.date, upd.dateBn)}
                  </p>
                  <p className="text-xs font-bold text-ink-primary">
                    {tr(upd.title, upd.titleBn)}
                  </p>
                  <p className="text-xs text-ink-muted leading-relaxed">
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
          <div className="p-3 rounded-xl bg-canvas/80 border border-white/10 flex justify-between text-xs">
            <span className="text-ink-muted">
              {tr('Your Personal Wallet Balance', 'আপনার পার্সোনাল ওয়ালেট ব্যালেন্স')}
            </span>
            <span className="font-bold text-ink-primary num-tabular">
              {fmtBDT(user.personalBalance)}
            </span>
          </div>

          <div>
            <label htmlFor="quick-donate-amt" className="block text-xs font-bold text-ink-primary mb-1.5">
              {tr('Contribution Amount (BDT)', 'অনুদানের পরিমাণ (টাকা)')}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-purpose-light">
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
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-canvas border border-white/15 focus:border-purpose focus:outline-none text-lg font-extrabold text-ink-primary num-tabular"
              />
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {[500, 1000, 2000, 5000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setQuickAmount(String(v))}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border num-tabular ${
                    Number(quickAmount) === v
                      ? 'bg-purpose/20 text-purpose-light border-purpose/50'
                      : 'bg-white/[0.04] text-ink-muted border-white/10'
                  }`}
                >
                  {fmtBDT(v)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="quick-donate-note" className="block text-xs font-bold text-ink-primary mb-1">
              {tr('Donor Message', 'দাতার বার্তা')}
            </label>
            <input
              id="quick-donate-note"
              type="text"
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-canvas border border-white/15 text-xs text-ink-primary"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-ink-muted cursor-pointer">
            <input
              type="checkbox"
              checked={quickAnon}
              onChange={(e) => setQuickAnon(e.target.checked)}
              className="accent-purpose"
            />
            <span>
              {tr(
                'Display as Anonymous Donor on Public Ledger',
                'পাবলিক লেজারে নাম প্রকাশে অনিচ্ছুক দাতা হিসেবে দেখান'
              )}
            </span>
          </label>

          {quickError && (
            <p className="text-xs text-liquidity-low font-semibold">{quickError}</p>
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
              size="sm"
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
            <StylizedQRCode code={selectedCampaign.id.toUpperCase()} accent="#8B5CF6" size={148} />
          </div>
          <div className="p-3 rounded-xl bg-canvas border border-white/10 flex items-center justify-between gap-2 text-xs">
            <span className="font-mono text-ink-muted truncate">{shareUrl}</span>
            <Button
              variant="secondary"
              size="xs"
              leftIcon={<Copy className="w-3.5 h-3.5" />}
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
            <div className="p-4 rounded-2xl bg-canvas border border-white/10 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-muted">
                  {tr('Issuing Institution', 'প্রদানকারী প্রতিষ্ঠান')}
                </span>
                <span className="font-bold text-ink-primary text-right">
                  {tr(inspectDoc.issuer, inspectDoc.issuerBn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">
                  {tr('Document Reference', 'নথির রেফারেন্স কোড')}
                </span>
                <span className="font-mono font-bold text-sky-electric">{inspectDoc.docCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">{tr('Date Verified', 'যাচাইয়ের তারিখ')}</span>
                <span className="text-ink-primary">{tr(inspectDoc.date, inspectDoc.dateBn)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">{tr('Verified Amount', 'যাচাইকৃত অঙ্ক')}</span>
                <span className="font-bold text-liquidity-high num-tabular">
                  {tr(inspectDoc.amountText, inspectDoc.amountTextBn)}
                </span>
              </div>
              <div className="h-px bg-white/[0.07]" />
              <p className="text-ink-muted leading-relaxed">
                {tr(inspectDoc.summary, inspectDoc.summaryBn)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-liquidity-high/10 border border-liquidity-high/30 flex items-center gap-2 text-xs text-liquidity-high">
              <ShieldCheck className="w-4 h-4 shrink-0" />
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
