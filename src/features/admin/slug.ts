/** URL slug from a name: "Anker 20,000mAh Power Bank" → "anker-20000mah-power-bank". */
export function slugify(input: string, maxLength = 80): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[,']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** "45,000" / "₦45000" / " 45 000 " → 45000. Empty → null. Anything else → NaN. */
export function parseNaira(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? Math.round(value) : NaN;
  const cleaned = value.replace(/[₦,\s]/g, "");
  if (cleaned === "") return null;
  return /^\d+$/.test(cleaned) ? Number(cleaned) : NaN;
}

/** Gross margin as a whole percentage of the selling price, or null when it can't be worked out. */
export function marginPercent(price: number, cost: number): number | null {
  if (!Number.isFinite(price) || !Number.isFinite(cost) || price <= 0) return null;
  return Math.round(((price - cost) / price) * 100);
}
