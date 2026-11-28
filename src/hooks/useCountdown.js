import { useState, useEffect } from 'react';
import { formatCountdown } from '../utils/formatters';

export function useCountdown(expiresAt, totalDurationSec = 900, lang = 'en') {
  const computeRemaining = () => {
    if (!expiresAt) return 0;
    const diffMs = new Date(expiresAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(diffMs / 1000));
  };

  const [remainingSeconds, setRemainingSeconds] = useState(computeRemaining);

  useEffect(() => {
    if (!expiresAt) {
      setRemainingSeconds(0);
      return undefined;
    }

    setRemainingSeconds(computeRemaining());

    const timer = setInterval(() => {
      const next = computeRemaining();
      setRemainingSeconds(next);
      if (next <= 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt]);

  const progressPercent =
    totalDurationSec > 0
      ? Math.min(100, Math.max(0, (remainingSeconds / totalDurationSec) * 100))
      : 0;

  return {
    remainingSeconds,
    formatted: formatCountdown(remainingSeconds, lang),
    progressPercent,
    isExpired: Boolean(expiresAt) && remainingSeconds <= 0,
  };
}
