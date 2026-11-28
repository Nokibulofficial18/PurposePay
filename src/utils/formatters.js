/**
 * Formats a number in Bangladeshi Taka (৳) using South Asian lakh/crore grouping (e.g., ৳1,00,000)
 */
export function formatBDT(amount, { showSign = false, compact = false } = {}) {
  const numeric = Number(amount) || 0;
  const absVal = Math.abs(numeric);

  if (compact && absVal >= 100000) {
    const lakh = (absVal / 100000).toFixed(absVal % 100000 === 0 ? 0 : 2);
    const prefix = showSign ? (numeric >= 0 ? '+৳' : '-৳') : numeric < 0 ? '-৳' : '৳';
    return `${prefix}${lakh}L`;
  }

  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(absVal));

  if (showSign) {
    return `${numeric >= 0 ? '+' : '-'}৳${formatted}`;
  }
  return `${numeric < 0 ? '-' : ''}৳${formatted}`;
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

export function formatCountdown(totalSeconds) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(clamped / 60)).padStart(2, '0');
  const secs = String(clamped % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function formatTimestamp(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function maskPhoneNumber(phone) {
  if (!phone) return '+880 17XX-XXXXXX';
  const cleaned = phone.replace(/\s+/g, '');
  if (cleaned.length >= 11) {
    const lastTwo = cleaned.slice(-2);
    const prefix = cleaned.startsWith('+880') ? cleaned.slice(0, 7) : '+880 17';
    return `${prefix.slice(0, 4)} ${prefix.slice(4)}XX-XXXX${lastTwo}`;
  }
  return phone;
}

export function getLiquidityBandMeta(band) {
  switch (band) {
    case 'HIGH':
      return {
        band: 'HIGH',
        label: 'High Liquidity',
        rangeText: 'Above ৳20,000',
        maxGuaranteed: 50000,
        minCovered: 20001,
        maxReservable: 25000,
        colorHex: '#22C55E',
        badgeClass: 'bg-liquidity-high/15 text-liquidity-high border-liquidity-high/30',
        dotClass: 'bg-liquidity-high',
      };
    case 'MEDIUM':
      return {
        band: 'MEDIUM',
        label: 'Medium Liquidity',
        rangeText: '৳5,000 – ৳20,000',
        maxGuaranteed: 20000,
        minCovered: 5000,
        maxReservable: 20000,
        colorHex: '#F59E0B',
        badgeClass: 'bg-liquidity-medium/15 text-liquidity-medium border-liquidity-medium/30',
        dotClass: 'bg-liquidity-medium',
      };
    case 'LOW':
    default:
      return {
        band: 'LOW',
        label: 'Low Liquidity',
        rangeText: 'Below ৳5,000',
        maxGuaranteed: 4500,
        minCovered: 500,
        maxReservable: 4500,
        colorHex: '#EF4444',
        badgeClass: 'bg-liquidity-low/15 text-liquidity-low border-liquidity-low/30',
        dotClass: 'bg-liquidity-low',
      };
  }
}

/**
 * Checks whether an agent's liquidity band can cover a user's requested BDT amount.
 * HIGH covers up to ৳50,000 (guaranteed > ৳20,000), MEDIUM covers up to ৳20,000, LOW covers below ৳5,000 (up to ৳4,500).
 */
export function canBandCoverAmount(band, requestedAmount) {
  const amt = Number(requestedAmount) || 0;
  if (amt <= 0) return true;
  if (band === 'HIGH') return amt <= 50000;
  if (band === 'MEDIUM') return amt <= 20000;
  if (band === 'LOW') return amt < 5000;
  return false;
}
