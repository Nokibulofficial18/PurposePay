const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

/**
 * Converts ASCII digits 0-9 into Bengali numerals ০-৯ when needed
 */
export function toBanglaDigits(input) {
  if (input === null || input === undefined) return '';
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/**
 * Formats a number in Bangladeshi Taka (৳) using South Asian lakh/crore grouping (e.g., ৳1,00,000 / ৳১,০০,০০০)
 */
export function formatBDT(amount, { showSign = false, compact = false, lang = 'en' } = {}) {
  const numeric = Number(amount) || 0;
  const absVal = Math.abs(numeric);

  if (compact && absVal >= 100000) {
    const lakh = (absVal / 100000).toFixed(absVal % 100000 === 0 ? 0 : 2);
    const prefix = showSign ? (numeric >= 0 ? '+৳' : '-৳') : numeric < 0 ? '-৳' : '৳';
    const raw = lang === 'bn' ? `${prefix}${lakh} লক্ষ` : `${prefix}${lakh}L`;
    return lang === 'bn' ? toBanglaDigits(raw) : raw;
  }

  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(absVal));

  const out = showSign
    ? `${numeric >= 0 ? '+' : '-'}৳${formatted}`
    : `${numeric < 0 ? '-' : ''}৳${formatted}`;

  return lang === 'bn' ? toBanglaDigits(out) : out;
}

export function generateTxnId(prefix = 'PP') {
  const digits = Math.floor(100000 + Math.random() * 900000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const suffix =
    chars[Math.floor(Math.random() * chars.length)] +
    chars[Math.floor(Math.random() * chars.length)];
  return `TXN-${prefix}-${digits}${suffix}`;
}

export function generateReservationCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function formatCountdown(totalSeconds, lang = 'en') {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(clamped / 60)).padStart(2, '0');
  const secs = String(clamped % 60).padStart(2, '0');
  const str = `${mins}:${secs}`;
  return lang === 'bn' ? toBanglaDigits(str) : str;
}

export function formatTimestamp(dateInput = new Date(), lang = 'en') {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (lang === 'bn') {
    const bnStr = date.toLocaleString('bn-BD', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    return bnStr;
  }
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Converts Bengali numerals ০-৯ into ASCII digits 0-9
 */
export function toAsciiDigits(input) {
  if (input === null || input === undefined) return '';
  return String(input).replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/**
 * Normalizes a Bangladesh mobile number into canonical 11-digit local form (01XXXXXXXXX).
 * Supports Bangla digits, spaces, hyphens, parentheses, 01..., and +8801... / 8801... formats.
 * Returns null for partial fragments or invalid numbers.
 */
export function normalizeBDPhone(input) {
  if (!input) return null;
  const ascii = toAsciiDigits(input).trim();
  const digits = ascii.replace(/\D/g, '');

  let local = null;
  if (digits.length === 13 && digits.startsWith('8801')) {
    local = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('01')) {
    local = digits;
  } else {
    return null;
  }

  // Bangladesh mobile operator prefixes: 013–019 followed by 8 digits
  if (!/^01[3-9]\d{8}$/.test(local)) {
    return null;
  }
  return local;
}

export function maskPhoneNumber(phone) {
  if (!phone) return '+880 17XX-XXXXXX';
  const normalized = normalizeBDPhone(phone);
  if (normalized) {
    return `+880 ${normalized.slice(1, 5)}-XXXX${normalized.slice(-2)}`;
  }
  const cleaned = toAsciiDigits(phone).replace(/\s+/g, '');
  if (cleaned.length >= 11) {
    const lastTwo = cleaned.slice(-2);
    const prefix = cleaned.startsWith('+880') ? cleaned.slice(0, 7) : '+880 17';
    return `${prefix.slice(0, 4)} ${prefix.slice(4)}XX-XXXX${lastTwo}`;
  }
  return phone;
}

export function getLiquidityBandMeta(band, lang = 'en') {
  const isBn = lang === 'bn';
  switch (band) {
    case 'HIGH':
      return {
        band: 'HIGH',
        bandDisplay: isBn ? 'উচ্চ' : 'HIGH',
        label: isBn ? 'উচ্চ ক্যাশ তারল্য' : 'High Liquidity',
        rangeText: isBn ? '৳২০,০০০-এর বেশি' : 'Above ৳20,000',
        maxGuaranteed: 50000,
        minCovered: 20001,
        maxReservable: 25000,
        colorHex: '#027B26',
        badgeClass: 'bg-positive-soft text-positive',
        dotClass: 'bg-positive',
      };
    case 'MEDIUM':
      return {
        band: 'MEDIUM',
        bandDisplay: isBn ? 'মাঝারি' : 'MEDIUM',
        label: isBn ? 'মাঝারি ক্যাশ তারল্য' : 'Medium Liquidity',
        rangeText: isBn ? '৳৫,০০০ – ৳২০,০০০' : '৳5,000 – ৳20,000',
        maxGuaranteed: 20000,
        minCovered: 5000,
        maxReservable: 20000,
        colorHex: '#8A5300',
        badgeClass: 'bg-caution-soft text-caution',
        dotClass: 'bg-caution',
      };
    case 'LOW':
    default:
      return {
        band: 'LOW',
        bandDisplay: isBn ? 'স্বল্প' : 'LOW',
        label: isBn ? 'স্বল্প ক্যাশ তারল্য' : 'Low Liquidity',
        rangeText: isBn ? '৳৫,০০০-এর নিচে' : 'Below ৳5,000',
        maxGuaranteed: 4500,
        minCovered: 500,
        maxReservable: 4500,
        colorHex: '#B51B37',
        badgeClass: 'bg-negative-soft text-negative',
        dotClass: 'bg-negative',
      };
  }
}

export function canBandCoverAmount(band, requestedAmount) {
  const amt = Number(requestedAmount) || 0;
  if (amt <= 0) return true;
  if (band === 'HIGH') return amt <= 50000;
  if (band === 'MEDIUM') return amt <= 20000;
  if (band === 'LOW') return amt < 5000;
  return false;
}
