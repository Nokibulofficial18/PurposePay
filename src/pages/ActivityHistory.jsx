import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  History,
  CheckCircle2,
  Copy,
  ShieldCheck,
  ShieldAlert,
  FileSpreadsheet,
  Share2,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import TransactionRow from '../components/wallet/TransactionRow';

function getDateGroupLabel(txn, isBn) {
  const raw = isBn ? txn.timestampBn || txn.timestamp || '' : txn.timestamp || '';
  if (!raw) return isBn ? 'অন্যান্য' : 'Other';
  if (raw.includes('·')) return raw.split('·')[0].trim();
  if (raw.includes(',')) {
    const parts = raw.split(',');
    return parts.length >= 2 ? `${parts[0].trim()}, ${parts[1].trim()}` : parts[0].trim();
  }
  return raw;
}

function InlineReceiptDetails({ transaction, onCopyTxn, onSaveDemo, tr, isBn, fmtBDT }) {
  if (!transaction) {
    return (
      <Card padding="p-6" className="text-center text-caption text-ink-muted">
        {tr(
          'Select any transaction from the statement to inspect its receipt, ID, and notes.',
          'রসিদ, লেনদেন আইডি এবং নোট দেখতে তালিকা থেকে যেকোনো লেনদেন নির্বাচন করুন।'
        )}
      </Card>
    );
  }

  const isPurpose = transaction.walletType === 'PURPOSE';
  const isIncoming = transaction.direction === 'IN';
  const isCashOut = transaction.type === 'CASH_OUT';

  const destinationLabel = isPurpose
    ? tr(
        transaction.campaignTitle || 'Purpose campaign',
        transaction.campaignTitleBn || transaction.campaignTitle || 'পারপাস ক্যাম্পেইন'
      )
    : isCashOut
    ? tr('Agent counter cash-out', 'এজেন্ট কাউন্টার ক্যাশ-আউট')
    : transaction.recipientVerified === false && transaction.counterparty === 'Unverified recipient'
    ? isBn
      ? `পরিচয় যাচাই হয়নি (${transaction.counterpartyPhone})`
      : `Unverified recipient (${transaction.counterpartyPhone})`
    : isBn
    ? `${transaction.counterpartyBn || transaction.counterparty}-এর পার্সোনাল ওয়ালেট`
    : `${transaction.counterparty}’s personal wallet`;

  return (
    <Card
      key={transaction.id}
      padding="p-5"
      data-testid="desktop-inline-receipt"
      className="space-y-4 animate-page-enter"
    >
      <div className="pb-4 border-b border-line flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Badge
            variant={isPurpose ? 'purpose' : 'emerald'}
            icon={<CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />}
          >
            {tr(transaction.status, transaction.statusBn)}
          </Badge>
          <p className="text-display font-semibold text-ink num-tabular mt-2">
            {isIncoming ? '+' : '−'}
            {fmtBDT(transaction.amount)}
          </p>
          <p className="text-micro text-ink-muted num-tabular mt-0.5">
            {tr(transaction.timestamp, transaction.timestampBn)}
          </p>
        </div>
        <span className="text-micro text-ink-muted shrink-0">
          {tr('In-app receipt', 'ইন-অ্যাপ রসিদ')}
        </span>
      </div>

      <dl className="space-y-2.5 text-caption">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-ink-muted">{tr('Transaction ID', 'লেনদেন আইডি')}</dt>
          <dd>
            <button
              type="button"
              onClick={() => onCopyTxn(transaction.txnId)}
              className="press-scale inline-flex items-center gap-1.5 min-h-[32px] px-2.5 rounded-btn bg-surface-sunken hover:bg-brand-soft font-mono text-micro text-ink num-tabular"
            >
              <span>{transaction.txnId}</span>
              <Copy className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </dd>
        </div>

        <div className="flex items-start justify-between gap-3">
          <dt className="text-ink-muted shrink-0">
            {isIncoming
              ? tr('Sender', 'প্রেরক')
              : isCashOut
              ? tr('Agent', 'এজেন্ট')
              : tr('Recipient', 'প্রাপক')}
          </dt>
          <dd className="font-medium text-ink text-right break-words">
            {tr(transaction.counterparty, transaction.counterpartyBn)}
          </dd>
        </div>

        {!isIncoming && !isCashOut && typeof transaction.recipientVerified === 'boolean' && (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-muted shrink-0">{tr('Identity', 'পরিচয়')}</dt>
            <dd>
              {transaction.recipientVerified ? (
                <Badge
                  variant="emerald"
                  icon={<ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />}
                >
                  {tr('KYC Verified', 'কেওয়াইসি যাচাইকৃত')}
                </Badge>
              ) : (
                <Badge
                  variant="amber"
                  icon={<ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} />}
                >
                  {tr('Unverified recipient', 'পরিচয় যাচাই হয়নি')}
                </Badge>
              )}
            </dd>
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <dt className="text-ink-muted shrink-0">{tr('Destination', 'গন্তব্য')}</dt>
          <dd className="font-medium text-brand-ink text-right break-words">{destinationLabel}</dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-ink-muted">{tr('Account / ref', 'অ্যাকাউন্ট / রেফারেন্স')}</dt>
          <dd className="font-mono text-micro text-ink num-tabular text-right">
            {transaction.counterpartyPhone}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3">
          <dt className="text-ink-muted">{tr('Fee', 'ফি')}</dt>
          <dd className="font-medium text-positive num-tabular">{tr('৳0', '৳০')}</dd>
        </div>

        <div className="pt-2.5 border-t border-line">
          <dt className="text-ink-muted mb-1">{tr('Note / voucher', 'নোট / ভাউচার')}</dt>
          <dd className="text-ink bg-surface-canvas border border-line p-2.5 rounded-btn break-words">
            {tr(transaction.note, transaction.noteBn)}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          leftIcon={<Share2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
          onClick={() => onSaveDemo(transaction.txnId)}
        >
          {tr('Save voucher', 'রসিদ সংরক্ষণ')}
        </Button>
        {isPurpose && (
          <Link
            to={transaction.campaignId ? `/ledger/${transaction.campaignId}` : '/ledger'}
            className="flex-1"
          >
            <Button
              variant="primary"
              size="sm"
              fullWidth
              leftIcon={<FileSpreadsheet className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />}
            >
              {tr('Public Ledger', 'পাবলিক লেজার')}
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}

/*
 * Activity Statement:
 * - Single chronological statement grouped by date; rows show Counterparty, Personal/Purpose/Cash out, and right-aligned signed ৳ amount.
 * - Long transaction IDs, notes, and voucher metadata live inside the receipt.
 * - Desktop: selected receipt fills the right-hand column.
 * - Mobile: selecting a row opens the same receipt as a sheet and restores scroll position on close.
 */
export default function ActivityHistory() {
  const { isBn, tr, bnNum, fmtBDT, transactions, addToast } = usePurposePay();

  const [historyFilter, setHistoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTxnId, setSelectedTxnId] = useState(() => transactions[0]?.id || null);
  const [mobileSheetTxn, setMobileSheetTxn] = useState(null);
  const savedScrollYRef = useRef(0);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((txn) => {
      if (historyFilter === 'PURPOSE' && txn.walletType !== 'PURPOSE') return false;
      if (historyFilter === 'CASH_OUT' && txn.type !== 'CASH_OUT') return false;
      if (
        historyFilter === 'PERSONAL' &&
        (txn.walletType !== 'PERSONAL' || txn.type === 'CASH_OUT')
      ) {
        return false;
      }

      if (q) {
        const hayEn = `${txn.counterparty} ${txn.note} ${txn.txnId} ${
          txn.campaignTitle || ''
        }`.toLowerCase();
        const hayBn = `${txn.counterpartyBn || ''} ${txn.noteBn || ''} ${
          txn.campaignTitleBn || ''
        }`;
        if (!hayEn.includes(q) && !hayBn.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, historyFilter, searchQuery]);

  // Group filtered chronological statement by date
  const groupedByDate = useMemo(() => {
    const groups = [];
    const indexByDate = new Map();
    filteredHistory.forEach((txn) => {
      const label = getDateGroupLabel(txn, isBn);
      if (!indexByDate.has(label)) {
        indexByDate.set(label, groups.length);
        groups.push({ label, items: [] });
      }
      groups[indexByDate.get(label)].items.push(txn);
    });
    return groups;
  }, [filteredHistory, isBn]);

  const activeDesktopTxn = useMemo(() => {
    const found = filteredHistory.find((t) => t.id === selectedTxnId);
    return found || filteredHistory[0] || null;
  }, [filteredHistory, selectedTxnId]);

  useEffect(() => {
    if (!activeDesktopTxn && filteredHistory.length > 0) {
      setSelectedTxnId(filteredHistory[0].id);
    }
  }, [activeDesktopTxn, filteredHistory]);

  const handleSelectRow = (txn) => {
    setSelectedTxnId(txn.id);
    const isDesktop =
      typeof window !== 'undefined' && window.matchMedia?.('(min-width: 1280px)').matches;
    if (!isDesktop) {
      savedScrollYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;
      setMobileSheetTxn(txn);
    }
  };

  const handleCloseMobileSheet = () => {
    const restoreY = savedScrollYRef.current;
    setMobileSheetTxn(null);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo({ top: restoreY, behavior: 'auto' });
      });
    });
  };

  const handleCopyTxn = (txnId) => {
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

  const handleSaveDemo = (txnId) => {
    addToast({
      title: 'Receipt saved (demo)',
      titleBn: 'রসিদ সংরক্ষিত হয়েছে (ডেমো)',
      message: `Demo voucher ${txnId}.pdf generated locally.`,
      messageBn: `ডেমো ভাউচার ${txnId}.pdf লোকালি তৈরি হয়েছে।`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6 w-full">
      {/* Page Heading */}
      <div data-stage="heading">
        <h1 className="page-heading text-ink">{tr('Activity', 'লেনদেন ইতিহাস')}</h1>
        <p className="text-caption text-ink-muted mt-1">
          {tr(
            'Chronological statement grouped by date. Select any row to inspect its full receipt.',
            'তারিখ অনুযায়ী ধারাবাহিক বিবরণী। পূর্ণ রসিদ দেখতে যেকোনো সারিতে ক্লিক করুন।'
          )}
        </p>
      </div>

      {/* Filters & Search */}
      <div
        data-stage="controls"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            {
              id: 'ALL',
              label: tr(`All (${transactions.length})`, `সব (${bnNum(transactions.length)})`),
            },
            { id: 'PERSONAL', label: tr('Personal', 'পার্সোনাল') },
            { id: 'PURPOSE', label: tr('Purpose', 'পারপাস') },
            { id: 'CASH_OUT', label: tr('Cash out', 'ক্যাশ আউট') },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setHistoryFilter(tab.id)}
              aria-pressed={historyFilter === tab.id}
              className={`press-scale shrink-0 min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-btn text-caption font-medium border num-tabular ${
                historyFilter === tab.id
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
            placeholder={tr('Search counterparty or note', 'প্রাপক বা নোট খুঁজুন')}
            aria-label={tr('Search transactions', 'লেনদেন খুঁজুন')}
            className="w-full min-h-[44px] sm:min-h-[36px] pl-9 pr-3 rounded-btn bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-caption text-ink placeholder:text-ink-subtle"
          />
        </div>
      </div>

      {/* Asymmetric Statement (Left 7) + Desktop Inline Receipt Panel (Right 5) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div data-stage="primary" className="xl:col-span-7 min-w-0 space-y-5">
          {groupedByDate.length === 0 ? (
            <EmptyState
              icon={<History className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />}
              title={tr('No matching activity', 'কোনো মিলে যাওয়া লেনদেন নেই')}
              description={tr(
                'Try another filter or clear your search term.',
                'অন্য একটি ফিল্টার চেষ্টা করুন অথবা সার্চ মুছে ফেলুন।'
              )}
              actionLabel={tr('Show all activity', 'সব লেনদেন দেখান')}
              onAction={() => {
                setHistoryFilter('ALL');
                setSearchQuery('');
              }}
            />
          ) : (
            groupedByDate.map((group) => (
              <section key={group.label} className="space-y-2">
                <h2 className="text-micro font-medium text-ink-muted px-1 num-tabular">
                  {group.label}
                </h2>
                <Card padding="p-0" className="overflow-hidden divide-y divide-line">
                  {group.items.map((txn) => (
                    <TransactionRow
                      key={txn.id}
                      transaction={txn}
                      divided
                      showDate={false}
                      selected={activeDesktopTxn?.id === txn.id}
                      onSelect={handleSelectRow}
                    />
                  ))}
                </Card>
              </section>
            ))
          )}
        </div>

        {/* Desktop Inline Receipt Column */}
        <aside
          data-stage="secondary"
          className="hidden xl:block xl:col-span-5 xl:sticky xl:top-20 min-w-0"
        >
          <InlineReceiptDetails
            transaction={activeDesktopTxn}
            onCopyTxn={handleCopyTxn}
            onSaveDemo={handleSaveDemo}
            tr={tr}
            isBn={isBn}
            fmtBDT={fmtBDT}
          />
        </aside>
      </div>

      {/* Mobile Receipt Sheet (restores scroll position on close) */}
      <Modal
        isOpen={Boolean(mobileSheetTxn)}
        onClose={handleCloseMobileSheet}
        title={tr('Transaction receipt', 'লেনদেনের রসিদ')}
        subtitle={tr('In-app voucher (demo)', 'ইন-অ্যাপ ভাউচার (ডেমো)')}
      >
        <InlineReceiptDetails
          transaction={mobileSheetTxn}
          onCopyTxn={handleCopyTxn}
          onSaveDemo={handleSaveDemo}
          tr={tr}
          isBn={isBn}
          fmtBDT={fmtBDT}
        />
      </Modal>
    </div>
  );
}
