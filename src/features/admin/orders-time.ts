const HOUR = 3_600_000;

/** Start of today in Lagos (UTC+1, no daylight saving), as a timestamp. */
export function lagosMidnight(now: number): number {
  const lagos = new Date(now + HOUR);
  lagos.setUTCHours(0, 0, 0, 0);
  return lagos.getTime() - HOUR;
}

/**
 * The time of this request. Admin pages render per request (they read the session first),
 * so reading the clock in them is safe.
 */
export function requestTime(): number {
  return Date.now();
}
