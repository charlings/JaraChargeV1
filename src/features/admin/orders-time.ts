const HOUR = 3_600_000;

/** Start of today in Lagos (UTC+1, no daylight saving), as a timestamp. */
export function lagosMidnight(now: number): number {
  const lagos = new Date(now + HOUR);
  lagos.setUTCHours(0, 0, 0, 0);
  return lagos.getTime() - HOUR;
}
