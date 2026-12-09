"use client";

import { useEffect, useState } from "react";

/**
 * Sends the browser to WhatsApp once, shortly after the order page loads. Same-tab navigation,
 * not window.open, so pop-up blockers leave it alone. The big button on the page is the fallback.
 */
export function AutoOpenWhatsApp({ href }: { href: string }) {
  const [state, setState] = useState<"waiting" | "opened">("waiting");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setState("opened");
      window.location.href = href;
    }, 900);
    return () => window.clearTimeout(timer);
  }, [href]);

  return (
    <p role="status" className="text-slate text-sm">
      {state === "waiting" ? "Opening WhatsApp…" : "WhatsApp didn't open? Use the button below."}
    </p>
  );
}
