/**
 * Nigerian phone numbers are stored as "234" + 10 digits, e.g. "2348012345678".
 * That is also the format wa.me links expect (international, no "+").
 */

const STORED = /^234[789]\d{9}$/;

/**
 * Accepts the ways people actually type numbers — "0801 234 5678", "+234 801 234 5678",
 * "2348012345678", "801-234-5678" — and returns "2348012345678", or null if it isn't
 * a valid Nigerian mobile number.
 */
export function normalizeNigerianPhone(input: string): string | null {
  const digits = input.replace(/[^\d]/g, "");
  let candidate: string;

  if (digits.startsWith("234")) {
    candidate = digits;
  } else if (digits.startsWith("0") && digits.length === 11) {
    candidate = `234${digits.slice(1)}`;
  } else if (digits.length === 10) {
    candidate = `234${digits}`;
  } else {
    return null;
  }

  return STORED.test(candidate) ? candidate : null;
}

export function isStoredPhone(value: string): boolean {
  return STORED.test(value);
}

/** "2348012345678" → "0801 234 5678" (how Nigerians read numbers). */
export function formatPhoneLocal(stored: string): string {
  if (!STORED.test(stored)) return stored;
  const local = `0${stored.slice(3)}`;
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}
