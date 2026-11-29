import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Share2,
  ShieldCheck,
  FileSpreadsheet,
} from 'lucide-react';
import Modal from '../common/Modal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { usePurposePay } from '../../context/PurposePayContext';

export default function ReceiptModal({ transaction, isOpen, onClose }) {
  const { isBn, tr, fmtBDT, addToast } = usePurposePay();

  if (!transaction) return null;

  const isPurpose = transaction.walletType === 'PURPOSE';
  const isIncoming = transaction.direction === 'IN';
  const isCashOut = transaction.type === 'CASH_OUT';
  const isAssistanceGrant = transaction.type === 'ASSISTANCE_GRANT';

  const destinationLabel = isAssistanceGrant
    ? tr(
        transaction.campaignTitle || 'Flood Relief — Sylhet Student Drive',
        transaction.campaignTitleBn || 'বন্যা ত্রাণ — সিলেট শিক্ষার্থী উদ্যোগ'
      )
    : isPurpose
    ? tr(
        transaction.campaignTitle || 'Purpose campaign',
        transaction.campaignTitleBn || transaction.campaignTitle || 'পারপাস ক্যাম্পেইন'
      )
    : isCashOut
    ? tr('Agent counter cash-out', 'এজেন্ট কাউন্টার ক্যাশ-আউট')
    : transaction.recipientVerified === false &&
      transaction.counterparty === 'Unverified recipient'
    ? isBn
      ? `পরিচয় যাচাই হয়নি (${transaction.counterpartyPhone})`
      : `Unverified recipient (${transaction.counterpartyPhone})`
    : isBn
    ? `${transaction.counterpartyBn || transaction.counterparty}-এর পার্সোনাল ওয়ালেট`
    : `${transaction.counterparty}’s personal wallet`;

  const handleCopyTxn = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(transaction.txnId).catch(() => {});
    }
    addToast({
      title: 'Transaction ID Copied',
      titleBn: 'লেনদেন আইডি কপি করা হয়েছে',
      message: `${transaction.txnId} copied to clipboard.`,
      messageBn: `${transaction.txnId} ক্লিপবোর্ডে কপি হয়েছে।`,
      variant: 'info',
    });
  };

  const handleSimulateDownload = () => {
    addToast({
      title: 'Verified Receipt Saved (Demo)',
      titleBn: 'যাচাইকৃত রসিদ সংরক্ষিত হয়েছে (ডেমো)',
      message: `Signed digital voucher ${transaction.txnId}.pdf generated in prototype mode.`,
      messageBn: `স্বাক্ষরিত ডিজিটাল ভাউচার ${transaction.txnId}.pdf প্রোটোটাইপ মোডে তৈরি হয়েছে।`,
      variant: 'success',
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isAssistanceGrant
          ? tr('Private Assistance Receipt', 'ব্যক্তিগত সহায়তা রসিদ')
          : tr('Transaction Receipt', 'লেনদেনের রসিদ')
      }
      subtitle={
        isAssistanceGrant
          ? tr(
              'Campaign grant payout (demo) — personal wallet not charged',
              'ক্যাম্পেইন অনুদান বিতরণ (ডেমো) — ব্যক্তিগত ওয়ালেট থেকে কাটা হয়নি'
            )
          : tr('Demo in-app voucher (simulated)', 'ডেমো ইন-অ্যাপ পেমেন্ট ভাউচার (সিমুলেটেড)')
      }
    >
      <div className="space-y-4">
        <div className="relative rounded-card bg-surface-card shadow-card overflow-hidden">
          <div className="p-5 text-center">
            <div className="w-12 h-12 rounded-full bg-positive-soft text-positive flex items-center justify-center mx-auto mb-2.5">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <Badge variant={isPurpose ? 'purpose' : 'emerald'}>
              {tr(transaction.status, transaction.statusBn)}
            </Badge>
            <p className="mt-2.5 hero-balance text-ink num-tabular">
              {isIncoming ? '+' : '−'}
              {fmtBDT(transaction.amount)}
            </p>
            <p className="text-caption text-ink-muted mt-1 num-tabular">
              {tr(transaction.timestamp, transaction.timestampBn)}
            </p>
          </div>

          <div className="relative flex items-center justify-between my-1" aria-hidden="true">
            <span className="w-5 h-5 rounded-full bg-surface-canvas -ml-2.5 shrink-0" />
            <div className="flex-1 border-t border-dashed border-line-strong mx-1" />
            <span className="w-5 h-5 rounded-full bg-surface-canvas -mr-2.5 shrink-0" />
          </div>

          <div className="p-5 space-y-2.5 text-caption">
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink-muted">
                {tr('Transaction ID', 'লেনদেন আইডি')}
              </span>
              <button
                type="button"
                onClick={handleCopyTxn}
                className="press-scale inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-surface-sunken hover:bg-brand-soft font-mono font-medium text-ink num-tabular"
              >
                <span>{transaction.txnId}</span>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-start justify-between gap-3">
              <span className="text-ink-muted shrink-0">
                {isAssistanceGrant
                  ? tr('Household (private)', 'পরিবার (ব্যক্তিগত)')
                  : isIncoming
                  ? tr('Sender', 'প্রেরক')
                  : isCashOut
                  ? tr('Agent', 'এজেন্ট')
                  : tr('Recipient', 'প্রাপক')}
              </span>
              <span className="font-semibold text-ink text-right break-words">
                {tr(transaction.counterparty, transaction.counterpartyBn)}
              </span>
            </div>

            {isAssistanceGrant && (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted shrink-0">
                    {tr('Allocation ref', 'বরাদ্দ রেফারেন্স')}
                  </span>
                  <span className="font-mono font-semibold text-ink num-tabular text-right">
                    {transaction.allocationRef}
                  </span>
                </div>
                {transaction.pickupShopName && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-ink-muted shrink-0">
                      {tr('Pickup counter (private)', 'পিকআপ কাউন্টার (ব্যক্তিগত)')}
                    </span>
                    <span className="font-medium text-ink text-right break-words">
                      {tr(transaction.pickupShopName, transaction.pickupShopNameBn)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink-muted shrink-0">
                    {tr('Personal wallet charge', 'ব্যক্তিগত ওয়ালেট চার্জ')}
                  </span>
                  <Badge variant="emerald">
                    {tr('৳0 · Not charged', '৳০ · কাটা হয়নি')}
                  </Badge>
                </div>
              </>
            )}

            {!isIncoming && !isCashOut && typeof transaction.recipientVerified === 'boolean' && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-muted shrink-0">
                  {tr('Recipient identity', 'প্রাপকের পরিচয়')}
                </span>
                {transaction.recipientVerified ? (
                  <Badge variant="emerald">{tr('KYC Verified', 'কেওয়াইসি যাচাইকৃত')}</Badge>
                ) : (
                  <Badge variant="amber">
                    {tr('Unverified recipient', 'পরিচয় যাচাই হয়নি')}
                  </Badge>
                )}
              </div>
            )}

            <div className="flex items-start justify-between gap-3">
              <span className="text-ink-muted shrink-0">
                {isAssistanceGrant
                  ? tr('Funded by campaign', 'অর্থায়নকারী ক্যাম্পেইন')
                  : tr('Destination', 'গন্তব্য')}
              </span>
              <span className="font-semibold text-brand-ink text-right break-words">
                {destinationLabel}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-ink-muted">
                {tr('Account / Ref', 'অ্যাকাউন্ট / রেফারেন্স')}
              </span>
              <span className="text-ink font-mono num-tabular text-right">
                {transaction.counterpartyPhone}
              </span>
            </div>

            {isPurpose && !isAssistanceGrant && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink-muted">{tr('Donor visibility', 'দাতার পরিচয়')}</span>
                <span className="text-ink text-right">
                  {transaction.isAnonymous
                    ? tr('Anonymous donor', 'নাম প্রকাশে অনিচ্ছুক দাতা')
                    : tr('Named verified donor', 'নামসহ যাচাইকৃত দাতা')}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="text-ink-muted">{tr('Fee', 'ফি')}</span>
              <span className="text-positive font-semibold num-tabular">
                {tr('৳0', '৳০')}
              </span>
            </div>

            <div className="pt-2 border-t border-line">
              <span className="text-ink-muted block mb-1">
                {tr('Note / Purpose', 'নোট / উদ্দেশ্য')}
              </span>
              <p className="text-ink bg-surface-canvas p-2.5 rounded-btn break-words">
                “{tr(transaction.note, transaction.noteBn)}”
              </p>
            </div>
          </div>
        </div>

        <div className="px-3.5 py-2.5 rounded-pill bg-surface-card shadow-card flex items-center gap-2.5 text-caption text-ink">
          <ShieldCheck className="w-4 h-4 text-positive shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">
              {tr('Only in-app receipts confirm payment.', 'শুধুমাত্র ইন-অ্যাপ রসিদ পেমেন্ট নিশ্চিত করে।')}
            </strong>{' '}
            {tr(
              'Fake SMS screenshots never change wallet balances.',
              'ভুয়া SMS স্ক্রিনশটে কখনো ব্যালেন্স পরিবর্তন হয় না।'
            )}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
          <Button
            variant="secondary"
            size="md"
            fullWidth
            leftIcon={<Share2 className="w-4 h-4" aria-hidden="true" />}
            onClick={handleSimulateDownload}
          >
            {tr('Save / Share receipt', 'রসিদ সংরক্ষণ / শেয়ার')}
          </Button>
          {isPurpose && (
            <Link
              to={transaction.campaignId ? `/ledger/${transaction.campaignId}` : '/ledger'}
              onClick={onClose}
              className="w-full"
            >
              <Button
                variant="primary"
                size="md"
                fullWidth
                leftIcon={<FileSpreadsheet className="w-4 h-4" aria-hidden="true" />}
              >
                {tr('View on Public Ledger', 'পাবলিক লেজারে দেখুন')}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Modal>
  );
}
