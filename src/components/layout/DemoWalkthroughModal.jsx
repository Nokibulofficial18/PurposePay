import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  MapPin,
  Send,
  FileSpreadsheet,
  BellRing,
  ChevronRight,
  ShieldCheck,
  HandCoins,
} from 'lucide-react';
import Modal from '../common/Modal';
import Badge from '../common/Badge';
import { UserAvatar } from '../../assets/BrandAssets';
import { usePurposePay } from '../../context/PurposePayContext';

export default function DemoWalkthroughModal() {
  const navigate = useNavigate();
  const {
    tr,
    recipients,
    flagshipCampaign,
    isDemoWalkthroughOpen,
    setIsDemoWalkthroughOpen,
    setIsNotificationOpen,
    setSendPreFill,
    setAssistanceDemoRole,
  } = usePurposePay();

  const closeAndGo = (path) => {
    setIsDemoWalkthroughOpen(false);
    navigate(path);
  };

  const handleSelectTestRecipient = (rec) => {
    setSendPreFill({
      recipientId: rec.id,
      walletType: rec.activeCampaignId ? 'PURPOSE' : 'PERSONAL',
      campaignId: rec.activeCampaignId || null,
      suggestedAmount: '2000',
    });
    setIsDemoWalkthroughOpen(false);
    navigate('/send');
  };

  const handlePreviewRichSend = () => {
    setIsDemoWalkthroughOpen(false);
    setIsNotificationOpen(true);
  };

  const steps = [
    {
      num: '1',
      title: tr('Find cash & lock a 15-minute hold', 'ক্যাশ খুঁজুন ও ১৫ মিনিটের জন্য রিজার্ভ করুন'),
      desc: tr(
        'Enter how much cash you need, see nearby agents with safe cash bands, and reserve physical cash.',
        'আপনার কত টাকা ক্যাশ প্রয়োজন তা লিখুন, নিরাপদ ক্যাশ ব্যান্ডসহ কাছের এজেন্ট দেখুন এবং ক্যাশ রিজার্ভ করুন।'
      ),
      icon: MapPin,
      onClick: () => closeAndGo('/agents?cashout=1'),
    },
    {
      num: '2',
      title: tr('Send to a personal wallet or campaign', 'পার্সোনাল ওয়ালেট বা ক্যাম্পেইনে টাকা পাঠান'),
      desc: tr(
        'Route money privately to a personal wallet or transparently into a segregated campaign vault.',
        'ব্যক্তিগত ওয়ালেটে গোপনীয়ভাবে অথবা পৃথক ক্যাম্পেইন ভল্টে স্বচ্ছতার সাথে টাকা পাঠান।'
      ),
      icon: Send,
      onClick: () => {
        setSendPreFill({
          recipientId: 'rec-nadia',
          walletType: 'PURPOSE',
          campaignId: flagshipCampaign.id,
          suggestedAmount: '2000',
        });
        closeAndGo('/send');
      },
    },
    {
      num: '3',
      title: tr('Verify how campaign funds were spent', 'ক্যাম্পেইনের অর্থ কীভাবে খরচ হয়েছে তা যাচাই করুন'),
      desc: tr(
        'Inspect total raised, total spent, remaining funds, and expandable proof vouchers on the Public Ledger.',
        'মোট সংগৃহীত, মোট ব্যয়কৃত, অবশিষ্ট তহবিল এবং প্রমাণ ভাউচার পাবলিক লেজারে যাচাই করুন।'
      ),
      icon: FileSpreadsheet,
      onClick: () =>
        closeAndGo(flagshipCampaign ? `/ledger/${flagshipCampaign.id}` : '/ledger'),
    },
    {
      num: '4',
      title: tr('Try assistance pickup', 'সহায়তা সংগ্রহ চেষ্টা করুন'),
      desc: tr(
        'Step through Sylhet Flood Relief’s ৳3,000 household grant across Organizer, Recipient, and Agent views without charging personal balance.',
        'ব্যক্তিগত ব্যালেন্স না কেটেই সংগঠক, প্রাপক ও এজেন্ট ভূমিকায় সিলেট বন্যা ত্রাণের ৳৩,০০০ সহায়তা সংগ্রহ দেখুন।'
      ),
      icon: HandCoins,
      onClick: () => {
        setAssistanceDemoRole('ORGANIZER');
        closeAndGo('/campaigns/camp-sylhet?assistance=1');
      },
    },
  ];

  return (
    <Modal
      isOpen={isDemoWalkthroughOpen}
      onClose={() => setIsDemoWalkthroughOpen(false)}
      title={tr('Demo walkthrough', 'ডেমো গাইড ও পরীক্ষা')}
      subtitle={tr(
        'Simulated Round 1 prototype — balances and receipts run locally in your browser',
        'সিমুলেটেড রাউন্ড ১ প্রোটোটাইপ — সব ব্যালেন্স ও রসিদ আপনার ব্রাউজারে লোকালি চলে'
      )}
      maxWidth="max-w-xl"
    >
      <div className="space-y-5">
        {/* Guided 3-Step Flow */}
        <div className="space-y-2.5">
          <p className="text-caption font-semibold text-ink">
            {tr('Guided walkthrough steps', 'ধাপে ধাপে ডেমো পরীক্ষা')}
          </p>
          {steps.map(({ num, title, desc, icon: Icon, onClick }) => (
            <button
              key={num}
              type="button"
              onClick={onClick}
              className="press-scale w-full p-3.5 rounded-row bg-surface-card hover:shadow-raised text-left flex items-start gap-3 shadow-card"
            >
              <span className="w-9 h-9 rounded-full bg-brand-soft text-brand-ink font-semibold text-caption flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-card-title text-ink">
                  {num}. {title}
                </p>
                <p className="text-caption text-ink-muted mt-0.5">{desc}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-ink-muted shrink-0 self-center" aria-hidden="true" />
            </button>
          ))}
        </div>

        {/* Rich Send Alert Preview */}
        <div className="p-3.5 rounded-row bg-surface-card shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-9 h-9 rounded-full bg-positive-soft text-positive flex items-center justify-center shrink-0">
              <BellRing className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-card-title text-ink">
                {tr('Preview Rich Send alerts', 'রিচ সেন্ড অ্যালার্ট দেখুন')}
              </p>
              <p className="text-caption text-ink-muted">
                {tr(
                  'See how verified in-app payment alerts protect against fake SMS screenshots.',
                  'দেখুন কীভাবে যাচাইকৃত ইন-অ্যাপ অ্যালার্ট ভুয়া SMS স্ক্রিনশট প্রতারণা রোধ করে।'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handlePreviewRichSend}
            className="press-scale min-h-[40px] px-4 py-2 rounded-btn bg-surface-ink text-ink-inverse text-caption font-medium shrink-0"
          >
            {tr('Open alerts', 'অ্যালার্ট খুলুন')}
          </button>
        </div>

        {/* Judge Test Accounts */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-caption font-semibold text-ink flex items-center gap-1.5">
              <Users className="w-4 h-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
              <span>{tr('Test recipient accounts (PIN: 1234)', 'পরীক্ষামূলক প্রাপক অ্যাকাউন্ট (পিন: ১২৩৪)')}</span>
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {recipients.map((rec) => {
              const hasPurpose = Boolean(rec.activeCampaignId);
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => handleSelectTestRecipient(rec)}
                  className="press-scale p-3 rounded-row bg-surface-card hover:shadow-raised shadow-card text-left flex items-center gap-3"
                >
                  <UserAvatar
                    name={rec.name}
                    color={rec.avatarColor}
                    size="sm"
                    verified={rec.kycVerified}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-caption font-semibold text-ink truncate">
                      {tr(rec.name, rec.nameBn)}
                    </p>
                    <p className="text-micro font-mono text-ink-muted num-tabular truncate">
                      {rec.phone}
                    </p>
                    <Badge variant={hasPurpose ? 'purpose' : 'neutral'} className="mt-1">
                      {hasPurpose
                        ? tr('Personal + Campaign', 'পার্সোনাল + ক্যাম্পেইন')
                        : tr('Personal only', 'শুধু পার্সোনাল')}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-3 rounded-pill bg-caution-soft text-caution text-micro flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {tr(
              'Simulated demo data — no real MFS funds are moved or stored externally.',
              'সিমুলেটেড ডেমো ডেটা — কোনো প্রকৃত এমএফএস অর্থ স্থানান্তর বা বাহ্যিক সার্ভারে সংরক্ষিত হয় না।'
            )}
          </span>
        </div>
      </div>
    </Modal>
  );
}
