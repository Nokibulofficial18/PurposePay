import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake, ShieldCheck } from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import WalletBalanceCard from '../components/wallet/WalletBalanceCard';
import TransactionRow from '../components/wallet/TransactionRow';
import ActiveReservationBanner from '../components/agents/ActiveReservationBanner';
import Card from '../components/common/Card';

// Stagger secondary sections only on first entry in the session
let hasEnteredHomeOnce = false;

export default function HomeDashboard() {
  const {
    isBn,
    t,
    tr,
    bnNum,
    fmtBDT,
    user,
    flagshipCampaign,
    transactions,
    setActiveReceiptModal,
  } = usePurposePay();

  const shouldStaggerSecondary = !hasEnteredHomeOnce;

  useEffect(() => {
    hasEnteredHomeOnce = true;
  }, []);

  return (
    <div className="space-y-6 sm:space-y-7 max-w-4xl">
      {/* 1. Primary Hero: Personal Balance + Send Money & Cash Out (revealed immediately, zero delay) */}
      <section aria-label={tr('Personal balance and primary actions', 'ব্যক্তিগত ব্যালেন্স ও প্রধান কাজ')}>
        <WalletBalanceCard user={user} />
      </section>

      {/* Active Cash Reservation Hold Banner (only rendered after reservation succeeds) */}
      <ActiveReservationBanner />

      {/* 2. Secondary Summary: Active Campaign (never styled as a spendable wallet) */}
      {flagshipCampaign && (
        <section
          aria-label={tr('Active campaign summary', 'সক্রিয় ক্যাম্পেইন সংক্ষেপ')}
          style={shouldStaggerSecondary ? { animationDelay: '60ms' } : undefined}
          className={shouldStaggerSecondary ? 'animate-page-enter' : ''}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h2 className="text-title text-ink">
              {tr('Active campaign', 'সক্রিয় ক্যাম্পেইন')}
            </h2>
          </div>

          <Card padding="p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-brand-soft text-brand-ink flex items-center justify-center shrink-0 mt-0.5">
                    <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-card-title text-ink leading-snug">
                      {tr(flagshipCampaign.title, flagshipCampaign.titleBn)}
                    </h3>
                    <p className="text-caption text-ink font-medium num-tabular mt-0.5">
                      {isBn ? (
                        <>
                          {fmtBDT(flagshipCampaign.goalAmount)} লক্ষ্যের মধ্যে{' '}
                          <strong className="font-semibold text-positive">
                            {fmtBDT(flagshipCampaign.totalCollected)} সংগৃহীত
                          </strong>
                        </>
                      ) : (
                        <>
                          <strong className="font-semibold text-positive">
                            {fmtBDT(flagshipCampaign.totalCollected)} raised
                          </strong>{' '}
                          of {fmtBDT(flagshipCampaign.goalAmount)}
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-surface-sunken overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-progress"
                    style={{ width: `${flagshipCampaign.progressPercent}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-ink-muted num-tabular">
                  <span className="inline-flex items-center gap-1 text-positive font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {tr('2-of-3 guardian approvals', '২/৩ অভিভাবক অনুমোদন')}
                  </span>
                  <span>
                    {tr(
                      `${flagshipCampaign.donorsCount} donors · ${fmtBDT(flagshipCampaign.totalOutflow)} spent with proof`,
                      `${bnNum(flagshipCampaign.donorsCount)} জন দাতা · প্রমাণসহ ব্যয় ${fmtBDT(flagshipCampaign.totalOutflow)}`
                    )}
                  </span>
                </div>
              </div>

              <div className="sm:shrink-0">
                <Link
                  to="/campaigns"
                  className="press-scale w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-btn bg-surface-ink hover:bg-surface-dark-3 text-ink-inverse text-body font-medium inline-flex items-center justify-center gap-2"
                >
                  <span>{tr('View campaign', 'ক্যাম্পেইন দেখুন')}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* 3. Chronological Recent Activity List */}
      <section
        aria-label={t('recentTransactions')}
        style={shouldStaggerSecondary ? { animationDelay: '110ms' } : undefined}
        className={shouldStaggerSecondary ? 'animate-page-enter' : ''}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h2 className="text-title text-ink">{t('recentTransactions')}</h2>
          <Link
            to="/activity"
            className="press-scale inline-flex items-center gap-1 min-h-[40px] px-2 rounded-btn text-caption font-semibold text-brand-ink hover:underline"
          >
            <span>{tr('See all activity', 'সব লেনদেন দেখুন')}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        <Card padding="p-0" className="overflow-hidden divide-y divide-line">
          {transactions.slice(0, 5).map((txn) => (
            <TransactionRow
              key={txn.id}
              transaction={txn}
              divided
              onSelect={(selected) => setActiveReceiptModal(selected)}
            />
          ))}
        </Card>
      </section>
    </div>
  );
}
