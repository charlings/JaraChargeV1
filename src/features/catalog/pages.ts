/** Pages that have their own address instead of /policies/<slug>. */
export const STANDALONE_PAGES = ["about", "faq", "contact"];

export function pageAddress(slug: string) {
  return STANDALONE_PAGES.includes(slug) ? `/${slug}` : `/policies/${slug}`;
}
