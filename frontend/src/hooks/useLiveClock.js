import { useEffect, useState } from 'react';
import { formatDateTime } from '../utils/formatters';

/**
 * Custom hook that provides a live ticking Date & Time stamp.
 */
export function useLiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return {
    now,
    formatted: formatDateTime(now)
  };
}
