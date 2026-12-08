/**
 * Money is stored and passed around as whole naira (integers). Never floats.
 */

const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

const plainFormatter = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

/** "₦18,000" — for the website. */
export function formatNaira(amount: number): string {
  return nairaFormatter.format(amount);
}

/**
 * "N18,000" — for WhatsApp messages. Some older phones render "₦" as an empty box,
 * so messages use a plain "N".
 */
export function formatNairaPlain(amount: number): string {
  return `N${plainFormatter.format(amount)}`;
}
