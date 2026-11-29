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

  personalBalanceRef.current = user.personalBalance;
  agentCashPoolRef.current = agentCashPool;
  activeReservationRef.current = activeReservation;
  pendingWithdrawalsRef.current = pendingWithdrawals;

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

      const openingCollected = camp.baseCollected || 0;
      const openingOutflow = camp.baseOutflow || 0;
      const totalCollected = openingCollected + ledgerInflow;
      const totalOutflow = openingOutflow + ledgerOutflow;
      const heldBalance = Math.max(0, totalCollected - totalOutflow);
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
        progressPercent,
      };
    });
  }, [campaigns, ledgerEntries]);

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
