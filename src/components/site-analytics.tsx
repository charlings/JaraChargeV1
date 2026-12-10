"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/**
 * Vercel Web Analytics for the store. Admin pages are never sent, and order and tracking links
 * lose their query string (it holds the order's private key or reference).
 */
function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (url.pathname.startsWith("/admin")) return null;
  if (url.pathname.startsWith("/order/") || url.pathname.startsWith("/track")) {
    url.search = "";
    // One page per order isn't useful in reports; group them.
    if (url.pathname.startsWith("/order/")) url.pathname = "/order/[reference]";
  }
  return { ...event, url: url.toString() };
}

export function SiteAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
