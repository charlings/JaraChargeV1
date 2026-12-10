/**
 * Where error pages send people when something breaks. The contact page reads the WhatsApp number
 * from the database; if the database is the problem, NEXT_PUBLIC_WHATSAPP_NUMBER (234…) still works.
 */
export function supportHref(): string {
  const n = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  return n && /^234\d{10}$/.test(n)
    ? `https://wa.me/${n}?text=${encodeURIComponent("Hi JaraCharge, your website showed me an error.")}`
    : "/contact";
}
