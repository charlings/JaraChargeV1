"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useOptimistic, useRef, useState, useTransition, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import {
  shopQuery,
  SORTS,
  type ShopFilters,
  type ShopResult,
  type Sort,
  type StockOption,
} from "@/features/catalog/browse";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";

type Props = {
  filters: ShopFilters;
  result: Omit<ShopResult, "items">;
  /** On a category page the category is part of the path, not a filter. */
  fixedCategory?: { slug: string; name: string };
  categories: { slug: string; name: string }[];
  children: ReactNode;
};

/**
 * Filters, sort, result count and paging around a product grid. Everything is a URL change,
 * so results can be shared and the back button works. The filter form also works without
 * JavaScript (it submits as a plain GET form).
 */
export function ShopControls({ filters: current, result, fixedCategory, categories, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  // Boxes tick and the sort changes straight away; the results follow when they've loaded.
  const [filters, setFilters] = useOptimistic(current);
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = sheet.current;
    if (!d) return;
    if (sheetOpen && !d.open) d.showModal();
    if (!sheetOpen && d.open) d.close();
  }, [sheetOpen]);

  const go = (next: Partial<ShopFilters>, { scroll = false } = {}) => {
    const merged = { ...filters, page: 1, ...next };
    startTransition(() => {
      setFilters(merged);
      router.push(`${pathname}${shopQuery(merged)}`, { scroll });
    });
  };
  const href = (next: Partial<ShopFilters>) => `${pathname}${shopQuery({ ...filters, page: 1, ...next })}`;

  const chips: { label: string; next: Partial<ShopFilters> }[] = [
    ...(filters.q ? [{ label: `“${filters.q}”`, next: { q: "" } }] : []),
    ...(!fixedCategory && filters.category
      ? [
          {
            label: categories.find((c) => c.slug === filters.category)?.name ?? filters.category,
            next: { category: null },
          },
        ]
      : []),
    ...filters.stock.map((s) => ({
      label: result.facets.stock.find((o) => o.value === s)?.label ?? s,
      next: { stock: filters.stock.filter((x) => x !== s) },
    })),
    ...filters.brands.map((b) => ({ label: b, next: { brands: filters.brands.filter((x) => x !== b) } })),
    ...(filters.min !== null || filters.max !== null
      ? [{ label: priceLabel(filters.min, filters.max), next: { min: null, max: null } }]
      : []),
  ];
  const filterCount = chips.length - (filters.q ? 1 : 0);

  const form = (idPrefix: string, onDone?: () => void) => (
    <FilterForm
      idPrefix={idPrefix}
      filters={filters}
      result={result}
      categories={fixedCategory ? null : categories}
      href={href}
      onChange={(next) => {
        go(next);
        onDone?.();
      }}
    />
  );

  return (
    <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
      <aside aria-label="Filters" className="hidden lg:block">
        {form("d")}
      </aside>

      <div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="rounded-control border-line text-ink inline-flex h-11 items-center gap-2 border px-4 text-sm font-semibold lg:hidden"
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            Filters
            {filterCount > 0 && (
              <span className="bg-navy grid size-5 place-items-center rounded-full text-[11px] text-white">
                {filterCount}
              </span>
            )}
          </button>
          <p className="text-slate hidden text-sm lg:block" aria-live="polite">
            {result.total === 1 ? "1 product" : `${result.total} products`}
          </p>
          <label className="ml-auto flex items-center gap-2 text-sm">
            <span className="text-slate hidden sm:inline">Sort by</span>
            <span className="sr-only sm:hidden">Sort by</span>
            <select
              value={filters.sort}
              onChange={(e) => go({ sort: e.target.value as Sort })}
              className="rounded-control border-line text-ink focus:border-blue h-11 border bg-white pr-8 pl-3 font-semibold focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="text-slate mt-3 text-sm lg:hidden" aria-live="polite">
          {result.total === 1 ? "1 product" : `${result.total} products`}
        </p>

        {chips.length > 0 && (
          <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((c) => (
              <li key={c.label}>
                <Link
                  href={href(c.next)}
                  scroll={false}
                  className="bg-stage text-ink hover:bg-line inline-flex h-8 items-center gap-1.5 rounded-full pr-2.5 pl-3 text-xs font-semibold"
                  aria-label={`Remove filter: ${c.label}`}
                >
                  {c.label} <X className="size-3.5" aria-hidden />
                </Link>
              </li>
            ))}
            {chips.length > 1 && (
              <li>
                <Link
                  href={pathname}
                  scroll={false}
                  className="text-slate hover:text-ink px-1 text-xs font-semibold underline underline-offset-2"
                >
                  Clear all
                </Link>
              </li>
            )}
          </ul>
        )}

        <div
          className={cn("mt-6 transition-opacity", pending && "pointer-events-none opacity-50")}
          aria-busy={pending}
        >
          {children}
        </div>

        {result.pageCount > 1 && <Pagination page={result.page} pageCount={result.pageCount} href={href} />}
      </div>

      <dialog
        ref={sheet}
        onClose={() => setSheetOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setSheetOpen(false);
        }}
        aria-labelledby="filters-title"
        className="text-ink fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none rounded-t-[18px] bg-white p-0 open:animate-[sheet-in_240ms_ease-out] lg:hidden"
      >
        <div className="border-line sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
          <h2 id="filters-title" className="text-navy text-base font-extrabold tracking-[0.04em] uppercase">
            Filters
          </h2>
          <button
            type="button"
            onClick={() => setSheetOpen(false)}
            className="hover:bg-stage grid size-9 place-items-center rounded-full"
            aria-label="Close filters"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="px-5 pt-2 pb-6">{form("m")}</div>
        <div className="border-line sticky bottom-0 border-t bg-white px-5 py-4">
          <button
            type="button"
            onClick={() => setSheetOpen(false)}
            className="rounded-control bg-navy hover:bg-blue h-12 w-full text-sm font-bold text-white"
          >
            {result.total === 1 ? "Show 1 product" : `Show ${result.total} products`}
          </button>
        </div>
      </dialog>
    </div>
  );
}

function priceLabel(min: number | null, max: number | null) {
  if (min !== null && max !== null) return `${formatNaira(min)} – ${formatNaira(max)}`;
  if (min !== null) return `From ${formatNaira(min)}`;
  return `Up to ${formatNaira(max!)}`;
}

/* ─── Filter form ──────────────────────────────────────────────────────────── */

function FilterForm({
  idPrefix,
  filters,
  result,
  categories,
  href,
  onChange,
}: {
  idPrefix: string;
  filters: ShopFilters;
  result: Omit<ShopResult, "items">;
  categories: { slug: string; name: string }[] | null;
  href: (next: Partial<ShopFilters>) => string;
  onChange: (next: Partial<ShopFilters>) => void;
}) {
  const [q, setQ] = useState(filters.q);
  const [min, setMin] = useState(filters.min?.toString() ?? "");
  const [max, setMax] = useState(filters.max?.toString() ?? "");
  // Keep the boxes in step when the URL changes from elsewhere (chips, back button).
  const [seen, setSeen] = useState(filters);
  if (seen !== filters) {
    setSeen(filters);
    setQ(filters.q);
    setMin(filters.min?.toString() ?? "");
    setMax(filters.max?.toString() ?? "");
  }

  const toNumber = (v: string) => {
    const n = Number(v.replace(/[₦,\s]/g, ""));
    return v.trim() && Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
  };

  const toggle = <T extends string>(list: T[], value: T) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const categoryFacet = new Map(result.facets.categories.map((c) => [c.value, c.count]));

  return (
    <form
      method="get"
      onSubmit={(e) => {
        e.preventDefault();
        onChange({ q: q.trim(), min: toNumber(min), max: toNumber(max) });
      }}
      className="divide-line divide-y"
    >
      {/* Keep the other filters when the form is sent without JavaScript. */}
      {filters.sort !== "featured" && <input type="hidden" name="sort" value={filters.sort} />}

      <div className="pb-6">
        <label htmlFor={`${idPrefix}-q`} className="text-navy text-sm font-bold">
          Search
        </label>
        <div className="relative mt-3">
          <Search
            className="text-slate pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden
          />
          <input
            id={`${idPrefix}-q`}
            name="q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Stand, hub, UPS…"
            className="rounded-control border-line focus:border-blue h-11 w-full border bg-white pr-3 pl-9 text-sm focus:outline-none"
          />
        </div>
      </div>

      {categories && (
        <fieldset className="py-6">
          <legend className="text-navy float-left w-full text-sm font-bold">Category</legend>
          {filters.category && <input type="hidden" name="category" value={filters.category} />}
          <ul className="clear-both space-y-1 pt-3">
            <li>
              <FacetLink href={href({ category: null })} active={!filters.category}>
                All categories
              </FacetLink>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <FacetLink
                  href={href({ category: c.slug })}
                  active={filters.category === c.slug}
                  count={categoryFacet.get(c.slug) ?? 0}
                >
                  {c.name}
                </FacetLink>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      <fieldset className="py-6">
        <legend className="text-navy float-left w-full text-sm font-bold">Availability</legend>
        <ul className="clear-both space-y-2.5 pt-3">
          {result.facets.stock.map((s) => (
            <li key={s.value}>
              <Check
                id={`${idPrefix}-stock-${s.value}`}
                name="stock"
                value={s.value}
                checked={filters.stock.includes(s.value as StockOption)}
                onChange={() => onChange({ stock: toggle(filters.stock, s.value as StockOption) })}
                label={s.label}
                count={s.count}
              />
            </li>
          ))}
        </ul>
      </fieldset>

      {result.facets.brands.length > 0 && (
        <fieldset className="py-6">
          <legend className="text-navy float-left w-full text-sm font-bold">Brand</legend>
          <ul className="clear-both max-h-64 space-y-2.5 overflow-y-auto pt-3">
            {result.facets.brands.map((b, i) => (
              <li key={b.value}>
                <Check
                  id={`${idPrefix}-brand-${i}`}
                  name="brand"
                  value={b.value}
                  checked={filters.brands.includes(b.value)}
                  onChange={() => onChange({ brands: toggle(filters.brands, b.value) })}
                  label={b.label}
                  count={b.count}
                />
              </li>
            ))}
            {/* A chosen brand with no matches left still shows, so it can be unticked. */}
            {filters.brands
              .filter((b) => !result.facets.brands.some((f) => f.value === b))
              .map((b, i) => (
                <li key={b}>
                  <Check
                    id={`${idPrefix}-brand-x${i}`}
                    name="brand"
                    value={b}
                    checked
                    onChange={() => onChange({ brands: toggle(filters.brands, b) })}
                    label={b}
                    count={0}
                  />
                </li>
              ))}
          </ul>
        </fieldset>
      )}

      <fieldset className="pt-6">
        <legend className="text-navy float-left w-full text-sm font-bold">Price</legend>
        {result.priceRange && (
          <p className="text-slate clear-both pt-1 text-xs">
            {formatNaira(result.priceRange.min)} to {formatNaira(result.priceRange.max)}
          </p>
        )}
        <div className="clear-both grid grid-cols-2 gap-2 pt-3">
          <PriceBox id={`${idPrefix}-min`} name="min" label="Min" value={min} onChange={setMin} />
          <PriceBox id={`${idPrefix}-max`} name="max" label="Max" value={max} onChange={setMax} />
        </div>
        <button
          type="submit"
          className="rounded-control border-navy text-navy hover:bg-navy mt-3 h-10 w-full border text-sm font-semibold transition-colors hover:text-white"
        >
          Apply
        </button>
      </fieldset>
    </form>
  );
}

function FacetLink({
  href,
  active,
  count,
  children,
}: {
  href: string;
  active: boolean;
  count?: number;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "rounded-control -mx-2 flex items-center justify-between px-2 py-1.5 text-sm",
        active ? "bg-stage text-navy font-semibold" : "text-ink/80 hover:text-blue",
        count === 0 && !active && "text-slate/70",
      )}
    >
      {children}
      {count !== undefined && <span className="text-slate text-xs tabular-nums">{count}</span>}
    </Link>
  );
}

function Check({
  id,
  name,
  value,
  checked,
  onChange,
  label,
  count,
}: {
  id: string;
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  count: number;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-3 text-sm">
      <input
        id={id}
        type="checkbox"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="accent-navy size-4 shrink-0"
      />
      <span className={cn("flex-1", count === 0 && !checked ? "text-slate/70" : "text-ink/85")}>{label}</span>
      <span className="text-slate text-xs tabular-nums">{count}</span>
    </label>
  );
}

function PriceBox({
  id,
  name,
  label,
  value,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {label} price
      </label>
      <span className="text-slate pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm">
        ₦
      </span>
      <input
        id={id}
        name={name}
        inputMode="numeric"
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-control border-line focus:border-blue h-10 w-full border bg-white pr-2 pl-7 text-sm focus:outline-none"
      />
    </div>
  );
}

/* ─── Pagination ───────────────────────────────────────────────────────────── */

function Pagination({
  page,
  pageCount,
  href,
}: {
  page: number;
  pageCount: number;
  href: (next: Partial<ShopFilters>) => string;
}) {
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1,
  );
  const arrow =
    "rounded-control border-line text-ink hover:border-navy grid size-10 place-items-center border aria-disabled:pointer-events-none aria-disabled:opacity-40";

  return (
    <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-1.5">
      <Link
        href={href({ page: page - 1 })}
        aria-disabled={page === 1}
        tabIndex={page === 1 ? -1 : undefined}
        className={arrow}
        aria-label="Previous page"
      >
        <ChevronLeft className="size-4" aria-hidden />
      </Link>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1.5">
          {i > 0 && p - pages[i - 1] > 1 && <span className="text-slate px-1">…</span>}
          <Link
            href={href({ page: p })}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              "rounded-control grid h-10 min-w-10 place-items-center px-3 text-sm font-semibold",
              p === page ? "bg-navy text-white" : "text-ink hover:bg-stage",
            )}
          >
            {p}
          </Link>
        </span>
      ))}
      <Link
        href={href({ page: page + 1 })}
        aria-disabled={page === pageCount}
        tabIndex={page === pageCount ? -1 : undefined}
        className={arrow}
        aria-label="Next page"
      >
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </nav>
  );
}
