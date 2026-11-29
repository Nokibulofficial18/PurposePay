import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from 'react';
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
  INITIAL_ASSISTANCE_BATCH,
} from '../data/mockData';
import {
  formatBDT,
  formatTimestamp,
  generateReservationCode,
  generateTxnId,
  toBanglaDigits,
  toAsciiDigits,
} from '../utils/formatters';

const PurposePayContext = createContext(null);

function buildInitialAgentCashPool(agentList) {
  return agentList.reduce((acc, agent) => {
    acc[agent.id] = Number(agent.demoCashAvailable) || 0;
    return acc;
  }, {});
}

function isReservationExpiredNow(reservation) {
  if (!reservation?.expiresAt) return false;
  return Date.now() >= new Date(reservation.expiresAt).getTime();
}

function cloneInitialAssistanceBatch() {
  return {
    ...INITIAL_ASSISTANCE_BATCH,
    guardianApprovals: [...INITIAL_ASSISTANCE_BATCH.guardianApprovals],
    allocations: INITIAL_ASSISTANCE_BATCH.allocations.map((a) => ({ ...a })),
  };
}

export function PurposePayProvider({ children, initialLanguage = 'en' }) {
  const [language, setLanguage] = useState(initialLanguage);
  const [user, setUser] = useState(INITIAL_USER);
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS);
  const [selectedCampaignId, setSelectedCampaignId] = useState('camp-rahim');
  const [ledgerEntries, setLedgerEntries] = useState(INITIAL_LEDGER_ENTRIES);
  const [pendingWithdrawals, setPendingWithdrawals] = useState([]);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [weeklyFlow, setWeeklyFlow] = useState(INITIAL_WEEKLY_FLOW);
  const [agents] = useState(INITIAL_AGENTS);
  const [agentCashPool, setAgentCashPool] = useState(() =>
    buildInitialAgentCashPool(INITIAL_AGENTS)
  );
  const [activeReservation, setActiveReservation] = useState(null);
  const [assistanceBatch, setAssistanceBatch] = useState(() => cloneInitialAssistanceBatch());
  const [assistanceDemoRole, setAssistanceDemoRole] = useState('ORGANIZER');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isDemoWalkthroughOpen, setIsDemoWalkthroughOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [activeReceiptModal, setActiveReceiptModal] = useState(null);
  const [sendPreFill, setSendPreFill] = useState(null);

  // Synchronous mirrors & idempotency sets protect against rapid double-clicks and stale closures
  const personalBalanceRef = useRef(INITIAL_USER.personalBalance);
  const agentCashPoolRef = useRef(agentCashPool);
  const activeReservationRef = useRef(null);
  const settledReservationIdsRef = useRef(new Set());
  const pendingWithdrawalsRef = useRef([]);
  const postedWithdrawalIdsRef = useRef(new Set());
  const campaignsWithLiveStatsRef = useRef([]);
  const assistanceBatchRef = useRef(assistanceBatch);
  const settledAssistanceHoldIdsRef = useRef(new Set());
  const reconciledAssistanceIdsRef = useRef(new Set());
  const assistanceCashDeltaByAgentRef = useRef({});

  personalBalanceRef.current = user.personalBalance;
  agentCashPoolRef.current = agentCashPool;
  activeReservationRef.current = activeReservation;
  pendingWithdrawalsRef.current = pendingWithdrawals;
  assistanceBatchRef.current = assistanceBatch;

  const isBn = language === 'bn';

  const t = useCallback(
    (key) => {
      return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;
    },
    [language]
  );

  const tr = useCallback(
    (enText, bnText) => {
      return language === 'bn' && bnText !== undefined && bnText !== null ? bnText : enText;
    },
    [language]
  );

  const bnNum = useCallback(
    (val) => {
      return language === 'bn' ? toBanglaDigits(val) : String(val ?? '');
    },
    [language]
  );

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
      ...prev.slice(-1),
      { id, title, titleBn: titleBn || title, message, messageBn: messageBn || message, variant },
    ]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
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

      const openingCollected = camp.baseCollected || 0;
      const openingOutflow = camp.baseOutflow || 0;
      const totalCollected = openingCollected + ledgerInflow;
      const totalOutflow = openingOutflow + ledgerOutflow;
      const heldBalance = Math.max(0, totalCollected - totalOutflow);

      // Earmarked assistance commitments remain distinct from completed spending
      const outstandingCommitments =
        assistanceBatch.campaignId === camp.id && assistanceBatch.status !== 'DRAFT'
          ? assistanceBatch.allocations
              .filter((a) => a.status !== 'COLLECTED')
              .reduce((sum, a) => sum + a.amount, 0)
          : 0;
      const availableForNewAllocations = Math.max(0, heldBalance - outstandingCommitments);
      const progressPercent = Math.min(100, Math.round((totalCollected / camp.goalAmount) * 100));

      return {
        ...camp,
        openingCollected,
        openingOutflow,
        openingRemaining: Math.max(0, openingCollected - openingOutflow),
        ledgerInflow,
        ledgerOutflow,
        totalCollected,
        totalOutflow,
        heldBalance,
        outstandingCommitments,
        availableForNewAllocations,
        progressPercent,
      };
    });
  }, [campaigns, ledgerEntries, assistanceBatch]);

  campaignsWithLiveStatsRef.current = campaignsWithLiveStats;

  const flagshipCampaign = useMemo(
    () => campaignsWithLiveStats.find((c) => c.id === 'camp-rahim') || campaignsWithLiveStats[0],
    [campaignsWithLiveStats]
  );

  const selectedCampaign = useMemo(
    () => campaignsWithLiveStats.find((c) => c.id === selectedCampaignId) || flagshipCampaign,
    [campaignsWithLiveStats, selectedCampaignId, flagshipCampaign]
  );

  // Release held shop cash back to the demo pool at most once per reservation ID
  const releaseHeldShopCashOnce = useCallback((reservation) => {
    if (!reservation || settledReservationIdsRef.current.has(reservation.id)) {
      return false;
    }
    settledReservationIdsRef.current.add(reservation.id);
    const agentId = reservation.agent.id;
    const nextPool = {
      ...agentCashPoolRef.current,
      [agentId]: (agentCashPoolRef.current[agentId] || 0) + reservation.amount,
    };
    agentCashPoolRef.current = nextPool;
    setAgentCashPool(nextPool);
    return true;
  }, []);

  // Expire an active reservation and release its held demo cash exactly once
  const expireActiveReservation = useCallback(
    ({ silent = false } = {}) => {
      const current = activeReservationRef.current;
      if (!current || current.status !== 'ACTIVE') return false;

      releaseHeldShopCashOnce(current);
      const expiredObj = { ...current, status: 'EXPIRED' };
      activeReservationRef.current = expiredObj;
      setActiveReservation(expiredObj);

      if (!silent) {
        addToast({
          title: 'Cash Reservation Expired',
          titleBn: 'ক্যাশ রিজার্ভেশনের মেয়াদ শেষ হয়েছে',
          message: `Hold #${current.code} expired. ${formatBDT(current.amount)} was released back to ${current.agent.shopName}.`,
          messageBn: `হোল্ড #${toBanglaDigits(current.code)}-এর মেয়াদ শেষ হয়েছে। ${current.agent.shopNameBn || current.agent.shopName}-এ ${formatBDT(current.amount, { lang: 'bn' })} পুনরায় উন্মুক্ত হয়েছে।`,
          variant: 'warning',
        });
      }
      return true;
    },
    [releaseHeldShopCashOnce, addToast]
  );

  // Automatically release held cash when the 15-minute reservation clock hits expiry
  useEffect(() => {
    if (!activeReservation || activeReservation.status !== 'ACTIVE') return undefined;
    const msLeft = new Date(activeReservation.expiresAt).getTime() - Date.now();
    if (msLeft <= 0) {
      expireActiveReservation();
      return undefined;
    }
    const timer = setTimeout(() => {
      expireActiveReservation();
    }, msLeft + 50);
    return () => clearTimeout(timer);
  }, [activeReservation, expireActiveReservation]);

  const dismissExpiredReservation = useCallback(() => {
    const current = activeReservationRef.current;
    if (current && current.status !== 'ACTIVE') {
      activeReservationRef.current = null;
      setActiveReservation(null);
    }
  }, []);

  const sendMoney = useCallback(
    ({ recipient, walletType, campaignId, amount, note, isAnonymous = false }) => {
      const numericAmount = Number(amount);
      const liveBalance = personalBalanceRef.current;
      if (!numericAmount || numericAmount <= 0 || numericAmount > liveBalance) {
        return {
          error: isBn
            ? 'এই লেনদেনের জন্য আপনার পার্সোনাল ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই।'
            : 'Insufficient Personal Wallet balance for this transfer.',
        };
      }

      const isPurpose = walletType === 'PURPOSE';
      const isRecipientVerified = isPurpose ? true : Boolean(recipient?.kycVerified);
      const targetCampaign = isPurpose
        ? campaignsWithLiveStatsRef.current.find(
            (c) => c.id === (campaignId || recipient?.activeCampaignId || 'camp-rahim')
          )
        : null;

      const txnId = generateTxnId(isPurpose ? 'PP' : 'PER');
      const now = new Date();
      const timestamp = formatTimestamp(now, 'en');
      const timestampBn = formatTimestamp(now, 'bn');

      personalBalanceRef.current = liveBalance - numericAmount;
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
        id: `txn-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        txnId,
        type: isPurpose ? 'PURPOSE_TRANSFER' : 'PERSONAL_TRANSFER',
        direction: 'OUT',
        counterparty: recipient.name,
        counterpartyBn: recipient.nameBn || recipient.name,
        counterpartyPhone: recipient.maskedPhone || recipient.phone,
        recipientVerified: isRecipientVerified,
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
          id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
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
          reasonBn:
            note?.trim() || `${targetCampaign.titleBn || targetCampaign.title}-এ যাচাইকৃত অনুদান`,
          proofCode: `RCPT-${txnId.slice(4)}`,
          proofTitle: 'Demo PurposePay Donor Receipt',
          proofTitleBn: 'ডেমো পারপাস-পে অনুদান রসিদ',
          status: 'Recorded on Demo Ledger',
          statusBn: 'ডেমো লেজারে নথিভুক্ত',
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
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          kind: isPurpose ? 'LEDGER_UPDATE' : 'RICH_SEND',
          unread: true,
          senderName: isPurpose ? targetCampaign.title : recipient.name,
          senderNameBn: isPurpose
            ? targetCampaign.titleBn || targetCampaign.title
            : recipient.nameBn || recipient.name,
          senderColor: isPurpose ? 'violet' : isRecipientVerified ? 'emerald' : 'slate',
          senderVerified: isRecipientVerified,
          amount: numericAmount,
          walletLabel: isPurpose ? 'Purpose Wallet Recorded' : 'Personal Transfer Sent',
          walletLabelBn: isPurpose ? 'পারপাস ওয়ালেটে রেকর্ডকৃত' : 'পার্সোনাল ট্রান্সফার সম্পন্ন',
          txnId,
          note: newTxn.note,
          noteBn: newTxn.noteBn,
          timestamp: 'Just now',
          timestampBn: 'এইমাত্র',
          antiSpoofWarning:
            'Only in-app receipts confirm payment. Ignore unverified SMS screenshots.',
          antiSpoofWarningBn:
            'শুধুমাত্র ইন-অ্যাপ রসিদ পেমেন্ট নিশ্চিত করে। যাচাইবিহীন SMS স্ক্রিনশট উপেক্ষা করুন।',
        },
        ...prev,
      ]);

      addToast({
        title: isPurpose ? 'Purpose Donation Recorded Live' : 'Personal Transfer Complete',
        titleBn: isPurpose
          ? 'পারপাস অনুদান সরাসরি লেজারে যুক্ত হয়েছে'
          : 'পার্সোনাল ট্রান্সফার সম্পন্ন হয়েছে',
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
    [user, addToast, isBn]
  );

  // Shared reservation flow for Fix 1 & Fix 4:
  // - Never silently overwrites an active unexpired hold.
  // - Checks simulated demo shop cash availability before locking a 15-minute hold.
  // - Reduces shop's available-to-reserve cash on confirm; does NOT debit customer wallet until pickup completes.
  const createReservation = useCallback(
    ({ agent, amount }) => {
      const numericAmount = Number(amount);
      if (!numericAmount || numericAmount < 500) {
        return {
          error: isBn
            ? 'সর্বনিম্ন ক্যাশ রিজার্ভেশন পরিমাণ ৳৫০০।'
            : 'Minimum cash reservation amount is ৳500.',
        };
      }

      if (!agent?.isOpen) {
        return {
          error: isBn
            ? 'এই ডেমো এজেন্ট দোকানটি বর্তমানে বন্ধ রয়েছে।'
            : 'This demo agent shop is currently closed.',
        };
      }

      // Check existing reservation: expire if past deadline, otherwise block silent overwrite!
      const existing = activeReservationRef.current;
      if (existing && existing.status === 'ACTIVE') {
        if (isReservationExpiredNow(existing)) {
          expireActiveReservation({ silent: true });
        } else {
          return {
            hasActiveHold: true,
            error: isBn
              ? `${existing.agent.shopNameBn || existing.agent.shopName}-এ আপনার একটি সক্রিয় ক্যাশ হোল্ড (${formatBDT(
                  existing.amount,
                  { lang: 'bn' }
                )}) রয়েছে। নতুন রিজার্ভেশন করার আগে বর্তমান হোল্ডটি বাতিল করুন।`
              : `You already have an active ${formatBDT(existing.amount)} hold at ${
                  existing.agent.shopName
                }. Cancel your active reservation before creating another hold.`,
          };
        }
      }

      // Fixture-only demo agent cash check runs first (exact drawer figure is never shown to customer)
      const availableToReserve = agentCashPoolRef.current[agent.id] ?? 0;
      if (numericAmount > availableToReserve) {
        return {
          declinedByAgent: true,
          error: isBn
            ? `ডেমো এজেন্ট এই অনুরোধটি নিশ্চিত করতে পারেননি—বর্তমানে ${formatBDT(numericAmount, {
                lang: 'bn',
              })} ক্যাশ হাতে নেই। আপনার অঙ্ক ও ফিল্টার অপরিবর্তিত আছে, অন্য কাছের দোকান বা কম অঙ্ক চেষ্টা করুন।`
            : `Demo agent could not confirm ${formatBDT(
                numericAmount
              )} on hand right now. Your amount and filters are kept so you can try another nearby shop or a smaller amount.`,
        };
      }

      const liveBalance = personalBalanceRef.current;
      if (numericAmount > liveBalance) {
        return {
          error: isBn
            ? `চাহিদাকৃত অঙ্ক আপনার ব্যবহারযোগ্য ব্যালেন্সের (${formatBDT(liveBalance, {
                lang: 'bn',
              })}) চেয়ে বেশি।`
            : `Requested cash-out exceeds your available wallet balance (${formatBDT(liveBalance)}).`,
        };
      }

      // Deduct held amount from this demo shop's available-to-reserve cash pool
      const nextPool = {
        ...agentCashPoolRef.current,
        [agent.id]: availableToReserve - numericAmount,
      };
      agentCashPoolRef.current = nextPool;
      setAgentCashPool(nextPool);

      const code = generateReservationCode();
      const now = Date.now();
      const reservation = {
        id: `rsv-${now}-${Math.random().toString(36).slice(2, 5)}`,
        code,
        qrPayload: `PP-RSV-${code}-${agent.id.toUpperCase()}`,
        agent,
        amount: numericAmount,
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(now + 15 * 60 * 1000).toISOString(),
        status: 'ACTIVE',
        stage: 'CONFIRMED_BY_AGENT',
      };

      activeReservationRef.current = reservation;
      setActiveReservation(reservation);

      addToast({
        title: 'Confirmed by demo agent (15-min hold)',
        titleBn: 'ডেমো এজেন্ট নিশ্চিত করেছেন (১৫ মিনিট হোল্ড)',
        message: `${formatBDT(numericAmount)} held at ${agent.shopName} · Code #${code}. Wallet debited only at pickup.`,
        messageBn: `${agent.shopNameBn || agent.shopName}-এ ${formatBDT(numericAmount, {
          lang: 'bn',
        })} হোল্ড করা হয়েছে · কোড #${toBanglaDigits(code)}। ক্যাশ সংগ্রহের সময় ওয়ালেট থেকে টাকা কাটা হবে।`,
        variant: 'info',
      });

      return { reservation };
    },
    [addToast, isBn, expireActiveReservation]
  );

  const cancelReservation = useCallback(() => {
    const current = activeReservationRef.current;
    if (!current) return false;
    const shop = current.agent.shopName;
    const shopBn = current.agent.shopNameBn || shop;

    // Release shop held cash once if still active and unsettled
    if (current.status === 'ACTIVE') {
      releaseHeldShopCashOnce(current);
    }

    activeReservationRef.current = null;
    setActiveReservation(null);

    addToast({
      title: 'Cash Reservation Cancelled',
      titleBn: 'ক্যাশ রিজার্ভেশন বাতিল করা হয়েছে',
      message: `Hold at ${shop} was cancelled and the reserved cash was released back to the demo shop.`,
      messageBn: `${shopBn}-এ আপনার হোল্ড বাতিল করা হয়েছে এবং রিজার্ভ করা ক্যাশ পুনরায় ডেমো দোকানে উন্মুক্ত হয়েছে।`,
      variant: 'warning',
    });
    return true;
  }, [releaseHeldShopCashOnce, addToast]);

  // Complete cash pickup:
  // - Validates active & unexpired hold
  // - Optional 6-digit reservation code verification
  // - Strict wallet balance check (no Math.max(0, ...) hiding shortfalls!)
  // - Exact single debit & single held-cash consumption, guarded against rapid double-clicks
  const completeReservationPayout = useCallback(
    ({ enteredCode } = {}) => {
      const current = activeReservationRef.current;
      if (!current || settledReservationIdsRef.current.has(current.id)) {
        return {
          error: isBn
            ? 'সম্পন্ন করার মতো কোনো সক্রিয় রিজার্ভেশন নেই।'
            : 'There is no active reservation to complete.',
        };
      }

      if (current.status !== 'ACTIVE' || isReservationExpiredNow(current)) {
        if (current.status === 'ACTIVE') {
          expireActiveReservation({ silent: true });
        }
        return {
          expired: true,
          error: isBn
            ? 'এই ১৫ মিনিটের রিজার্ভেশনের মেয়াদ শেষ হয়ে গেছে এবং দোকানের ক্যাশ ছেড়ে দেওয়া হয়েছে। নতুন হোল্ড তৈরি করুন।'
            : 'This 15-minute reservation has expired and the shop cash was released. Please create a new hold.',
        };
      }

      if (enteredCode !== undefined) {
        const cleanedCode = toAsciiDigits(String(enteredCode)).replace(/\D/g, '');
        if (cleanedCode !== current.code) {
          return {
            invalidCode: true,
            error: isBn
              ? `ডেমো ক্যাশ সংগ্রহ নিশ্চিত করতে সঠিক ৬ সংখ্যার রিজার্ভেশন কোড (#${toBanglaDigits(
                  current.code
                )}) লিখুন।`
              : `Enter the matching 6-digit reservation code (#${current.code}) to confirm demo pickup.`,
          };
        }
      }

      const liveBalance = personalBalanceRef.current;
      if (liveBalance < current.amount) {
        return {
          insufficientBalance: true,
          availableBalance: liveBalance,
          requiredAmount: current.amount,
          error: isBn
            ? `ক্যাশ-আউট প্রত্যাখ্যাত: আপনার ওয়ালেটে বর্তমানে ${formatBDT(liveBalance, {
                lang: 'bn',
              })} আছে, কিন্তু ${formatBDT(current.amount, {
                lang: 'bn',
              })} প্রয়োজন। আপনার ব্যালেন্স অপরিবর্তিত রয়েছে—আপনি রিজার্ভেশনটি বাতিল করতে পারেন।`
            : `Pickup declined: available wallet balance is ${formatBDT(
                liveBalance
              )}, which does not cover ${formatBDT(
                current.amount
              )}. Your balance is unchanged — you can cancel this reservation.`,
        };
      }

      // Lock this reservation ID synchronously so rapid double-clicks can never debit twice
      settledReservationIdsRef.current.add(current.id);
      const { agent, amount, code } = current;
      const txnId = generateTxnId('CSH');
      const now = new Date();
      const timestamp = formatTimestamp(now, 'en');
      const timestampBn = formatTimestamp(now, 'bn');

      // Exact single debit (never clamps a shortfall to 0)
      const nextBalance = liveBalance - amount;
      personalBalanceRef.current = nextBalance;
      setUser((prev) => ({
        ...prev,
        personalBalance: prev.personalBalance - amount,
      }));

      // Clear active hold — shop's held cash was already reserved on confirm and is now consumed once
      activeReservationRef.current = null;
      setActiveReservation(null);

      const payoutTxn = {
        id: `txn-csh-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        txnId,
        type: 'CASH_OUT',
        direction: 'OUT',
        counterparty: agent.shopName,
        counterpartyBn: agent.shopNameBn || agent.shopName,
        counterpartyPhone: `${agent.area} · Code #${code}`,
        recipientVerified: Boolean(agent.isVerified),
        walletType: 'PERSONAL',
        campaignTitle: null,
        campaignTitleBn: null,
        campaignId: null,
        amount,
        fee: 0,
        note: `Pickup completed with 6-digit reservation code #${code}`,
        noteBn: `৬ সংখ্যার রিজার্ভেশন কোড #${toBanglaDigits(code)} দিয়ে ক্যাশ সংগ্রহ সম্পন্ন`,
        timestamp,
        timestampBn,
        status: 'Pickup completed',
        statusBn: 'ক্যাশ সংগ্রহ সম্পন্ন',
        isAnonymous: false,
      };

      setTransactions((prev) => [payoutTxn, ...prev]);
      setActiveReceiptModal(payoutTxn);

      setNotifications((prev) => [
        {
          id: `notif-csh-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          kind: 'RICH_SEND',
          unread: true,
          senderName: agent.shopName,
          senderNameBn: agent.shopNameBn || agent.shopName,
          senderColor: 'sky',
          senderVerified: Boolean(agent.isVerified),
          amount,
          walletLabel: 'Pickup completed',
          walletLabelBn: 'ক্যাশ সংগ্রহ সম্পন্ন',
          txnId,
          note: `Demo cash pickup confirmed with reservation code #${code}.`,
          noteBn: `রিজার্ভেশন কোড #${toBanglaDigits(code)} দিয়ে ডেমো ক্যাশ সংগ্রহ সম্পন্ন হয়েছে।`,
          timestamp: 'Just now',
          timestampBn: 'এইমাত্র',
          antiSpoofWarning: 'Only in-app receipts confirm payment.',
          antiSpoofWarningBn: 'শুধুমাত্র ইন-অ্যাপ রসিদ পেমেন্ট নিশ্চিত করে।',
        },
        ...prev,
      ]);

      addToast({
        title: 'Pickup completed',
        titleBn: 'ক্যাশ সংগ্রহ সম্পন্ন',
        message: `${formatBDT(amount)} debited from wallet at ${agent.shopName}.`,
        messageBn: `${agent.shopNameBn || agent.shopName} থেকে ${formatBDT(amount, {
          lang: 'bn',
        })} ক্যাশ সংগ্রহ সম্পন্ন এবং ওয়ালেট আপডেট হয়েছে।`,
        variant: 'success',
      });

      return { receipt: payoutTxn };
    },
    [addToast, isBn, expireActiveReservation]
  );

  // Fix 3: Submitting an organizer withdrawal creates a PENDING 0/3 request without altering totals
  const submitWithdrawalRequest = useCallback(
    ({ campaignId = 'camp-rahim', amount, reason, method, methodBn }) => {
      const numericAmount = Number(amount);
      const targetCamp = campaignsWithLiveStatsRef.current.find((c) => c.id === campaignId);
      if (!targetCamp) {
        return { error: isBn ? 'ক্যাম্পেইন পাওয়া যায়নি।' : 'Campaign not found.' };
      }
      if (!numericAmount || numericAmount < 500) {
        return {
          error: isBn
            ? 'প্রমাণসহ সর্বনিম্ন অর্থ উত্তোলনের পরিমাণ ৳৫০০।'
            : 'Minimum documented disbursement is ৳500.',
        };
      }
      if (!reason || reason.trim().length < 6) {
        return {
          error: isBn
            ? 'উত্তোলনের জন্য স্পষ্ট কারণ উল্লেখ করুন।'
            : 'Please state a clear purpose for this withdrawal request.',
        };
      }
      if (numericAmount > targetCamp.heldBalance) {
        return {
          error: isBn
            ? `অনুরোধকৃত অঙ্ক বর্তমান অবশিষ্ট তহবিলের (${formatBDT(targetCamp.heldBalance, {
                lang: 'bn',
              })}) চেয়ে বেশি।`
            : `Requested amount exceeds remaining campaign funds (${formatBDT(
                targetCamp.heldBalance
              )}).`,
        };
      }

      const now = new Date();
      const timestamp = formatTimestamp(now, 'en');
      const timestampBn = formatTimestamp(now, 'bn');
      const totalGuardians = (targetCamp.guardians || []).length || 3;

      const pendingReq = {
        id: `wreq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        campaignId: targetCamp.id,
        amount: numericAmount,
        reason: reason.trim(),
        reasonBn: reason.trim(),
        method,
        methodBn: methodBn || method,
        createdAt: timestamp,
        createdAtBn: timestampBn,
        approvals: [],
        requiredApprovals: 2,
        totalGuardians,
        status: 'PENDING',
        failureReason: null,
        failureReasonBn: null,
      };

      const nextList = [pendingReq, ...pendingWithdrawalsRef.current];
      pendingWithdrawalsRef.current = nextList;
      setPendingWithdrawals(nextList);

      addToast({
        title: 'Pending Withdrawal Request Created (0/3)',
        titleBn: 'অপেক্ষমাণ উত্তোলন অনুরোধ তৈরি হয়েছে (০/৩)',
        message: `${formatBDT(numericAmount)} requested. Requires 2 distinct demo guardian approvals before spending updates.`,
        messageBn: `${formatBDT(numericAmount, {
          lang: 'bn',
        })} অনুরোধ করা হয়েছে। তহবিল ব্যয় হওয়ার আগে ২ জন ভিন্ন ডেমো অভিভাবকের অনুমোদন প্রয়োজন।`,
        variant: 'info',
      });

      return { request: pendingReq };
    },
    [addToast, isBn]
  );

  // Fix 3: Distinct demo guardian approval simulation (0/3 -> 1/3 -> 2/3 posts exactly once)
  const approveWithdrawalRequest = useCallback(
    ({ requestId, guardianIndex }) => {
      const currentList = pendingWithdrawalsRef.current;
      const req = currentList.find((item) => item.id === requestId);
      if (!req || req.status === 'POSTED' || postedWithdrawalIdsRef.current.has(requestId)) {
        return { noop: true };
      }

      // Each distinct guardian may approve the same request only once
      if (req.approvals.includes(guardianIndex)) {
        return { duplicate: true };
      }

      const nextApprovals = [...req.approvals, guardianIndex];
      const targetCamp = campaignsWithLiveStatsRef.current.find((c) => c.id === req.campaignId);
      if (!targetCamp) {
        return { error: isBn ? 'ক্যাম্পেইন পাওয়া যায়নি।' : 'Campaign not found.' };
      }

      // First distinct approval (1/3): record approval, leave spent and remaining totals unchanged
      if (nextApprovals.length < req.requiredApprovals) {
        const updated = currentList.map((item) =>
          item.id === requestId
            ? {
                ...item,
                approvals: nextApprovals,
                status: 'PENDING',
                failureReason: null,
                failureReasonBn: null,
              }
            : item
        );
        pendingWithdrawalsRef.current = updated;
        setPendingWithdrawals(updated);

        addToast({
          title: `Guardian Approval Recorded (${nextApprovals.length}/${req.totalGuardians})`,
          titleBn: `অভিভাবক অনুমোদন যুক্ত হয়েছে (${toBanglaDigits(
            nextApprovals.length
          )}/${toBanglaDigits(req.totalGuardians)})`,
          message: '1 more distinct demo guardian approval required. Campaign totals are unchanged.',
          messageBn:
            'আরও ১ জন ভিন্ন ডেমো অভিভাবকের অনুমোদন প্রয়োজন। ক্যাম্পেইনের মোট হিসাব এখনো অপরিবর্তিত রয়েছে।',
          variant: 'info',
        });

        return { status: 'PENDING', approvalsCount: nextApprovals.length };
      }

      // Second distinct approval (2/3): recheck current available campaign funds before posting!
      if (req.amount > targetCamp.heldBalance) {
        const reasonEn = `Cannot disburse ${formatBDT(
          req.amount
        )}: only ${formatBDT(targetCamp.heldBalance)} remains in this campaign vault. Expense was left unposted.`;
        const reasonBn = `${formatBDT(req.amount, {
          lang: 'bn',
        })} ব্যয় করা যায়নি: এই ক্যাম্পেইন ভল্টে মাত্র ${formatBDT(targetCamp.heldBalance, {
          lang: 'bn',
        })} অবশিষ্ট আছে। খরচটি লেজারে যুক্ত করা হয়নি।`;

        const updated = currentList.map((item) =>
          item.id === requestId
            ? {
                ...item,
                approvals: nextApprovals,
                status: 'INSUFFICIENT_FUNDS',
                failureReason: reasonEn,
                failureReasonBn: reasonBn,
              }
            : item
        );
        pendingWithdrawalsRef.current = updated;
        setPendingWithdrawals(updated);

        addToast({
          title: 'Disbursement Blocked — Insufficient Funds',
          titleBn: 'উত্তোলন স্থগিত — অপর্যাপ্ত তহবিল',
          message: reasonEn,
          messageBn: reasonBn,
          variant: 'warning',
        });

        return { error: isBn ? reasonBn : reasonEn, status: 'INSUFFICIENT_FUNDS' };
      }

      // Lock request ID synchronously so repeated clicks can never post a duplicate withdrawal
      postedWithdrawalIdsRef.current.add(requestId);

      const txnId = generateTxnId('WD');
      const now = new Date();
      const timestamp = formatTimestamp(now, 'en');
      const timestampBn = formatTimestamp(now, 'bn');

      const guardianNamesEn = nextApprovals
        .map((idx) => targetCamp.guardians?.[idx])
        .filter(Boolean);
      const guardianNamesBn = nextApprovals
        .map((idx) => (targetCamp.guardiansBn || targetCamp.guardians)?.[idx])
        .filter(Boolean);

      const withdrawalEntry = {
        id: `led-wd-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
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
        amount: req.amount,
        method: req.method,
        methodBn: req.methodBn || req.method,
        reason: req.reason,
        reasonBn: req.reasonBn || req.reason,
        proofCode: `VCH-${txnId.slice(4)}`,
        proofTitle: `Simulated Disbursement Voucher (${guardianNamesEn.join(' + ')})`,
        proofTitleBn: `সিমুলেটেড ব্যয় ভাউচার (${guardianNamesBn.join(' + ')})`,
        status: 'Recorded on Demo Ledger',
        statusBn: 'ডেমো লেজারে নথিভুক্ত',
        guardianBadge: `${nextApprovals.length}/${req.totalGuardians} Demo Guardians Approved`,
        guardianBadgeBn: `${toBanglaDigits(nextApprovals.length)}/${toBanglaDigits(
          req.totalGuardians
        )} ডেমো অভিভাবক অনুমোদিত`,
      };

      setLedgerEntries((prev) => [withdrawalEntry, ...prev]);

      const remainingPending = currentList.filter((item) => item.id !== requestId);
      pendingWithdrawalsRef.current = remainingPending;
      setPendingWithdrawals(remainingPending);

      setNotifications((prev) => [
        {
          id: `notif-wd-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          kind: 'LEDGER_UPDATE',
          unread: true,
          senderName: targetCamp.title,
          senderNameBn: targetCamp.titleBn || targetCamp.title,
          senderColor: 'violet',
          senderVerified: true,
          amount: req.amount,
          walletLabel: 'Simulated Disbursement Posted',
          walletLabelBn: 'সিমুলেটেড অর্থ উত্তোলন যুক্ত',
          txnId,
          note: `${req.reason} · ${req.method} (2/3 Demo Guardians Approved)`,
          noteBn: `${req.reasonBn} · ${req.methodBn || req.method} (২/৩ ডেমো অভিভাবক অনুমোদিত)`,
          timestamp: 'Just now',
          timestampBn: 'এইমাত্র',
          antiSpoofWarning: null,
          antiSpoofWarningBn: null,
        },
        ...prev,
      ]);

      addToast({
        title: 'Simulated Disbursement Recorded (2/3 Approved)',
        titleBn: 'সিমুলেটেড উত্তোলন যুক্ত হয়েছে (২/৩ অনুমোদিত)',
        message: `${formatBDT(req.amount)} posted to ${targetCamp.title} ledger after 2 distinct guardian approvals.`,
        messageBn: `২ জন ভিন্ন অভিভাবকের অনুমোদনের পর ${formatBDT(req.amount, {
          lang: 'bn',
        })} ${targetCamp.titleBn || targetCamp.title} লেজারে যুক্ত হয়েছে।`,
        variant: 'success',
      });

      return { status: 'POSTED', entry: withdrawalEntry };
    },
    [addToast, isBn]
  );

  const dismissPendingWithdrawal = useCallback((requestId) => {
    const nextList = pendingWithdrawalsRef.current.filter((item) => item.id !== requestId);
    pendingWithdrawalsRef.current = nextList;
    setPendingWithdrawals(nextList);
  }, []);

  // =========================================================================
  // "সহায়তার টাকা তুলুন / Collect Assistance" — Campaign Grant Pickup Workflow
  // Strictly isolated from personal wallet balance (recipient is NEVER charged).
  // =========================================================================

  const releaseAssistanceHoldCashOnce = useCallback((reservation) => {
    if (!reservation?.id || settledAssistanceHoldIdsRef.current.has(reservation.id)) {
      return false;
    }
    settledAssistanceHoldIdsRef.current.add(reservation.id);
    const agentId = reservation.agent.id;
    const nextPool = {
      ...agentCashPoolRef.current,
      [agentId]: (agentCashPoolRef.current[agentId] ?? 0) + reservation.amount,
    };
    agentCashPoolRef.current = nextPool;
    setAgentCashPool(nextPool);
    assistanceCashDeltaByAgentRef.current[agentId] =
      (assistanceCashDeltaByAgentRef.current[agentId] ?? 0) - reservation.amount;
    return true;
  }, []);

  // 1. Organizer commits the prepared 3-household (৳9,000) batch against available funds
  const commitAssistanceBatch = useCallback(
    (campaignId = 'camp-sylhet') => {
      const batch = assistanceBatchRef.current;
      if (batch.campaignId !== campaignId) {
        return {
          error: isBn
            ? 'এই সহায়তা ব্যাচটি শুধুমাত্র সিলেট বন্যা ত্রাণ ক্যাম্পেইনের জন্য নির্ধারিত।'
            : 'This prepared assistance batch belongs only to the Sylhet Flood Relief campaign.',
        };
      }
      if (batch.status !== 'DRAFT') {
        return {
          alreadyCommitted: true,
          error: isBn
            ? 'এই সহায়তা ব্যাচটি ইতিমধ্যে অনুমোদিত ও বরাদ্দকৃত—দ্বিতীয়বার বরাদ্দ করা যাবে না।'
            : 'This assistance batch is already committed and cannot be committed twice.',
        };
      }

      const targetCamp = campaignsWithLiveStatsRef.current.find((c) => c.id === batch.campaignId);
      if (!targetCamp) {
        return { error: isBn ? 'ক্যাম্পেইন পাওয়া যায়নি।' : 'Campaign not found.' };
      }

      if (batch.totalAmount > targetCamp.availableForNewAllocations) {
        return {
          error: isBn
            ? `নতুন বরাদ্দের জন্য উপলব্ধ তহবিল ${formatBDT(targetCamp.availableForNewAllocations, {
                lang: 'bn',
              })}, যা ${formatBDT(batch.totalAmount, { lang: 'bn' })} ব্যাচ কভার করে না।`
            : `Available funds for new allocations (${formatBDT(
                targetCamp.availableForNewAllocations
              )}) do not cover the ${formatBDT(batch.totalAmount)} batch.`,
        };
      }

      const now = new Date();
      const committedAt = formatTimestamp(now, 'en');
      const committedAtBn = formatTimestamp(now, 'bn');

      const nextBatch = {
        ...batch,
        status: 'PENDING_GUARDIAN_APPROVAL',
        committedAt,
        committedAtBn,
        committedBy: `${targetCamp.organizer.name} (Organizer Demo Action)`,
        committedByBn: `${targetCamp.organizer.nameBn || targetCamp.organizer.name} (সংগঠকের ডেমো অনুমোদন)`,
        guardianApprovals: [],
        allocations: batch.allocations.map((a) => ({
          ...a,
          status: 'AWAITING_GUARDIAN_RELEASE',
        })),
      };
      assistanceBatchRef.current = nextBatch;
      setAssistanceBatch(nextBatch);

      addToast({
        title: 'Batch Earmarked by Organizer (৳9,000)',
        titleBn: 'সংগঠক ব্যাচ বরাদ্দ করেছেন (৳৯,০০০)',
        message:
          '৳9,000 earmarked for 3 households (zero completed spending yet). Complete 2 demo guardian co-signs to open pickup.',
        messageBn:
          '৩টি পরিবারের জন্য ৳৯,০০০ সংরক্ষিত হয়েছে (এখনো কোনো সম্পন্ন ব্যয় যুক্ত হয়নি)। সংগ্রহ চালু করতে ২ জন অভিভাবকের অনুমোদন দিন।',
        variant: 'info',
      });

      return { batch: nextBatch };
    },
    [addToast, isBn]
  );

  // 2. Distinct Sylhet demo guardians co-sign the committed batch before pickup opens
  const approveAssistanceBatchGuardian = useCallback(
    ({ guardianIndex }) => {
      const batch = assistanceBatchRef.current;
      if (batch.status !== 'PENDING_GUARDIAN_APPROVAL') {
        return { ignored: true };
      }
      if (batch.guardianApprovals.includes(guardianIndex)) {
        return {
          alreadyApproved: true,
          error: isBn
            ? 'এই অভিভাবক ইতিমধ্যে অনুমোদন করেছেন।'
            : 'This guardian has already co-signed the batch.',
        };
      }

      const targetCamp = campaignsWithLiveStatsRef.current.find((c) => c.id === batch.campaignId);
      const nextApprovals = [...batch.guardianApprovals, guardianIndex];
      const totalG = targetCamp?.guardians?.length || 3;
      const unlocked = nextApprovals.length >= (batch.requiredGuardianApprovals || 2);

      const nextBatch = {
        ...batch,
        guardianApprovals: nextApprovals,
        status: unlocked ? 'ACTIVE_FOR_PICKUP' : 'PENDING_GUARDIAN_APPROVAL',
        allocations: batch.allocations.map((a) => ({
          ...a,
          status: unlocked ? 'READY_FOR_PICKUP' : 'AWAITING_GUARDIAN_RELEASE',
        })),
      };
      assistanceBatchRef.current = nextBatch;
      setAssistanceBatch(nextBatch);

      addToast({
        title: unlocked
          ? 'Assistance Pickup Unlocked (2/3 Approved)'
          : `Guardian Co-Sign Recorded (${nextApprovals.length}/${totalG})`,
        titleBn: unlocked
          ? 'সহায়তা সংগ্রহ চালু হয়েছে (২/৩ অনুমোদিত)'
          : `অভিভাবক অনুমোদন যুক্ত (${toBanglaDigits(nextApprovals.length)}/${toBanglaDigits(
              totalG
            )})`,
        message: unlocked
          ? '৳9,000 remains earmarked (৳0 spent). Switch to Recipient view to find a pickup agent.'
          : 'One more distinct demo guardian approval is needed before recipients can collect.',
        messageBn: unlocked
          ? '৳৯,০০০ বরাদ্দ রয়েছে (৳০ সম্পন্ন ব্যয়)। এজেন্ট খুঁজতে প্রাপক ভিউতে যান।'
          : 'প্রাপকের সংগ্রহ চালু করতে আরও ১ জন ভিন্ন ডেমো অভিভাবকের অনুমোদন প্রয়োজন।',
        variant: unlocked ? 'success' : 'info',
      });

      return { batch: nextBatch, unlocked };
    },
    [addToast, isBn]
  );

  // 3. Recipient requests pickup at a selected agent in Agent Finder
  //    - If demo shop lacks fixture cash (e.g. nearest agt-3 with ৳2,000), declines without changing spending or entitlement
  //    - If demo shop can cover ৳3,000 (e.g. agt-1), enters REQUESTED_AT_AGENT so ONLY an explicit Agent-view action starts the 15-min hold
  const requestAssistancePickup = useCallback(
    ({ allocationId, agent }) => {
      const batch = assistanceBatchRef.current;
      const allocation = batch.allocations.find(
        (a) => a.id === allocationId || a.reference === allocationId
      );

      if (!allocation) {
        return { error: isBn ? 'বরাদ্দ রেফারেন্স পাওয়া যায়নি।' : 'Assistance allocation not found.' };
      }

      if (batch.status !== 'ACTIVE_FOR_PICKUP') {
        return {
          error: isBn
            ? 'সংগ্রহ শুরু করার আগে সংগঠকের অনুমোদন ও ২ জন অভিভাবকের সহ-অনুমোদন সম্পন্ন করুন।'
            : 'Complete organizer approval and 2 guardian co-signs before requesting pickup.',
        };
      }

      if (allocation.status === 'AWAITING_RECIPIENT_CONFIRMATION') {
        return {
          blocked: true,
          error: isBn
            ? 'পূর্বের নগদ হস্তান্তর এখনো প্রাপকের নিশ্চিতকরণের অপেক্ষায় আছে—দ্বিতীয়বার সংগ্রহ শুরু করা যাবে না।'
            : 'Previous cash handover is awaiting recipient confirmation — a second pickup cannot be started.',
        };
      }

      if (allocation.status === 'NEEDS_REVIEW') {
        return {
          blocked: true,
          error: isBn
            ? 'এই বরাদ্দটি সংগঠকের পর্যালোচনায় আছে—সমাধান না হওয়া পর্যন্ত দ্বিতীয়বার সংগ্রহ করা যাবে না।'
            : 'This allocation is marked Needs review — a second pickup cannot be started while unresolved.',
        };
      }

      if (allocation.status === 'COLLECTED') {
        return {
          blocked: true,
          error: isBn
            ? 'এই সহায়তা ইতিমধ্যে সংগ্রহ সম্পন্ন হয়েছে।'
            : 'This assistance allocation has already been collected.',
        };
      }

      if (allocation.status === 'RESERVED') {
        if (isReservationExpiredNow(allocation.reservation)) {
          releaseAssistanceHoldCashOnce(allocation.reservation);
        } else {
          return {
            blocked: true,
            error: isBn
              ? 'এই বরাদ্দের জন্য একটি ১৫ মিনিটের রিজার্ভেশন ইতিমধ্যে সক্রিয় আছে।'
              : 'A 15-minute reservation is already active for this allocation.',
          };
        }
      }

      if (!agent?.isOpen) {
        return {
          declinedByAgent: true,
          error: isBn
            ? 'এই এজেন্ট এখন বন্ধ আছেন। কাছের অন্য একটি খোলা এজেন্ট বেছে নিন।'
            : 'This demo agent is currently closed. Please choose another open nearby agent.',
        };
      }

      const shopAvailable = agentCashPoolRef.current[agent.id] ?? 0;
      if (shopAvailable < allocation.amount) {
        // Suggest next nearby open agent that can cover the grant (predictably agt-1 after agt-3!)
        const suggestedAgent =
          agents
            .filter(
              (a) =>
                a.id !== agent.id &&
                a.isOpen &&
                (agentCashPoolRef.current[a.id] ?? 0) >= allocation.amount
            )
            .sort((a, b) => a.distanceMeters - b.distanceMeters)[0] || null;

        const nextBatch = {
          ...batch,
          allocations: batch.allocations.map((a) =>
            a.id === allocation.id
              ? {
                  ...a,
                  status: 'READY_FOR_PICKUP',
                  pendingAgentRequest: null,
                  lastDeclinedAgent: {
                    id: agent.id,
                    shopName: agent.shopName,
                    shopNameBn: agent.shopNameBn,
                    distanceMeters: agent.distanceMeters,
                  },
                }
              : a
          ),
        };
        assistanceBatchRef.current = nextBatch;
        setAssistanceBatch(nextBatch);

        return {
          declinedByAgent: true,
          suggestedAgent,
          error: isBn
            ? `এই এজেন্ট এখন ${formatBDT(allocation.amount, { lang: 'bn' })} নিশ্চিত করতে পারছেন না।`
            : `This agent cannot confirm ${formatBDT(allocation.amount)} right now.`,
          errorBn: `এই এজেন্ট এখন ${formatBDT(allocation.amount, { lang: 'bn' })} নিশ্চিত করতে পারছেন না।`,
        };
      }

      // Agent CAN confirm ৳3,000 -> park in REQUESTED_AT_AGENT until Agent view explicitly confirms!
      const now = new Date();
      const nextBatch = {
        ...batch,
        allocations: batch.allocations.map((a) =>
          a.id === allocation.id
            ? {
                ...a,
                status: 'REQUESTED_AT_AGENT',
                lastDeclinedAgent: null,
                pendingAgentRequest: {
                  agent,
                  amount: allocation.amount,
                  requestedAt: formatTimestamp(now, 'en'),
                  requestedAtBn: formatTimestamp(now, 'bn'),
                },
              }
            : a
        ),
      };
      assistanceBatchRef.current = nextBatch;
      setAssistanceBatch(nextBatch);

      addToast({
        title: 'Pickup Request Sent to Demo Agent',
        titleBn: 'ডেমো এজেন্টের কাছে অনুরোধ পাঠানো হয়েছে',
        message: `Switch to Agent view to explicitly confirm ${formatBDT(
          allocation.amount
        )} at ${agent.shopName} and start the 15-min hold.`,
        messageBn: `${agent.shopNameBn || agent.shopName}-এ ${formatBDT(allocation.amount, {
          lang: 'bn',
        })} নিশ্চিত করে ১৫ মিনিটের হোল্ড শুরু করতে এজেন্ট ভিউতে যান।`,
        variant: 'info',
      });

      return { status: 'REQUESTED_AT_AGENT', agent };
    },
    [agents, addToast, isBn, releaseAssistanceHoldCashOnce]
  );

  // 4. Simulated Agent View explicitly confirms ৳3,000 & starts the 15-minute reservation
  const agentConfirmAssistanceHold = useCallback(
    ({ allocationId }) => {
      const batch = assistanceBatchRef.current;
      const allocation = batch.allocations.find(
        (a) => a.id === allocationId || a.reference === allocationId
      );
      if (!allocation || allocation.status !== 'REQUESTED_AT_AGENT' || !allocation.pendingAgentRequest) {
        return {
          error: isBn
            ? 'নিশ্চিত করার মতো কোনো অপেক্ষমাণ এজেন্ট অনুরোধ নেই।'
            : 'No pending agent pickup request to confirm.',
        };
      }

      const { agent, amount } = allocation.pendingAgentRequest;
      const shopAvailable = agentCashPoolRef.current[agent.id] ?? 0;
      if (shopAvailable < amount) {
        return {
          declinedByAgent: true,
          error: isBn
            ? `এই এজেন্ট এখন ${formatBDT(amount, { lang: 'bn' })} নিশ্চিত করতে পারছেন না।`
            : `This agent cannot confirm ${formatBDT(amount)} right now.`,
        };
      }

      // Deduct held physical cash from shop pool once
      const nextPool = {
        ...agentCashPoolRef.current,
        [agent.id]: shopAvailable - amount,
      };
      agentCashPoolRef.current = nextPool;
      setAgentCashPool(nextPool);
      assistanceCashDeltaByAgentRef.current[agent.id] =
        (assistanceCashDeltaByAgentRef.current[agent.id] ?? 0) + amount;

      const code = generateReservationCode();
      const now = Date.now();
      const reservation = {
        id: `ast-rsv-${now}-${Math.random().toString(36).slice(2, 5)}`,
        code,
        qrPayload: `PP-AST-${allocation.reference}-${code}`,
        agent,
        amount,
        createdAt: new Date(now).toISOString(),
        expiresAt: new Date(now + 15 * 60 * 1000).toISOString(),
        status: 'ACTIVE',
      };

      const nextBatch = {
        ...batch,
        allocations: batch.allocations.map((a) =>
          a.id === allocation.id
            ? {
                ...a,
                status: 'RESERVED',
                pendingAgentRequest: null,
                reservation,
              }
            : a
        ),
      };
      assistanceBatchRef.current = nextBatch;
      setAssistanceBatch(nextBatch);

      addToast({
        title: '15-Min Assistance Hold Confirmed',
        titleBn: '১৫ মিনিটের সহায়তা হোল্ড নিশ্চিত হয়েছে',
        message: `${agent.shopName} locked ${formatBDT(amount)} for 15 minutes (Code #${code}). Returned to Recipient view.`,
        messageBn: `${agent.shopNameBn || agent.shopName} ১৫ মিনিটের জন্য ${formatBDT(amount, {
          lang: 'bn',
        })} রিজার্ভ করেছে (কোড #${toBanglaDigits(code)})। প্রাপক ভিউতে কোড পাঠানো হয়েছে।`,
        variant: 'success',
      });

      return { reservation };
    },
    [addToast, isBn]
  );

  // 4b. Simulated Agent View explicitly declines a pending request
  const agentDeclineAssistanceRequest = useCallback(
    ({ allocationId }) => {
      const batch = assistanceBatchRef.current;
      const allocation = batch.allocations.find(
        (a) => a.id === allocationId || a.reference === allocationId
      );
      if (!allocation || allocation.status !== 'REQUESTED_AT_AGENT') return { ignored: true };

      const declinedAgent = allocation.pendingAgentRequest?.agent || null;
      const nextBatch = {
        ...batch,
        allocations: batch.allocations.map((a) =>
          a.id === allocation.id
            ? {
                ...a,
                status: 'READY_FOR_PICKUP',
                pendingAgentRequest: null,
                lastDeclinedAgent: declinedAgent
                  ? {
                      id: declinedAgent.id,
                      shopName: declinedAgent.shopName,
                      shopNameBn: declinedAgent.shopNameBn,
                      distanceMeters: declinedAgent.distanceMeters,
                    }
                  : null,
              }
            : a
        ),
      };
      assistanceBatchRef.current = nextBatch;
      setAssistanceBatch(nextBatch);

      addToast({
        title: 'Pickup Request Declined by Demo Agent',
        titleBn: 'ডেমো এজেন্ট অনুরোধ প্রত্যাখ্যান করেছেন',
        message: 'Household entitlement remains active — choose another nearby agent.',
        messageBn: 'পরিবারের সহায়তা বরাদ্দ অটুট আছে — কাছের অন্য এজেন্ট বেছে নিন।',
        variant: 'info',
      });

      return { declined: true };
    },
    [addToast]
  );

  // 5. Cancel or Expire reservation BEFORE handover -> release shop hold once, keep entitlement READY_FOR_PICKUP
  const releaseAssistanceReservation = useCallback(
    ({ allocationId, mode = 'CANCEL', silent = false }) => {
      const batch = assistanceBatchRef.current;
      const allocation = batch.allocations.find(
        (a) => a.id === allocationId || a.reference === allocationId
      );
      if (!allocation || allocation.status !== 'RESERVED' || !allocation.reservation) {
        return { ignored: true };
      }

      const released = releaseAssistanceHoldCashOnce(allocation.reservation);
      const shopName = allocation.reservation.agent.shopName;
      const shopNameBn = allocation.reservation.agent.shopNameBn || shopName;
      const amt = allocation.reservation.amount;

      const nextBatch = {
        ...batch,
        allocations: batch.allocations.map((a) =>
          a.id === allocation.id
            ? {
                ...a,
                status: 'READY_FOR_PICKUP',
                reservation: null,
                pendingAgentRequest: null,
              }
            : a
        ),
      };
      assistanceBatchRef.current = nextBatch;
      setAssistanceBatch(nextBatch);

      if (!silent) {
        const isExpiry = mode === 'EXPIRE';
        addToast({
          title: isExpiry
            ? 'Assistance Hold Expired — Cash Released'
            : 'Assistance Hold Cancelled — Cash Released',
          titleBn: isExpiry
            ? 'সহায়তা হোল্ডের মেয়াদ শেষ — ক্যাশ ছাড়া হয়েছে'
            : 'সহায়তা হোল্ড বাতিল — ক্যাশ ছাড়া হয়েছে',
          message: `${formatBDT(amt)} hold at ${shopName} was released. Household grant remains ready for another agent without re-approval.`,
          messageBn: `${shopNameBn}-এর ${formatBDT(amt, {
            lang: 'bn',
          })} হোল্ড ছাড়া হয়েছে। পুনরায় অনুমোদন ছাড়াই অন্য এজেন্ট বেছে নেওয়া যাবে।`,
          variant: isExpiry ? 'warning' : 'info',
        });
      }

      return { released, mode };
    },
    [addToast, releaseAssistanceHoldCashOnce]
  );

  const cancelAssistanceHold = useCallback(
    ({ allocationId }) => releaseAssistanceReservation({ allocationId, mode: 'CANCEL' }),
    [releaseAssistanceReservation]
  );

  const expireAssistanceHold = useCallback(
    ({ allocationId, silent = false }) =>
      releaseAssistanceReservation({ allocationId, mode: 'EXPIRE', silent }),
    [releaseAssistanceReservation]
  );

  // Auto-expire any active assistance hold if wall-clock passes its 15-minute deadline
  useEffect(() => {
    const reservedAlloc = assistanceBatch.allocations.find(
      (a) => a.status === 'RESERVED' && a.reservation?.expiresAt
    );
    if (!reservedAlloc) return undefined;
    const msLeft = new Date(reservedAlloc.reservation.expiresAt).getTime() - Date.now();
    if (msLeft <= 0) {
      expireAssistanceHold({ allocationId: reservedAlloc.id, silent: true });
      return undefined;
    }
    const timer = setTimeout(() => {
      expireAssistanceHold({ allocationId: reservedAlloc.id });
    }, msLeft + 50);
    return () => clearTimeout(timer);
  }, [assistanceBatch, expireAssistanceHold]);

  // 6. Agent records handover after validating active 6-digit code for that exact shop
  const agentRecordAssistanceHandover = useCallback(
    ({ allocationId, agentId, enteredCode }) => {
      const batch = assistanceBatchRef.current;
      const allocation = batch.allocations.find(
        (a) => a.id === allocationId || a.reference === allocationId
      );

      if (!allocation || allocation.status !== 'RESERVED' || !allocation.reservation) {
        return {
          error: isBn
            ? 'হস্তান্তর রেকর্ড করার মতো কোনো সক্রিয় হোল্ড নেই।'
            : 'No active reservation available for handover.',
        };
      }

      if (isReservationExpiredNow(allocation.reservation)) {
        expireAssistanceHold({ allocationId: allocation.id, silent: true });
        return {
          expired: true,
          error: isBn
            ? 'এই ১৫ মিনিটের হোল্ডের মেয়াদ শেষ হয়ে গেছে। নতুন রিজার্ভেশন তৈরি করুন।'
            : 'This 15-minute hold has expired. Please request a new pickup.',
        };
      }

      if (agentId && allocation.reservation.agent.id !== agentId) {
        return {
          wrongShop: true,
          error: isBn
            ? 'এই কোডটি অন্য এজেন্টের দোকানের জন্য নির্ধারিত।'
            : 'This reservation code belongs to a different demo agent shop.',
        };
      }

      const cleanedCode = toAsciiDigits(String(enteredCode ?? '')).replace(/\D/g, '');
      if (cleanedCode !== allocation.reservation.code) {
        return {
          invalidCode: true,
          error: isBn
            ? 'ভুল ৬ সংখ্যার রিজার্ভেশন কোড। সঠিক কোড না মিললে হস্তান্তর রেকর্ড করা যাবে না।'
            : 'Incorrect 6-digit reservation code. Handover cannot be recorded until the active code matches.',
        };
      }

      const now = new Date();
      const nextBatch = {
        ...batch,
        allocations: batch.allocations.map((a) =>
          a.id === allocation.id
            ? {
                ...a,
                status: 'AWAITING_RECIPIENT_CONFIRMATION',
                handoverRecordedAt: formatTimestamp(now, 'en'),
                handoverRecordedAtBn: formatTimestamp(now, 'bn'),
              }
            : a
        ),
      };
      assistanceBatchRef.current = nextBatch;
      setAssistanceBatch(nextBatch);

      addToast({
        title: 'Cash Handover Recorded — Awaiting Recipient',
        titleBn: 'নগদ হস্তান্তর রেকর্ড হয়েছে — প্রাপকের নিশ্চিতকরণের অপেক্ষায়',
        message: 'Switch to Recipient view to confirm “Confirm cash received / টাকা পেয়েছি”.',
        messageBn: '“টাকা পেয়েছি” নিশ্চিত করতে প্রাপক ভিউতে যান।',
        variant: 'info',
      });

      return { status: 'AWAITING_RECIPIENT_CONFIRMATION' };
    },
    [addToast, expireAssistanceHold, isBn]
  );

  // 7. Recipient confirms "Confirm cash received / টাকা পেয়েছি" -> Reconciles ONCE:
  //    - Posts exactly one ৳3,000 Sylhet campaign expense with ZERO private household/pickup details
  //    - Reduces outstanding commitment by ৳3,000, consumes shop hold once
  //    - Generates private recipient receipt WITHOUT touching personal wallet balance!
  const recipientConfirmAssistanceReceived = useCallback(
    ({ allocationId }) => {
      const batch = assistanceBatchRef.current;
      const allocation = batch.allocations.find(
        (a) => a.id === allocationId || a.reference === allocationId
      );

      if (!allocation) {
        return { error: isBn ? 'বরাদ্দ পাওয়া যায়নি।' : 'Allocation not found.' };
      }

      // Synchronous idempotency guard against rapid clicks, role switching, or reopening receipt
      if (
        reconciledAssistanceIdsRef.current.has(allocation.id) ||
        allocation.status === 'COLLECTED'
      ) {
        return { alreadyReconciled: true, receipt: allocation.privateReceipt };
      }

      if (allocation.status !== 'AWAITING_RECIPIENT_CONFIRMATION') {
        return {
          error: isBn
            ? 'এজেন্ট নগদ হস্তান্তর রেকর্ড না করা পর্যন্ত নিশ্চিতকরণ করা যাবে না।'
            : 'Cannot confirm receipt until the agent records cash handover.',
        };
      }

      reconciledAssistanceIdsRef.current.add(allocation.id);

      // Mark the shop's held cash as permanently consumed (never released back on cancel/expiry)
      if (allocation.reservation?.id) {
        settledAssistanceHoldIdsRef.current.add(allocation.reservation.id);
      }

      const targetCamp = campaignsWithLiveStatsRef.current.find(
        (c) => c.id === allocation.campaignId
      );
      const txnId = generateTxnId('AST');
      const now = new Date();
      const timestamp = formatTimestamp(now, 'en');
      const timestampBn = formatTimestamp(now, 'bn');

      // STRICT PUBLIC PRIVACY: campaign, purpose, amount, and non-identifying allocation ref ONLY.
      // No household name, phone number, ward, pickup code, or individual shop/location!
      const publicLedgerEntry = {
        id: `led-ast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        txnId,
        campaignId: allocation.campaignId,
        allocationRef: allocation.reference,
        isAssistanceDemo: true,
        timestamp,
        timestampBn,
        dayLabel: 'Today',
        dayLabelBn: 'আজ',
        type: 'WITHDRAWAL',
        actorName: 'Approved Household Assistance Payout',
        actorNameBn: 'অনুমোদিত পারিবারিক সহায়তা বিতরণ',
        isAnonymous: true,
        amount: allocation.amount,
        method: 'Campaign Assistance Cash-Out',
        methodBn: 'ক্যাম্পেইন সহায়তা নগদ বিতরণ',
        reason: `${batch.purpose} · Allocation ${allocation.reference}`,
        reasonBn: `${batch.purposeBn} · রেফারেন্স ${allocation.reference}`,
        proofCode: `AST-CONF-${allocation.reference}`,
        proofTitle: 'Recipient-Confirmed Assistance Settlement (Private details redacted)',
        proofTitleBn: 'প্রাপক-নিশ্চিতকৃত সহায়তা নিষ্পত্তি (ব্যক্তিগত তথ্য গোপন রাখা হয়েছে)',
        status: 'Confirmed by Recipient',
        statusBn: 'প্রাপক কর্তৃক নিশ্চিতকৃত',
        guardianBadge: 'Batch Approved · Recipient Confirmed',
        guardianBadgeBn: 'ব্যাচ অনুমোদিত · প্রাপক নিশ্চিতকৃত',
      };

      setLedgerEntries((prev) => [publicLedgerEntry, ...prev]);

      // Private recipient receipt (never written to public ledger; personal wallet NOT charged!)
      const shopName = allocation.reservation?.agent?.shopName || 'Demo Cash Agent';
      const shopNameBn = allocation.reservation?.agent?.shopNameBn || shopName;
      const privateReceipt = {
        id: `rcpt-ast-${Date.now()}`,
        txnId,
        type: 'ASSISTANCE_GRANT',
        direction: 'IN',
        personalWalletCharged: false,
        allocationRef: allocation.reference,
        counterparty: allocation.householdName,
        counterpartyBn: allocation.householdNameBn,
        counterpartyPhone: `${allocation.reference} · ${allocation.phoneMasked}`,
        pickupShopName: shopName,
        pickupShopNameBn: shopNameBn,
        recipientVerified: true,
        walletType: 'PURPOSE',
        campaignId: allocation.campaignId,
        campaignTitle: targetCamp?.title || 'Flood Relief — Sylhet Student Drive',
        campaignTitleBn: targetCamp?.titleBn || 'বন্যা ত্রাণ — সিলেট শিক্ষার্থী উদ্যোগ',
        amount: allocation.amount,
        fee: 0,
        note: `Campaign assistance grant collected in cash (${allocation.reference}). Personal wallet not charged (৳0 debited).`,
        noteBn: `ক্যাম্পেইন সহায়তা অনুদান নগদ সংগ্রহ সম্পন্ন (${allocation.reference})। ব্যক্তিগত ওয়ালেট থেকে কোনো টাকা কাটা হয়নি (৳০)।`,
        timestamp,
        timestampBn,
        status: 'Assistance Collected',
        statusBn: 'সহায়তা সংগ্রহ সম্পন্ন',
        isAnonymous: true,
      };

      const nextBatch = {
        ...batch,
        allocations: batch.allocations.map((a) =>
          a.id === allocation.id
            ? {
                ...a,
                status: 'COLLECTED',
                collectedAt: timestamp,
                collectedAtBn: timestampBn,
                ledgerTxnId: txnId,
                privateReceipt,
              }
            : a
        ),
      };
      assistanceBatchRef.current = nextBatch;
      setAssistanceBatch(nextBatch);

      setActiveReceiptModal(privateReceipt);

      setNotifications((prev) => [
        {
          id: `notif-ast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          isAssistanceDemo: true,
          kind: 'LEDGER_UPDATE',
          unread: true,
          senderName: targetCamp?.title || 'Flood Relief — Sylhet Student Drive',
          senderNameBn: targetCamp?.titleBn || 'বন্যা ত্রাণ — সিলেট শিক্ষার্থী উদ্যোগ',
          senderColor: 'emerald',
          senderVerified: true,
          amount: allocation.amount,
          walletLabel: 'Assistance Payout Confirmed',
          walletLabelBn: 'সহায়তা বিতরণ নিশ্চিতকৃত',
          txnId,
          note: `Confirmed household assistance payout (${allocation.reference}). Private recipient details omitted from public ledger.`,
          noteBn: `নিশ্চিতকৃত পারিবারিক সহায়তা বিতরণ (${allocation.reference})। ব্যক্তিগত তথ্য পাবলিক লেজারে গোপন রাখা হয়েছে।`,
          timestamp: 'Just now',
          timestampBn: 'এইমাত্র',
          antiSpoofWarning: null,
          antiSpoofWarningBn: null,
        },
        ...prev,
      ]);

      addToast({
        title: 'Assistance Collected & Reconciled (৳3,000)',
        titleBn: 'সহায়তা সংগ্রহ ও হিসাব সম্পন্ন (৳৩,০০০)',
        message: 'Recorded once on Sylhet Public Ledger. Your personal wallet balance was not charged.',
        messageBn:
          'সিলেট পাবলিক লেজারে একবার নথিভুক্ত হয়েছে। আপনার ব্যক্তিগত ওয়ালেট থেকে কোনো টাকা কাটা হয়নি।',
        variant: 'success',
      });

      return { status: 'COLLECTED', entry: publicLedgerEntry, receipt: privateReceipt };
    },
    [addToast, isBn]
  );

  // 7b. Recipient disputes handover -> Marks "Needs review" for organizer; blocks second pickup while unresolved
  const recipientReportAssistanceNotReceived = useCallback(
    ({ allocationId }) => {
      const batch = assistanceBatchRef.current;
      const allocation = batch.allocations.find(
        (a) => a.id === allocationId || a.reference === allocationId
      );
      if (!allocation || allocation.status !== 'AWAITING_RECIPIENT_CONFIRMATION') {
        return { ignored: true };
      }

      const nextBatch = {
        ...batch,
        allocations: batch.allocations.map((a) =>
          a.id === allocation.id
            ? {
                ...a,
                status: 'NEEDS_REVIEW',
              }
            : a
        ),
      };
      assistanceBatchRef.current = nextBatch;
      setAssistanceBatch(nextBatch);

      addToast({
        title: 'Marked “Needs review” for Organizer',
        titleBn: 'সংগঠকের জন্য “পর্যালোচনা প্রয়োজন” হিসেবে চিহ্নিত',
        message:
          'No campaign expense was posted and a second pickup is blocked until the organizer resolves this handover.',
        messageBn:
          'কোনো ব্যয় যুক্ত হয়নি এবং সংগঠক সমাধান না করা পর্যন্ত দ্বিতীয়বার সংগ্রহ বন্ধ থাকবে।',
        variant: 'warning',
      });

      return { status: 'NEEDS_REVIEW' };
    },
    [addToast]
  );

  // 7c. Organizer demo control to resolve a "Needs review" item back to Ready for pickup
  const organizerResolveAssistanceReview = useCallback(
    ({ allocationId }) => {
      const batch = assistanceBatchRef.current;
      const allocation = batch.allocations.find(
        (a) => a.id === allocationId || a.reference === allocationId
      );
      if (!allocation || allocation.status !== 'NEEDS_REVIEW') return { ignored: true };

      if (allocation.reservation) {
        releaseAssistanceHoldCashOnce(allocation.reservation);
      }

      const nextBatch = {
        ...batch,
        allocations: batch.allocations.map((a) =>
          a.id === allocation.id
            ? {
                ...a,
                status: 'READY_FOR_PICKUP',
                reservation: null,
                pendingAgentRequest: null,
                handoverRecordedAt: null,
                handoverRecordedAtBn: null,
              }
            : a
        ),
      };
      assistanceBatchRef.current = nextBatch;
      setAssistanceBatch(nextBatch);

      addToast({
        title: 'Review Resolved — Returned to Ready for Pickup',
        titleBn: 'পর্যালোচনা সম্পন্ন — পুনরায় সংগ্রহের জন্য প্রস্তুত',
        message: 'Previous shop hold was released once and the household grant is ready again.',
        messageBn: 'পূর্বের হোল্ড ছাড়া হয়েছে এবং পরিবারের সহায়তা আবার সংগ্রহের জন্য প্রস্তুত।',
        variant: 'info',
      });

      return { status: 'READY_FOR_PICKUP' };
    },
    [addToast, releaseAssistanceHoldCashOnce]
  );

  // 8. Restart ONLY this assistance demo scenario without clearing unrelated personal transfers or activity
  const resetAssistanceDemo = useCallback(() => {
    const deltas = assistanceCashDeltaByAgentRef.current;
    if (Object.keys(deltas).length > 0) {
      const restoredPool = { ...agentCashPoolRef.current };
      Object.entries(deltas).forEach(([agentId, deductedAmount]) => {
        restoredPool[agentId] = (restoredPool[agentId] ?? 0) + deductedAmount;
      });
      agentCashPoolRef.current = restoredPool;
      setAgentCashPool(restoredPool);
    }
    assistanceCashDeltaByAgentRef.current = {};
    settledAssistanceHoldIdsRef.current.clear();
    reconciledAssistanceIdsRef.current.clear();

    const freshBatch = cloneInitialAssistanceBatch();
    assistanceBatchRef.current = freshBatch;
    setAssistanceBatch(freshBatch);
    setAssistanceDemoRole('ORGANIZER');

    setLedgerEntries((prev) => prev.filter((e) => !e.isAssistanceDemo));
    setNotifications((prev) => prev.filter((n) => !n.isAssistanceDemo));
    setActiveReceiptModal((prev) => (prev?.type === 'ASSISTANCE_GRANT' ? null : prev));

    addToast({
      title: 'Assistance Demo Reset',
      titleBn: 'সহায়তা ডেমো রিসেট হয়েছে',
      message:
        'Sylhet assistance batch reset to draft. Your personal wallet balance and unrelated activity were kept.',
      messageBn:
        'সিলেট সহায়তা ব্যাচ শুরুতে ফিরে গেছে। আপনার ব্যক্তিগত ব্যালেন্স ও অন্যান্য লেনদেন অক্ষুণ্ণ আছে।',
      variant: 'info',
    });
  }, [addToast]);

  const assistanceSummary = useMemo(() => {
    const isCommitted = assistanceBatch.status !== 'DRAFT';
    const allocations = assistanceBatch.allocations;
    const approvedCount = isCommitted ? allocations.length : 0;
    const approvedTotal = isCommitted
      ? allocations.reduce((sum, a) => sum + a.amount, 0)
      : 0;
    const collectedAllocations = isCommitted
      ? allocations.filter((a) => a.status === 'COLLECTED')
      : [];
    const collectedCount = collectedAllocations.length;
    const collectedTotal = collectedAllocations.reduce((sum, a) => sum + a.amount, 0);
    const awaitingAllocations = isCommitted
      ? allocations.filter((a) => a.status !== 'COLLECTED')
      : [];
    const awaitingCount = awaitingAllocations.length;
    const awaitingTotal = awaitingAllocations.reduce((sum, a) => sum + a.amount, 0);
    const needsReviewCount = allocations.filter((a) => a.status === 'NEEDS_REVIEW').length;
    const featuredAllocation =
      allocations.find((a) => a.featuredForDemo) || allocations[0] || null;

    return {
      isCommitted,
      approvedCount,
      approvedTotal,
      collectedCount,
      collectedTotal,
      awaitingCount,
      awaitingTotal,
      outstandingCommitment: awaitingTotal,
      needsReviewCount,
      featuredAllocation,
    };
  }, [assistanceBatch]);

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
      agentCashPool,
      campaigns: campaignsWithLiveStats,
      flagshipCampaign,
      selectedCampaignId,
      setSelectedCampaignId,
      selectedCampaign,
      ledgerEntries,
      pendingWithdrawals,
      transactions,
      weeklyFlow,
      activeReservation,
      createReservation,
      cancelReservation,
      expireActiveReservation,
      dismissExpiredReservation,
      completeReservationPayout,
      sendMoney,
      submitWithdrawalRequest,
      approveWithdrawalRequest,
      dismissPendingWithdrawal,
      assistanceBatch,
      assistanceSummary,
      assistanceDemoRole,
      setAssistanceDemoRole,
      commitAssistanceBatch,
      approveAssistanceBatchGuardian,
      requestAssistancePickup,
      agentConfirmAssistanceHold,
      agentDeclineAssistanceRequest,
      cancelAssistanceHold,
      expireAssistanceHold,
      agentRecordAssistanceHandover,
      recipientConfirmAssistanceReceived,
      recipientReportAssistanceNotReceived,
      organizerResolveAssistanceReview,
      resetAssistanceDemo,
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
      agentCashPool,
      campaignsWithLiveStats,
      flagshipCampaign,
      selectedCampaignId,
      selectedCampaign,
      ledgerEntries,
      pendingWithdrawals,
      transactions,
      weeklyFlow,
      activeReservation,
      createReservation,
      cancelReservation,
      expireActiveReservation,
      dismissExpiredReservation,
      completeReservationPayout,
      sendMoney,
      submitWithdrawalRequest,
      approveWithdrawalRequest,
      dismissPendingWithdrawal,
      assistanceBatch,
      assistanceSummary,
      assistanceDemoRole,
      setAssistanceDemoRole,
      commitAssistanceBatch,
      approveAssistanceBatchGuardian,
      requestAssistancePickup,
      agentConfirmAssistanceHold,
      agentDeclineAssistanceRequest,
      cancelAssistanceHold,
      expireAssistanceHold,
      agentRecordAssistanceHandover,
      recipientConfirmAssistanceReceived,
      recipientReportAssistanceNotReceived,
      organizerResolveAssistanceReview,
      resetAssistanceDemo,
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
