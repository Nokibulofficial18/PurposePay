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
  toBanglaDigits,
} from '../utils/formatters';

const PurposePayContext = createContext(null);

export function PurposePayProvider({ children, initialLanguage = 'en' }) {
  const [language, setLanguage] = useState(initialLanguage);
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
  const [isDemoWalkthroughOpen, setIsDemoWalkthroughOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [activeReceiptModal, setActiveReceiptModal] = useState(null);
  const [sendPreFill, setSendPreFill] = useState(null);

  const isBn = language === 'bn';

  const t = useCallback(
    (key) => {
      return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;
    },
    [language]
  );

  /**
   * Inline bilingual string helper: returns Bangla string when language === 'bn', else English
   */
  const tr = useCallback(
    (enText, bnText) => {
      return language === 'bn' && bnText !== undefined && bnText !== null ? bnText : enText;
    },
    [language]
  );

  /**
   * Converts digits to বাংলা numerals when language === 'bn'
   */
  const bnNum = useCallback(
    (val) => {
      return language === 'bn' ? toBanglaDigits(val) : String(val ?? '');
    },
    [language]
  );

  /**
   * Language-aware BDT currency formatter
   */
  const fmtBDT = useCallback(
    (amount, opts = {}) => {
      return formatBDT(amount, { ...opts, lang: language });
    },
    [language]
  );

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'bn' : 'en'));
  }, []);

  const addToast = useCallback(({ title, titleBn, message, messageBn, variant = 'success' }) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [
      ...prev.slice(-3),
      { id, title, titleBn: titleBn || title, message, messageBn: messageBn || message, variant },
    ]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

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

  const sendMoney = useCallback(
    ({ recipient, walletType, campaignId, amount, note, isAnonymous = false }) => {
      const numericAmount = Number(amount);
      if (!numericAmount || numericAmount <= 0 || numericAmount > user.personalBalance) {
        return {
          error: isBn
            ? 'এই লেনদেনের জন্য আপনার পার্সোনাল ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই।'
            : 'Insufficient Personal Wallet balance for this transfer.',
        };
      }

      const isPurpose = walletType === 'PURPOSE';
      const targetCampaign = isPurpose
        ? campaignsWithLiveStats.find(
            (c) => c.id === (campaignId || recipient?.activeCampaignId || 'camp-rahim')
          )
        : null;

      const txnId = generateTxnId(isPurpose ? 'PP' : 'PER');
      const now = new Date();
      const timestamp = formatTimestamp(now, 'en');
      const timestampBn = formatTimestamp(now, 'bn');

      setUser((prev) => ({
        ...prev,
        personalBalance: prev.personalBalance - numericAmount,
      }));

      const defaultEnNote = isPurpose
        ? `Support for ${targetCampaign?.title}`
        : 'Personal transfer';
      const defaultBnNote = isPurpose
        ? `${targetCampaign?.titleBn || targetCampaign?.title}-এ সহায়তা`
        : 'পার্সোনাল ট্রান্সফার';

      const newTxn = {
        id: `txn-${Date.now()}`,
        txnId,
        type: isPurpose ? 'PURPOSE_TRANSFER' : 'PERSONAL_TRANSFER',
        direction: 'OUT',
        counterparty: recipient.name,
        counterpartyBn: recipient.nameBn || recipient.name,
        counterpartyPhone: recipient.maskedPhone || recipient.phone,
        walletType: isPurpose ? 'PURPOSE' : 'PERSONAL',
        campaignTitle: targetCampaign ? targetCampaign.title : null,
        campaignTitleBn: targetCampaign ? targetCampaign.titleBn || targetCampaign.title : null,
        campaignId: targetCampaign ? targetCampaign.id : null,
        amount: numericAmount,
        fee: 0,
        note: note?.trim() || defaultEnNote,
        noteBn: note?.trim() || defaultBnNote,
        timestamp,
        timestampBn,
        status: isPurpose ? 'Verified on Public Ledger' : 'Settled In-App',
        statusBn: isPurpose ? 'পাবলিক লেজারে যাচাইকৃত' : 'ইন-অ্যাপ নিষ্পত্তিকৃত',
        isAnonymous: Boolean(isAnonymous),
      };

      setTransactions((prev) => [newTxn, ...prev]);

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

      if (isPurpose && targetCampaign) {
        const newLedgerRow = {
          id: `led-${Date.now()}`,
          txnId,
          campaignId: targetCampaign.id,
          timestamp,
          timestampBn,
          dayLabel: 'Today',
          dayLabelBn: 'আজ',
          type: 'DONATION',
          actorName: isAnonymous ? 'Anonymous Donor' : user.name,
          actorNameBn: isAnonymous ? 'নাম প্রকাশে অনিচ্ছুক দাতা' : user.nameBn || user.name,
          isAnonymous: Boolean(isAnonymous),
          amount: numericAmount,
          method: 'PurposePay Transfer',
          methodBn: 'পারপাস-পে ট্রান্সফার',
          reason: note?.trim() || `Verified donation to ${targetCampaign.title}`,
          reasonBn: note?.trim() || `${targetCampaign.titleBn || targetCampaign.title}-এ যাচাইকৃত অনুদান`,
          proofCode: `RCPT-${txnId.slice(4)}`,
          proofTitle: 'Verified PurposePay Donor Receipt',
          proofTitleBn: 'যাচাইকৃত পারপাস-পে অনুদান রসিদ',
          status: 'Verified on Ledger',
          statusBn: 'লেজারে যাচাইকৃত',
          guardianBadge: null,
          guardianBadgeBn: null,
        };

        setLedgerEntries((prev) => [newLedgerRow, ...prev]);
        setCampaigns((prev) =>
          prev.map((c) =>
            c.id === targetCampaign.id ? { ...c, donorsCount: c.donorsCount + 1 } : c
          )
        );
      }

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          kind: isPurpose ? 'LEDGER_UPDATE' : 'RICH_SEND',
          unread: true,
          senderName: isPurpose ? targetCampaign.title : recipient.name,
          senderNameBn: isPurpose
            ? targetCampaign.titleBn || targetCampaign.title
            : recipient.nameBn || recipient.name,
          senderColor: isPurpose ? 'violet' : 'emerald',
          senderVerified: true,
          amount: numericAmount,
          walletLabel: isPurpose ? 'Purpose Wallet Recorded' : 'Personal Transfer Sent',
          walletLabelBn: isPurpose ? 'পারপাস ওয়ালেটে রেকর্ডকৃত' : 'পার্সোনাল ট্রান্সফার সম্পন্ন',
          txnId,
          note: newTxn.note,
          noteBn: newTxn.noteBn,
          timestamp: 'Just now',
          timestampBn: 'এইমাত্র',
          antiSpoofWarning: 'Only in-app receipts confirm payment. Ignore unverified SMS screenshots.',
          antiSpoofWarningBn:
            'শুধুমাত্র ইন-অ্যাপ রসিদ পেমেন্ট নিশ্চিত করে। যাচাইবিহীন SMS স্ক্রিনশট উপেক্ষা করুন।',
        },
        ...prev,
      ]);

      addToast({
        title: isPurpose ? 'Purpose Donation Recorded Live' : 'Personal Transfer Complete',
        titleBn: isPurpose ? 'পারপাস অনুদান সরাসরি লেজারে যুক্ত হয়েছে' : 'পার্সোনাল ট্রান্সফার সম্পন্ন হয়েছে',
        message: `${formatBDT(numericAmount)} sent to ${
          isPurpose ? targetCampaign.title : recipient.name
        } (${txnId})`,
        messageBn: `${formatBDT(numericAmount, { lang: 'bn' })} পাঠানো হয়েছে — ${
          isPurpose
            ? targetCampaign.titleBn || targetCampaign.title
            : recipient.nameBn || recipient.name
        } (${txnId})`,
        variant: 'success',
      });

      return { receipt: newTxn };
    },
    [user, campaignsWithLiveStats, addToast, isBn]
  );

  const createReservation = useCallback(
    ({ agent, amount }) => {
      const numericAmount = Number(amount);
      if (!numericAmount || numericAmount <= 0) {
        return {
          error: isBn ? 'সঠিক ক্যাশ-আউট পরিমাণ লিখুন।' : 'Enter a valid cash-out amount.',
        };
      }
      if (numericAmount > user.personalBalance) {
        return {
          error: isBn
            ? `পরিমাণটি আপনার পার্সোনাল ওয়ালেট ব্যালেন্সের (${formatBDT(user.personalBalance, {
                lang: 'bn',
              })}) চেয়ে বেশি।`
            : `Amount exceeds your Personal Wallet balance (${formatBDT(user.personalBalance)}).`,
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
        titleBn: '১৫ মিনিটের জন্য নগদ ক্যাশ রিজার্ভ হয়েছে',
        message: `${formatBDT(numericAmount)} locked at ${agent.shopName} · Code #${code}`,
        messageBn: `${agent.shopNameBn || agent.shopName}-এ ${formatBDT(numericAmount, {
          lang: 'bn',
        })} লক করা হয়েছে · কোড #${toBanglaDigits(code)}`,
        variant: 'info',
      });

      return { reservation };
    },
    [user.personalBalance, addToast, isBn]
  );

  const cancelReservation = useCallback(() => {
    if (!activeReservation) return;
    const shop = activeReservation.agent.shopName;
    const shopBn = activeReservation.agent.shopNameBn || shop;
    setActiveReservation(null);
    addToast({
      title: 'Cash Reservation Released',
      titleBn: 'ক্যাশ রিজার্ভেশন বাতিল করা হয়েছে',
      message: `Your reserved float at ${shop} was released back to the agent pool.`,
      messageBn: `${shopBn}-এ আপনার রিজার্ভ করা ক্যাশ পুনরায় এজেন্ট পুলে উন্মুক্ত করা হয়েছে।`,
      variant: 'warning',
    });
  }, [activeReservation, addToast]);

  const completeReservationPayout = useCallback(() => {
    if (!activeReservation) return null;
    const { agent, amount, code } = activeReservation;
    const txnId = generateTxnId('CSH');
    const now = new Date();
    const timestamp = formatTimestamp(now, 'en');
    const timestampBn = formatTimestamp(now, 'bn');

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
      counterpartyBn: agent.shopNameBn || agent.shopName,
      counterpartyPhone: `${agent.area} · RSV #${code}`,
      walletType: 'PERSONAL',
      campaignTitle: null,
      campaignTitleBn: null,
      campaignId: null,
      amount,
      fee: 0,
      note: `Verified Cash-Out via 15-min reservation #${code}`,
      noteBn: `১৫ মিনিটের রিজার্ভেশন #${toBanglaDigits(code)}-এর মাধ্যমে যাচাইকৃত ক্যাশ-আউট`,
      timestamp,
      timestampBn,
      status: 'Completed via Reservation',
      statusBn: 'রিজার্ভেশনের মাধ্যমে সম্পন্ন',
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
        senderNameBn: agent.shopNameBn || agent.shopName,
        senderColor: 'sky',
        senderVerified: agent.isVerified,
        amount,
        walletLabel: 'Cash-Out Payout Confirmed',
        walletLabelBn: 'ক্যাশ-আউট পেমেন্ট নিশ্চিত হয়েছে',
        txnId,
        note: `Physical cash dispensed against Reservation #${code}.`,
        noteBn: `রিজার্ভেশন #${toBanglaDigits(code)}-এর বিপরীতে নগদ টাকা প্রদান সম্পন্ন হয়েছে।`,
        timestamp: 'Just now',
        timestampBn: 'এইমাত্র',
        antiSpoofWarning: 'Only in-app receipts confirm payment.',
        antiSpoofWarningBn: 'শুধুমাত্র ইন-অ্যাপ রসিদ পেমেন্ট নিশ্চিত করে।',
      },
      ...prev,
    ]);

    addToast({
      title: 'Agent Payout Confirmed',
      titleBn: 'এজেন্ট ক্যাশ-আউট নিশ্চিত হয়েছে',
      message: `${formatBDT(amount)} dispensed at ${agent.shopName}. Wallet updated.`,
      messageBn: `${agent.shopNameBn || agent.shopName} থেকে ${formatBDT(amount, {
        lang: 'bn',
      })} প্রদান সম্পন্ন। ওয়ালেট আপডেট হয়েছে।`,
      variant: 'success',
    });

    return payoutTxn;
  }, [activeReservation, addToast]);

  const submitWithdrawalRequest = useCallback(
    ({ campaignId = 'camp-rahim', amount, reason, method, methodBn }) => {
      const numericAmount = Number(amount);
      const targetCamp = campaignsWithLiveStats.find((c) => c.id === campaignId);
      if (!targetCamp) {
        return { error: isBn ? 'ক্যাম্পেইন পাওয়া যায়নি।' : 'Campaign not found.' };
      }
      if (!numericAmount || numericAmount <= 0) {
        return {
          error: isBn ? 'সঠিক উত্তোলনের পরিমাণ লিখুন।' : 'Enter a valid disbursement amount.',
        };
      }
      if (numericAmount > targetCamp.heldBalance) {
        return {
          error: isBn
            ? `উত্তোলনের পরিমাণ বর্তমান জমা পারপাস ব্যালেন্সের (${formatBDT(targetCamp.heldBalance, {
                lang: 'bn',
              })}) চেয়ে বেশি।`
            : `Amount exceeds current Held Purpose Balance (${formatBDT(targetCamp.heldBalance)}).`,
        };
      }

      const txnId = generateTxnId('WD');
      const now = new Date();
      const timestamp = formatTimestamp(now, 'en');
      const timestampBn = formatTimestamp(now, 'bn');

      const withdrawalEntry = {
        id: `led-wd-${Date.now()}`,
        txnId,
        campaignId: targetCamp.id,
        timestamp,
        timestampBn,
        dayLabel: 'Today',
        dayLabelBn: 'আজ',
        type: 'WITHDRAWAL',
        actorName: `${targetCamp.organizer.name} (Organizer)`,
        actorNameBn: `${targetCamp.organizer.nameBn || targetCamp.organizer.name} (সংগঠক)`,
        isAnonymous: false,
        amount: numericAmount,
        method,
        methodBn: methodBn || method,
        reason: reason.trim(),
        reasonBn: reason.trim(),
        proofCode: `VCH-${txnId.slice(4)}`,
        proofTitle: 'Organizer Signed Disbursement Voucher & Guardian Co-Sign',
        proofTitleBn: 'সংগঠক স্বাক্ষরিত ব্যয় ভাউচার ও অভিভাবক যৌথ অনুমোদন',
        status: 'Verified on Ledger',
        statusBn: 'লেজারে যাচাইকৃত',
        guardianBadge: '2/3 Guardians Approved',
        guardianBadgeBn: '২/৩ অভিভাবক অনুমোদিত',
      };

      setLedgerEntries((prev) => [withdrawalEntry, ...prev]);

      setNotifications((prev) => [
        {
          id: `notif-wd-${Date.now()}`,
          kind: 'LEDGER_UPDATE',
          unread: true,
          senderName: targetCamp.title,
          senderNameBn: targetCamp.titleBn || targetCamp.title,
          senderColor: 'violet',
          senderVerified: true,
          amount: numericAmount,
          walletLabel: 'Documented Withdrawal Logged',
          walletLabelBn: 'প্রমাণসহ অর্থ উত্তোলন নথিভুক্ত',
          txnId,
          note: `${reason.trim()} · ${method} (2/3 Guardians Approved)`,
          noteBn: `${reason.trim()} · ${methodBn || method} (২/৩ অভিভাবক অনুমোদিত)`,
          timestamp: 'Just now',
          timestampBn: 'এইমাত্র',
          antiSpoofWarning: null,
          antiSpoofWarningBn: null,
        },
        ...prev,
      ]);

      addToast({
        title: 'Documented Disbursement Logged',
        titleBn: 'প্রমাণসহ অর্থ উত্তোলন লেজারে যুক্ত হয়েছে',
        message: `${formatBDT(numericAmount)} recorded on Public Ledger with 2/3 Guardian Approval.`,
        messageBn: `২/৩ অভিভাবক অনুমোদনসহ ${formatBDT(numericAmount, {
          lang: 'bn',
        })} পাবলিক লেজারে রেকর্ড করা হয়েছে।`,
        variant: 'info',
      });

      return { entry: withdrawalEntry };
    },
    [campaignsWithLiveStats, addToast, isBn]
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
        titleBn: 'পছন্দসমূহ সংরক্ষিত হয়েছে',
        message: 'Your privacy and security controls have been updated.',
        messageBn: 'আপনার গোপনীয়তা ও নিরাপত্তা সেটিংস আপডেট করা হয়েছে।',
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
      isBn,
      setLanguage,
      toggleLanguage,
      t,
      tr,
      bnNum,
      fmtBDT,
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
      isDemoWalkthroughOpen,
      setIsDemoWalkthroughOpen,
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
      isBn,
      toggleLanguage,
      t,
      tr,
      bnNum,
      fmtBDT,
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
      isDemoWalkthroughOpen,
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
