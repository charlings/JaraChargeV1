export type Subscriber = {
  id: string;
  email: string;
  source: "footer" | "popup";
  created_at: string;
};

/** Headline numbers for the top of the page. */
export function subscriberStats(rows: Subscriber[], now = new Date()) {
  const monthAgo = now.getTime() - 30 * 24 * 60 * 60 * 1000;
  return {
    total: rows.length,
    lastThirtyDays: rows.filter((r) => new Date(r.created_at).getTime() >= monthAgo).length,
    fromPopup: rows.filter((r) => r.source === "popup").length,
    fromFooter: rows.filter((r) => r.source === "footer").length,
  };
}
