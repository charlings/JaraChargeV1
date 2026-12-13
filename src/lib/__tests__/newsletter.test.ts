import { describe, expect, it } from "vitest";
import { subscriberStats, type Subscriber } from "@/features/admin/newsletter-stats";

const sub = (source: Subscriber["source"], daysAgo: number): Subscriber => ({
  id: `${source}-${daysAgo}`,
  email: `${source}${daysAgo}@example.com`,
  source,
  created_at: new Date(Date.UTC(2026, 11, 13) - daysAgo * 86_400_000).toISOString(),
});

describe("subscriberStats", () => {
  const now = new Date(Date.UTC(2026, 11, 13));

  it("counts totals, sources and the last 30 days", () => {
    const rows = [sub("popup", 0), sub("footer", 5), sub("footer", 29), sub("popup", 31), sub("footer", 120)];
    expect(subscriberStats(rows, now)).toEqual({ total: 5, lastThirtyDays: 3, fromPopup: 2, fromFooter: 3 });
  });

  it("handles an empty list", () => {
    expect(subscriberStats([], now)).toEqual({ total: 0, lastThirtyDays: 0, fromPopup: 0, fromFooter: 0 });
  });
});
