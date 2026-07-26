import { useEffect, useState } from 'react';

/**
 * Returns a `Date.now()` value that refreshes on an interval, so elapsed-time
 * displays tick without manual re-renders.
 */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
