"use client";

import { useEffect, useState } from "react";
import { formatNaira } from "@/lib/money";
import { checkCart } from "./actions";
import { useCart } from "./store";

/**
 * Re-checks the cart against the server once it has loaded from the browser, applies any
 * price or availability change and returns plain-language notices about what changed.
 */
export function useCartCheck(hydrated: boolean) {
  const [done, setDone] = useState(false);
  const [notices, setNotices] = useState<string[]>([]);
  const hasLines = useCart((s) => s.lines.length > 0);

  useEffect(() => {
    if (!hydrated) return;
    const { lines, sync } = useCart.getState();
    if (lines.length === 0) return;

    let cancelled = false;
    checkCart(lines.map(({ key, type, id }) => ({ key, type, id })))
      .then((results) => {
        if (cancelled) return;
        const found: string[] = [];
        for (const r of results) {
          const line = lines.find((l) => l.key === r.key);
          if (!line) continue;
          if (!r.available) {
            found.push(`${line.name} is no longer available, so it was taken out of your cart.`);
          } else if (r.price !== line.unitPrice) {
            found.push(`${r.name} is now ${formatNaira(r.price)} (was ${formatNaira(line.unitPrice)}).`);
          } else if (line.quantity > r.maxQuantity) {
            found.push(`Only ${r.maxQuantity} of ${r.name} available, so we lowered the quantity.`);
          }
        }
        sync(results);
        setNotices(found);
      })
      .catch(() => {
        // Not fatal: the order is re-priced when it's saved.
      })
      .finally(() => {
        if (!cancelled) setDone(true);
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated]);

  return { checking: hydrated && hasLines && !done, notices };
}
