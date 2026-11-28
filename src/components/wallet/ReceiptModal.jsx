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
  const { tr, fmtBDT, addToast } = usePurposePay();

  if (!transaction) return null;

  const isPurpose = transaction.walletType === 'PURPOSE';
  const isIncoming = transaction.direction === 'IN';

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
      title={tr('Official In-App Payment Voucher', 'অফিশিয়াল ইন-অ্যাপ পেমেন্ট ভাউচার')}
      subtitle={tr(
        'Simulated Demo Receipt — Verified on PurposePay Layer',
        'সিমুলেটেড ডেমো রসিদ — পারপাস-পে স্তরে যাচাইকৃত'
      )}
    >
      <div className="space-y-4">
        <div className="relative rounded-card bg-surface-card shadow-card overflow-hidden">
          <div className="p-5 text-center">
            <div className="w-12 h-12 rounded-full bg-positive-soft text-positive flex items-center justify-center mx-auto mb-2.5">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <Badge variant={isPurpose ? 'purpose' : 'emerald'}>
              {isPurpose
                ? tr('Purpose Wallet · Publicly Audited', 'পারপাস ওয়ালেট · পাবলিক অডিটকৃত')
                : tr(transaction.status, transaction.statusBn)}
            </Badge>
            <p className="mt-3 text-display text-ink num-tabular">
              {isIncoming ? '+' : ''}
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
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">
                {tr('Transaction Reference', 'লেনদেন রেফারেন্স আইডি')}
              </span>
              <button
                type="button"
                onClick={handleCopyTxn}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-surface-sunken hover:bg-brand-soft font-mono font-medium text-ink transition-colors num-tabular"
              >
                <span>{transaction.txnId}</span>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">
                {isIncoming
                  ? tr('Verified Sender', 'যাচাইকৃত প্রেরক')
                  : tr('Verified Recipient / Agent', 'যাচাইকৃত প্রাপক / এজেন্ট')}
              </span>
              <span className="font-semibold text-ink text-right">
                {tr(transaction.counterparty, transaction.counterpartyBn)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">
                {tr('Account / Counter Ref', 'অ্যাকাউন্ট / কাউন্টার রেফারেন্স')}
              </span>
              <span className="text-ink font-mono num-tabular">
                {transaction.counterpartyPhone}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">{tr('Wallet Routing', 'গন্তব্য ওয়ালেট')}</span>
              <span className="font-semibold text-ink text-right">
                {isPurpose
                  ? `${tr('Purpose Vault', 'পারপাস ভল্ট')} (${tr(
                      transaction.campaignTitle,
                      transaction.campaignTitleBn
                    )})`
                  : tr('Personal Everyday Wallet', 'পার্সোনাল দৈনন্দিন ওয়ালেট')}
              </span>
            </div>

            {isPurpose && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">{tr('Donor Identity Mode', 'দাতার পরিচয় মোড')}</span>
                <span className="text-ink">
                  {transaction.isAnonymous
                    ? tr('Anonymous Donor', 'নাম প্রকাশে অনিচ্ছুক দাতা')
                    : tr('Named Verified Donor', 'নামসহ যাচাইকৃত দাতা')}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">{tr('PurposePay Layer Fee', 'পারপাস-পে ফি')}</span>
              <span className="text-positive font-semibold num-tabular">
                {tr('৳0 (Free)', '৳০ (ফ্রি)')}
              </span>
            </div>

            <div className="pt-2 border-t border-line">
              <span className="text-ink-muted block mb-1">
                {tr('Attached Note / Purpose', 'সংযুক্ত নোট / উদ্দেশ্য')}
              </span>
              <p className="text-ink bg-surface-canvas p-2.5 rounded-btn italic">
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
              'Unverified SMS texts never settle PurposePay balances.',
              'যাচাইবিহীন SMS বার্তায় কখনো পারপাস-পে ব্যালেন্স নিষ্পত্তি হয় না।'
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
            {tr('Share / Save Voucher', 'ভাউচার শেয়ার / সংরক্ষণ')}
          </Button>
          {isPurpose && (
            <Link to="/ledger" onClick={onClose} className="w-full">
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
