import React from 'react';
import { ShieldCheck, Clock, CheckCircle2, AlertCircle, UserCheck, X } from 'lucide-react';
import Badge from '../common/Badge';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Demo Guardian Approval Simulation Panel (Fix 3):
 * - Displays pending organizer disbursement requests SEPARATELY from completed spending totals.
 * - Each distinct campaign guardian can approve a pending request at most once (0/3 -> 1/3 -> 2/3).
 * - First distinct approval leaves spent & remaining totals unchanged; second distinct approval
 *   rechecks live campaign balance and either posts one withdrawal or leaves it unposted with the reason.
 */
export default function PendingWithdrawalsPanel({ campaign }) {
  const {
    isBn,
    tr,
    bnNum,
    fmtBDT,
    pendingWithdrawals,
    approveWithdrawalRequest,
    dismissPendingWithdrawal,
  } = usePurposePay();

  if (!campaign) return null;

  const campaignRequests = pendingWithdrawals.filter((req) => req.campaignId === campaign.id);
  if (campaignRequests.length === 0) return null;

  const guardians = isBn
    ? campaign.guardiansBn || campaign.guardians || []
    : campaign.guardians || [];

  return (
    <div
      data-testid="pending-withdrawals-panel"
      className="space-y-3 pt-3 mt-3 border-t border-line"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-caution shrink-0" aria-hidden="true" />
          <p className="text-caption font-semibold text-ink">
            {tr(
              `Pending approval requests (${campaignRequests.length}) — not yet spent`,
              `অনুমোদনের অপেক্ষায় অনুরোধ (${bnNum(campaignRequests.length)}টি) — এখনো ব্যয় হয়নি`
            )}
          </p>
        </div>
        <span className="text-micro text-ink-muted">
          {tr(
            'Demo guardian simulation (2 distinct approvals required)',
            'ডেমো অভিভাবক সিমুলেশন (২ জন ভিন্ন অনুমোদন প্রয়োজন)'
          )}
        </span>
      </div>

      <div className="space-y-3">
        {campaignRequests.map((req) => {
          const isInsufficient = req.status === 'INSUFFICIENT_FUNDS';
          const approvalCount = req.approvals.length;
          const totalG = req.totalGuardians || guardians.length || 3;

          return (
            <div
              key={req.id}
              data-testid={`pending-request-${req.id}`}
              className="p-4 rounded-row bg-surface-card border border-line-strong shadow-card space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={isInsufficient ? 'rose' : 'purpose'}>
                      {isInsufficient
                        ? tr('Unposted — Insufficient funds', 'যুক্ত হয়নি — অপর্যাপ্ত তহবিল')
                        : tr(
                            `Pending · ${approvalCount}/${totalG} approvals`,
                            `অপেক্ষমাণ · ${bnNum(approvalCount)}/${bnNum(totalG)} অনুমোদন`
                          )}
                    </Badge>
                    <span className="text-micro text-ink-muted num-tabular">
                      {tr(req.createdAt, req.createdAtBn)}
                    </span>
                  </div>
                  <p className="text-card-title text-ink leading-snug break-words">
                    {tr(req.reason, req.reasonBn)}
                  </p>
                  <p className="text-micro text-ink-muted">
                    {tr('Channel:', 'মাধ্যম:')} {tr(req.method, req.methodBn)}
                  </p>
                </div>

                <div className="flex items-start gap-2 shrink-0">
                  <span className="text-amount font-bold text-ink num-tabular">
                    {fmtBDT(req.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => dismissPendingWithdrawal(req.id)}
                    aria-label={tr('Dismiss pending request', 'অপেক্ষমাণ অনুরোধ বাতিল করুন')}
                    className="press-scale w-7 h-7 rounded-full bg-surface-sunken hover:bg-negative-soft text-ink-muted hover:text-negative flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {isInsufficient && req.failureReason && (
                <div
                  role="alert"
                  className="p-3 rounded-row bg-negative-soft text-negative text-caption font-medium flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tr(req.failureReason, req.failureReasonBn)}</span>
                </div>
              )}

              {/* Distinct Demo Guardian Simulation Buttons */}
              {!isInsufficient && (
                <div className="space-y-2 pt-2 border-t border-line">
                  <p className="text-micro font-semibold text-ink-muted flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-ink shrink-0" aria-hidden="true" />
                    <span>
                      {tr(
                        'Simulate distinct guardian approval (each guardian may approve once):',
                        'ভিন্ন ডেমো অভিভাবকের অনুমোদন সিমুলেট করুন (প্রত্যেকে একবার অনুমোদন করতে পারবেন):'
                      )}
                    </span>
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {guardians.map((guardianName, gIdx) => {
                      const alreadyApproved = req.approvals.includes(gIdx);
                      return (
                        <button
                          key={gIdx}
                          type="button"
                          disabled={alreadyApproved}
                          data-testid={`guardian-approve-${gIdx}`}
                          aria-pressed={alreadyApproved}
                          onClick={() =>
                            approveWithdrawalRequest({
                              requestId: req.id,
                              guardianIndex: gIdx,
                            })
                          }
                          className={`press-scale inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full text-micro sm:text-caption font-medium border transition-colors ${
                            alreadyApproved
                              ? 'bg-positive-soft text-positive border-positive/30 cursor-default'
                              : 'bg-surface-canvas text-ink border-line-strong hover:bg-surface-ink hover:text-ink-inverse hover:border-surface-ink'
                          }`}
                        >
                          {alreadyApproved ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            {alreadyApproved
                              ? tr(`Approved · ${guardianName}`, `অনুমোদিত · ${guardianName}`)
                              : tr(`Approve: ${guardianName}`, `অনুমোদন: ${guardianName}`)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
