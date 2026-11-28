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
        <div className="relative rounded-2xl bg-[#0B101E] border border-white/10 overflow-hidden">
          <div className="p-5 text-center bg-gradient-to-b from-liquidity-high/[0.08] to-transparent">
            <div className="w-12 h-12 rounded-2xl bg-liquidity-high/15 border border-liquidity-high/35 text-liquidity-high shadow-emerald-glow flex items-center justify-center mx-auto mb-2.5">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <Badge variant={isPurpose ? 'purpose' : 'emerald'}>
              {isPurpose
                ? tr('Purpose Wallet · Publicly Audited', 'পারপাস ওয়ালেট · পাবলিক অডিটকৃত')
                : tr(transaction.status, transaction.statusBn)}
            </Badge>
            <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-white num-tabular tracking-tight">
              {isIncoming ? '+' : ''}
              {fmtBDT(transaction.amount)}
            </p>
            <p className="text-xs text-ink-muted mt-1 num-tabular">
              {tr(transaction.timestamp, transaction.timestampBn)}
            </p>
          </div>

          <div className="relative flex items-center justify-between my-1">
            <span className="w-5 h-5 rounded-full bg-[#151C2F] border border-white/10 -ml-2.5 shrink-0" />
            <div className="flex-1 border-t border-dashed border-white/15 mx-1" />
            <span className="w-5 h-5 rounded-full bg-[#151C2F] border border-white/10 -mr-2.5 shrink-0" />
          </div>

          <div className="p-5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">
                {tr('Transaction Reference', 'লেনদেন রেফারেন্স আইডি')}
              </span>
              <button
                type="button"
                onClick={handleCopyTxn}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-sky-electric/10 border border-sky-electric/25 font-mono font-bold text-sky-electric hover:bg-sky-electric/20 transition-colors num-tabular"
              >
                <span>{transaction.txnId}</span>
                <Copy className="w-3 h-3" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">
                {isIncoming
                  ? tr('Verified Sender', 'যাচাইকৃত প্রেরক')
                  : tr('Verified Recipient / Agent', 'যাচাইকৃত প্রাপক / এজেন্ট')}
              </span>
              <span className="font-bold text-ink-primary text-right">
                {tr(transaction.counterparty, transaction.counterpartyBn)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">
                {tr('Account / Counter Ref', 'অ্যাকাউন্ট / কাউন্টার রেফারেন্স')}
              </span>
              <span className="text-ink-primary font-mono num-tabular">
                {transaction.counterpartyPhone}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">{tr('Wallet Routing', 'গন্তব্য ওয়ালেট')}</span>
              <span className="font-bold text-ink-primary text-right">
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
                <span className="text-ink-primary">
                  {transaction.isAnonymous
                    ? tr('Anonymous Donor', 'নাম প্রকাশে অনিচ্ছুক দাতা')
                    : tr('Named Verified Donor', 'নামসহ যাচাইকৃত দাতা')}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">{tr('PurposePay Layer Fee', 'পারপাস-পে ফি')}</span>
              <span className="text-liquidity-high font-bold num-tabular">
                {tr('৳0 (Free)', '৳০ (ফ্রি)')}
              </span>
            </div>

            <div className="pt-2 border-t border-white/[0.06]">
              <span className="text-ink-muted block mb-1">
                {tr('Attached Note / Purpose', 'সংযুক্ত নোট / উদ্দেশ্য')}
              </span>
              <p className="text-ink-primary bg-white/[0.03] p-2.5 rounded-xl border border-white/[0.05] italic">
                “{tr(transaction.note, transaction.noteBn)}”
              </p>
            </div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-sky-electric/[0.08] border border-sky-electric/25 flex items-center gap-2.5 text-xs text-sky-100">
          <ShieldCheck className="w-4 h-4 text-sky-electric shrink-0" />
          <span>
            <strong>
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
            leftIcon={<Share2 className="w-4 h-4" />}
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
                leftIcon={<FileSpreadsheet className="w-4 h-4" />}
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
