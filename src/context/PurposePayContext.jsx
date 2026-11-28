import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import {
  TRANSLATIONS,
  INITIAL_USER,
  DEMO_RECIPIENTS,
  INITIAL_AGENTS,
  INITIAL_CAMPAIGNS,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_TRANSACTIONS,
  INITIAL_WEEKLY_FLOW,
  INITIAL_NOTIFICATIONS,
} from '../data/mockData';
import {
  formatBDT,
  formatTimestamp,
  generateReservationCode,
  generateTxnId,
} from '../utils/formatters';

const PurposePayContext = createContext(null);

export function PurposePayProvider({ children }) {
  const [language, setLanguage] = useState('en');
  const [user, setUser] = useState(INITIAL_USER);
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS);
  const [selectedCampaignId, setSelectedCampaignId] = useState('camp-rahim');
  const [ledgerEntries, setLedgerEntries] = useState(INITIAL_LEDGER_ENTRIES);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [weeklyFlow, setWeeklyFlow] = useState(INITIAL_WEEKLY_FLOW);
  const [agents] = useState(INITIAL_AGENTS);
  const [activeReservation, setActiveReservation] = useState(null);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [activeReceiptModal, setActiveReceiptModal] = useState(null);
  const [sendPreFill, setSendPreFill] = useState(null);

  const t = useCallback(
    (key) => {
      return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;
    },
    [language]
  );

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'bn' : 'en'));
  }, []);

  const addToast = useCallback(({ title, message, variant = 'success' }) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  /**
   * Computes mathematically exact metrics for every campaign directly from ledgerEntries
   * for the flagship campaign ("camp-rahim") and base + dynamic ledger deltas for secondary campaigns.
   */
  const campaignsWithLiveStats = useMemo(() => {
    return campaigns.map((camp) => {
      const entriesForCamp = ledgerEntries.filter((e) => e.campaignId === camp.id);
      const ledgerInflow = entriesForCamp
        .filter((e) => e.type === 'DONATION')
        .reduce((sum, e) => sum + e.amount, 0);
      const ledgerOutflow = entriesForCamp
        .filter((e) => e.type === 'WITHDRAWAL')
        .reduce((sum, e) => sum + e.amount, 0);

      const totalCollected = (camp.baseCollected || 0) + ledgerInflow;
      const totalOutflow = (camp.baseOutflow || 0) + ledgerOutflow;
      const heldBalance = Math.max(0, totalCollected - totalOutflow);
      const progressPercent = Math.min(100, Math.round((totalCollected / camp.goalAmount) * 100));

      return {
        ...camp,
        totalCollected,
        totalOutflow,
        heldBalance,
        progressPercent,
      };
    });
  }, [campaigns, ledgerEntries]);

  const flagshipCampaign = useMemo(
    () => campaignsWithLiveStats.find((c) => c.id === 'camp-rahim') || campaignsWithLiveStats[0],
    [campaignsWithLiveStats]
  );

  const selectedCampaign = useMemo(
    () =>
      campaignsWithLiveStats.find((c) => c.id === selectedCampaignId) || flagshipCampaign,
    [campaignsWithLiveStats, selectedCampaignId, flagshipCampaign]
  );

  /**
   * Core Unified Transfer Action:
   * - Deducts from Personal Wallet
   * - Appends transaction + returns full receipt object
   * - Appends Rich Notification
   * - If Purpose Wallet: increments donor count & appends live DONATION entry to Public Ledger
   */
  const sendMoney = useCallback(
    ({ recipient, walletType, campaignId, amount, note, isAnonymous = false }) => {
      const numericAmount = Number(amount);
      if (!numericAmount || numericAmount <= 0 || numericAmount > user.personalBalance) {
        return { error: 'Insufficient Personal Wallet balance for this transfer.' };
      }

      const isPurpose = walletType === 'PURPOSE';
      const targetCampaign = isPurpose
        ? campaignsWithLiveStats.find((c) => c.id === (campaignId || recipient?.activeCampaignId || 'camp-rahim'))
        : null;

      const txnId = generateTxnId(isPurpose ? 'PP' : 'PER');
      const timestamp = formatTimestamp(new Date());

      // 1. Deduct user personal balance
      setUser((prev) => ({
        ...prev,
        personalBalance: prev.personalBalance - numericAmount,
      }));

      // 2. Build transaction record
      const newTxn = {
        id: `txn-${Date.now()}`,
        txnId,
        type: isPurpose ? 'PURPOSE_TRANSFER' : 'PERSONAL_TRANSFER',
        direction: 'OUT',
        counterparty: recipient.name,
        counterpartyPhone: recipient.maskedPhone || recipient.phone,
        walletType: isPurpose ? 'PURPOSE' : 'PERSONAL',
        campaignTitle: targetCampaign ? targetCampaign.title : null,
        campaignId: targetCampaign ? targetCampaign.id : null,
        amount: numericAmount,
        fee: 0,
        note: note?.trim() || (isPurpose ? `Support for ${targetCampaign?.title}` : 'Personal transfer'),
        timestamp,
        status: isPurpose ? 'Verified on Public Ledger' : 'Settled In-App',
        isAnonymous: Boolean(isAnonymous),
      };

      setTransactions((prev) => [newTxn, ...prev]);

      // 3. Update 7-Day Cashflow Chart (Friday / Today bar)
      setWeeklyFlow((prev) =>
        prev.map((row, idx) =>
          idx === prev.length - 1
            ? {
                ...row,
                personal: isPurpose ? row.personal : row.personal + numericAmount,
                purpose: isPurpose ? row.purpose + numericAmount : row.purpose,
              }
            : row
        )
      );

      // 4. If Purpose Wallet, append to Public Ledger + increment campaign donor count
      if (isPurpose && targetCampaign) {
        const newLedgerRow = {
          id: `led-${Date.now()}`,
          txnId,
          campaignId: targetCampaign.id,
          timestamp,
          dayLabel: 'Today',
          type: 'DONATION',
          actorName: isAnonymous ? 'Anonymous Donor' : user.name,
          isAnonymous: Boolean(isAnonymous),
          amount: numericAmount,
          method: 'PurposePay Transfer',
          reason: note?.trim() || `Verified donation to ${targetCampaign.title}`,
          proofCode: `RCPT-${txnId.slice(4)}`,
          proofTitle: 'Verified PurposePay Donor Receipt',
          status: 'Verified on Ledger',
          guardianBadge: null,
        };

        setLedgerEntries((prev) => [newLedgerRow, ...prev]);
        setCampaigns((prev) =>
          prev.map((c) =>
            c.id === targetCampaign.id ? { ...c, donorsCount: c.donorsCount + 1 } : c
          )
        );
      }

      // 5. Add Rich In-App Notification
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          kind: isPurpose ? 'LEDGER_UPDATE' : 'RICH_SEND',
          unread: true,
          senderName: isPurpose ? targetCampaign.title : recipient.name,
          senderColor: isPurpose ? 'violet' : 'emerald',
          senderVerified: true,
          amount: numericAmount,
          walletLabel: isPurpose ? 'Purpose Wallet Recorded' : 'Personal Transfer Sent',
          txnId,
          note: newTxn.note,
          timestamp: 'Just now',
          antiSpoofWarning: 'Only in-app receipts confirm payment. Ignore unverified SMS screenshots.',
        },
        ...prev,
      ]);

      addToast({
        title: isPurpose ? 'Purpose Donation Recorded Live' : 'Personal Transfer Complete',
        message: `${formatBDT(numericAmount)} sent to ${
          isPurpose ? targetCampaign.title : recipient.name
        } (${txnId})`,
        variant: 'success',
      });

      return { receipt: newTxn };
    },
    [user, campaignsWithLiveStats, addToast]
  );

  /**
   * Cash-Out Agent 15-Minute Reservation Flow
   */
  const createReservation = useCallback(
    ({ agent, amount }) => {
      const numericAmount = Number(amount);
      if (!numericAmount || numericAmount <= 0) {
        return { error: 'Enter a valid cash-out amount.' };
      }
      if (numericAmount > user.personalBalance) {
        return {
          error: `Amount exceeds your Personal Wallet balance (${formatBDT(user.personalBalance)}).`,
        };
      }

      const code = generateReservationCode();
      const now = Date.now();
      const reservation = {
        id: `rsv-${now}`,
        code,
        qrPayload: `PP-RSV-${code}-${agent.id.toUpperCase()}`,
        agent,
        amount: numericAmount,
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(now + 15 * 60 * 1000).toISOString(),
        status: 'ACTIVE',
      };

      setActiveReservation(reservation);

      addToast({
        title: '15-Min Cash Float Reserved',
        message: `${formatBDT(numericAmount)} locked at ${agent.shopName} · Code #${code}`,
        variant: 'info',
      });

      return { reservation };
    },
    [user.personalBalance, addToast]
  );

  const cancelReservation = useCallback(() => {
    if (!activeReservation) return;
    const shop = activeReservation.agent.shopName;
    setActiveReservation(null);
    addToast({
      title: 'Cash Reservation Released',
      message: `Your reserved float at ${shop} was released back to the agent pool.`,
      variant: 'warning',
    });
  }, [activeReservation, addToast]);

  const completeReservationPayout = useCallback(() => {
    if (!activeReservation) return null;
    const { agent, amount, code } = activeReservation;
    const txnId = generateTxnId('CSH');
    const timestamp = formatTimestamp(new Date());

    setUser((prev) => ({
      ...prev,
      personalBalance: Math.max(0, prev.personalBalance - amount),
    }));

    const payoutTxn = {
      id: `txn-csh-${Date.now()}`,
      txnId,
      type: 'CASH_OUT',
      direction: 'OUT',
      counterparty: agent.shopName,
      counterpartyPhone: `${agent.area} · RSV #${code}`,
      walletType: 'PERSONAL',
      campaignTitle: null,
      campaignId: null,
      amount,
      fee: 0,
      note: `Verified Cash-Out via 15-min reservation #${code}`,
      timestamp,
      status: 'Completed via Reservation',
      isAnonymous: false,
    };

    setTransactions((prev) => [payoutTxn, ...prev]);
    setActiveReservation(null);
    setActiveReceiptModal(payoutTxn);

    setNotifications((prev) => [
      {
        id: `notif-csh-${Date.now()}`,
        kind: 'RICH_SEND',
        unread: true,
        senderName: agent.shopName,
        senderColor: 'sky',
        senderVerified: agent.isVerified,
        amount,
        walletLabel: 'Cash-Out Payout Confirmed',
        txnId,
        note: `Physical cash dispensed against Reservation #${code}.`,
        timestamp: 'Just now',
        antiSpoofWarning: 'Only in-app receipts confirm payment.',
      },
      ...prev,
    ]);

    addToast({
      title: 'Agent Payout Confirmed',
      message: `${formatBDT(amount)} dispensed at ${agent.shopName}. Wallet updated.`,
      variant: 'success',
    });

    return payoutTxn;
  }, [activeReservation, addToast]);

  /**
   * Simulate Organizer Documented Withdrawal into Public Ledger
   */
  const submitWithdrawalRequest = useCallback(
    ({ campaignId = 'camp-rahim', amount, reason, method }) => {
      const numericAmount = Number(amount);
      const targetCamp = campaignsWithLiveStats.find((c) => c.id === campaignId);
      if (!targetCamp) return { error: 'Campaign not found.' };
      if (!numericAmount || numericAmount <= 0) {
        return { error: 'Enter a valid disbursement amount.' };
      }
      if (numericAmount > targetCamp.heldBalance) {
        return {
          error: `Amount exceeds current Held Purpose Balance (${formatBDT(targetCamp.heldBalance)}).`,
        };
      }

      const txnId = generateTxnId('WD');
      const timestamp = formatTimestamp(new Date());

      const withdrawalEntry = {
        id: `led-wd-${Date.now()}`,
        txnId,
        campaignId: targetCamp.id,
        timestamp,
        dayLabel: 'Today',
        type: 'WITHDRAWAL',
        actorName: `${targetCamp.organizer.name} (Organizer)`,
        isAnonymous: false,
        amount: numericAmount,
        method,
        reason: reason.trim(),
        proofCode: `VCH-${txnId.slice(4)}`,
        proofTitle: 'Organizer Signed Disbursement Voucher & Guardian Co-Sign',
        status: 'Verified on Ledger',
        guardianBadge: '2/3 Guardians Approved',
      };

      setLedgerEntries((prev) => [withdrawalEntry, ...prev]);

      setNotifications((prev) => [
        {
          id: `notif-wd-${Date.now()}`,
          kind: 'LEDGER_UPDATE',
          unread: true,
          senderName: targetCamp.title,
          senderColor: 'violet',
          senderVerified: true,
          amount: numericAmount,
          walletLabel: 'Documented Withdrawal Logged',
          txnId,
          note: `${reason.trim()} · ${method} (2/3 Guardians Approved)`,
          timestamp: 'Just now',
          antiSpoofWarning: null,
        },
        ...prev,
      ]);

      addToast({
        title: 'Documented Disbursement Logged',
        message: `${formatBDT(numericAmount)} recorded on Public Ledger with 2/3 Guardian Approval.`,
        variant: 'info',
      });

      return { entry: withdrawalEntry };
    },
    [campaignsWithLiveStats, addToast]
  );

  const updatePreferences = useCallback(
    (patch) => {
      setUser((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          ...patch,
        },
      }));
      addToast({
        title: 'Preferences Saved',
        message: 'Your privacy and security controls have been updated.',
        variant: 'success',
      });
    },
    [addToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t,
      user,
      recipients: DEMO_RECIPIENTS,
      agents,
      campaigns: campaignsWithLiveStats,
      flagshipCampaign,
      selectedCampaignId,
      setSelectedCampaignId,
      selectedCampaign,
      ledgerEntries,
      transactions,
      weeklyFlow,
      activeReservation,
      createReservation,
      cancelReservation,
      completeReservationPayout,
      sendMoney,
      submitWithdrawalRequest,
      notifications,
      unreadNotificationsCount,
      isNotificationOpen,
      setIsNotificationOpen,
      markAllNotificationsRead,
      toasts,
      addToast,
      dismissToast,
      activeReceiptModal,
      setActiveReceiptModal,
      sendPreFill,
      setSendPreFill,
      updatePreferences,
    }),
    [
      language,
      toggleLanguage,
      t,
      user,
      agents,
      campaignsWithLiveStats,
      flagshipCampaign,
      selectedCampaignId,
      selectedCampaign,
      ledgerEntries,
      transactions,
      weeklyFlow,
      activeReservation,
      createReservation,
      cancelReservation,
      completeReservationPayout,
      sendMoney,
      submitWithdrawalRequest,
      notifications,
      unreadNotificationsCount,
      isNotificationOpen,
      markAllNotificationsRead,
      toasts,
      addToast,
      dismissToast,
      activeReceiptModal,
      sendPreFill,
      updatePreferences,
    ]
  );

  return <PurposePayContext.Provider value={value}>{children}</PurposePayContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePurposePay() {
  const ctx = useContext(PurposePayContext);
  if (!ctx) {
    throw new Error('usePurposePay must be used inside PurposePayProvider');
  }
  return ctx;
}
