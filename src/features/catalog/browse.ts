import type { Availability, BrowseProduct } from "./types";

/**
 * Search, filters, sorting and paging for /shop and /category/[slug].
 * Pure functions over the cached catalogue, so they're easy to test and the same rules
 * apply wherever products are listed. Every filter lives in the URL.
 */

export const PAGE_SIZE = 24;

export const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const;
export type Sort = (typeof SORTS)[number]["value"];

/** "Ready" covers in stock and limited stock; "order" is supplier-backed stock. */
export const STOCK_OPTIONS = [
  { value: "ready", label: "In stock", matches: ["in_stock", "limited_stock"] },
  { value: "order", label: "Ships on order", matches: ["on_order"] },
] as const satisfies readonly { value: string; label: string; matches: readonly Availability[] }[];
export type StockOption = (typeof STOCK_OPTIONS)[number]["value"];

export type ShopFilters = {
  q: string;
  category: string | null;
  brands: string[];
  stock: StockOption[];
  min: number | null;
  max: number | null;
  sort: Sort;
  page: number;
};

type Params = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : v ? [v] : [])
    .flatMap((x) => x.split(","))
    .map((x) => x.trim())
    .filter(Boolean);
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function naira(v: string | string[] | undefined): number | null {
  const n = Number(first(v).replace(/[₦,\s]/g, ""));
  return first(v) && Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

export function parseShopParams(params: Params): ShopFilters {
  const sort = first(params.sort);
  const stock = list(params.stock).filter((s): s is StockOption => STOCK_OPTIONS.some((o) => o.value === s));
  let min = naira(params.min);
  let max = naira(params.max);
  if (min !== null && max !== null && min > max) [min, max] = [max, min];
  const page = Number.parseInt(first(params.page), 10);
  return {
    q: first(params.q).trim().slice(0, 80),
    category: first(params.category) || null,
    brands: [...new Set(list(params.brand))].slice(0, 20),
    stock: [...new Set(stock)],
    min,
    max,
    sort: SORTS.some((s) => s.value === sort) ? (sort as Sort) : "featured",
    page: Number.isFinite(page) && page > 1 ? page : 1,
  };
}

/** Query string for a set of filters (defaults left out), so links stay short and shareable. */
export function shopQuery(f: Partial<ShopFilters>): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.category) p.set("category", f.category);
  for (const b of f.brands ?? []) p.append("brand", b);
  for (const s of f.stock ?? []) p.append("stock", s);
  if (f.min !== null && f.min !== undefined) p.set("min", String(f.min));
  if (f.max !== null && f.max !== undefined) p.set("max", String(f.max));
  if (f.sort && f.sort !== "featured") p.set("sort", f.sort);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}

/* ─── Search ───────────────────────────────────────────────────────────────── */

function normalise(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function words(text: string | null | undefined) {
  return text ? normalise(text).split(" ").filter(Boolean) : [];
}

/** "stands" also finds "stand", "hubs" finds "hub". */
function variants(token: string) {
  const out = [token];
  if (token.length > 3 && token.endsWith("es")) out.push(token.slice(0, -2));
  if (token.length > 3 && token.endsWith("s")) out.push(token.slice(0, -1));
  return out;
}

/**
 * Score a product for a search: every word typed must start a word somewhere in the product
 * (name, brand, SKU, tags, short description or category). Name matches count most.
 * Returns 0 when it doesn't match.
 */
export function searchScore(p: BrowseProduct, query: string): number {
  const tokens = words(query);
  if (!tokens.length) return 1;
  const name = words(p.name);
  // "USB-C" is also found as "usbc", "7-in-1" as "7in1".
  const joined = name.flatMap((w, i) => [name.slice(i, i + 2).join(""), name.slice(i, i + 3).join("")]);
  const fields: [string[], number][] = [
    [[...name, ...joined], 4],
    [[...words(p.brand), ...words(p.sku), normalise(p.sku).replace(/ /g, ""), ...p.tags.flatMap(words)], 2],
    [[...words(p.shortDescription), ...words(p.categoryName)], 1],
  ];
  let score = 0;
  for (const token of tokens) {
    let best = 0;
    for (const v of variants(token)) {
      for (const [ws, weight] of fields) {
        // One or two characters ("c", "4k") must match a whole word, or they'd match nearly everything.
        const hit = v.length <= 2 ? ws.includes(v) : ws.some((w) => w.startsWith(v));
        if (hit) best = Math.max(best, weight + (ws.includes(v) ? 1 : 0));
      }
    }
    if (!best) return 0;
    score += best;
  }
  return score;
}

/* ─── Filtering ────────────────────────────────────────────────────────────── */

const stockRank: Record<Availability, number> = {
  in_stock: 0,
  limited_stock: 0,
  on_order: 1,
  out_of_stock: 2,
};

function matchesStock(p: BrowseProduct, stock: StockOption[]) {
  if (!stock.length) return true;
  return stock.some((s) =>
    (STOCK_OPTIONS.find((o) => o.value === s)!.matches as readonly Availability[]).includes(p.availability),
  );
}

export type Facet = { value: string; label: string; count: number };

export type ShopResult = {
  items: BrowseProduct[];
  total: number;
  page: number;
  pageCount: number;
  /** Counts within the current search and category, ignoring that facet's own selection. */
  facets: { categories: Facet[]; brands: Facet[]; stock: Facet[] };
  priceRange: { min: number; max: number } | null;
};

export function browse(catalog: BrowseProduct[], f: ShopFilters): ShopResult {
  const scores = new Map<string, number>();
  const searched = catalog.filter((p) => {
    const s = searchScore(p, f.q);
    if (s) scores.set(p.id, s);
    return s > 0;
  });

  const inPrice = (p: BrowseProduct) =>
    (f.min === null || p.price >= f.min) && (f.max === null || p.price <= f.max);
  const inCategory = (p: BrowseProduct) => !f.category || p.categorySlug === f.category;
  const inBrand = (p: BrowseProduct) => !f.brands.length || (p.brand !== null && f.brands.includes(p.brand));

  const count = <K extends string>(items: BrowseProduct[], key: (p: BrowseProduct) => K | null) => {
    const m = new Map<K, number>();
    for (const p of items) {
      const k = key(p);
      if (k !== null) m.set(k, (m.get(k) ?? 0) + 1);
    }
    return m;
  };

  const categoryCounts = count(
    searched.filter((p) => inBrand(p) && inPrice(p) && matchesStock(p, f.stock)),
    (p) => p.categorySlug,
  );
  const categoryNames = new Map(catalog.map((p) => [p.categorySlug, p.categoryName]));
  const brandCounts = count(
    searched.filter((p) => inCategory(p) && inPrice(p) && matchesStock(p, f.stock)),
    (p) => p.brand,
  );
  const stockScope = searched.filter((p) => inCategory(p) && inBrand(p) && inPrice(p));
  const priceScope = searched.filter((p) => inCategory(p));

  const matched = searched.filter(
    (p) => inCategory(p) && inBrand(p) && inPrice(p) && matchesStock(p, f.stock),
  );

  const sorted = [...matched].sort((a, b) => {
    const stock = stockRank[a.availability] - stockRank[b.availability];
    const outLast = Number(a.availability === "out_of_stock") - Number(b.availability === "out_of_stock");
    const newest = b.createdAt.localeCompare(a.createdAt);
    switch (f.sort) {
      case "price-asc":
        return a.price - b.price || stock;
      case "price-desc":
        return b.price - a.price || stock;
      case "newest":
        return outLast || newest;
      default:
        return (
          outLast ||
          (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0) ||
          Number(b.isFeatured) - Number(a.isFeatured) ||
          stock ||
          newest
        );
    }
  });

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(f.page, pageCount);
  const prices = priceScope.map((p) => p.price);

  return {
    items: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: sorted.length,
    page,
    pageCount,
    facets: {
      categories: [...categoryCounts]
        .map(([value, n]) => ({ value, label: categoryNames.get(value) ?? value, count: n }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      brands: [...brandCounts]
        .map(([value, n]) => ({ value, label: value, count: n }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      stock: STOCK_OPTIONS.map((o) => ({
        value: o.value,
        label: o.label,
        count: stockScope.filter((p) => matchesStock(p, [o.value])).length,
      })),
    },
    priceRange: prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null,
  };
}
