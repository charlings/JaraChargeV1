"use client";

import { ArrowRight, CornerDownLeft, LoaderCircle, Package, Search, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { Kbd } from "@/components/ui/badge";
import { adminSearch, type SearchHit } from "@/features/admin/actions/search";
import type { AdminNavGroup } from "@/features/admin/nav";
import { cn } from "@/lib/utils";

type Item = { key: string; href: string; title: string; detail?: string; icon: "page" | "order" | "product" };

/**
 * ⌘K / Ctrl+K: jump to any admin page, or find an order or product. Arrow keys move,
 * Enter opens, Escape closes.
 */
export function CommandMenu({ groups, trigger }: { groups: AdminNavGroup[]; trigger: "bar" | "icon" }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [active, setActive] = useState(0);
  const [searching, startSearch] = useTransition();
  const listId = useId();
  const mac = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => true,
  );

  useEffect(() => {
    if (trigger !== "bar") return; // one keyboard listener, from the desktop trigger
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [trigger]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      input.current?.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const t = setTimeout(() => startSearch(async () => setHits(await adminSearch(q))), 180);
    return () => clearTimeout(t);
  }, [query]);

  const q = query.trim().toLowerCase();
  const pages: Item[] = groups
    .flatMap((g) => g.items)
    .filter((i) => !q || i.label.toLowerCase().includes(q))
    .map((i) => ({ key: i.href, href: i.href, title: i.label, icon: "page" }));
  const found: Item[] =
    q.length >= 2
      ? hits.map((h) => ({ key: h.href, href: h.href, title: h.title, detail: h.detail, icon: h.kind }))
      : [];
  const items = [...found, ...pages];
  const current = Math.min(active, Math.max(items.length - 1, 0));

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    setHits([]);
    router.push(href);
  };

  return (
    <>
      {trigger === "bar" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="border-hairline bg-surface text-muted hover:border-hairline-strong flex h-9 w-full max-w-[320px] items-center gap-2 rounded-lg border px-3 text-[13px] transition-colors"
        >
          <Search className="size-4" aria-hidden />
          Search orders, products, pages
          <span className="ml-auto flex gap-1" aria-hidden>
            <Kbd>{mac ? "⌘" : "Ctrl"}</Kbd>
            <Kbd>K</Kbd>
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Search"
          className="text-muted hover:bg-sunken hover:text-fg grid size-9 place-items-center rounded-lg"
        >
          <Search className="size-[18px]" aria-hidden />
        </button>
      )}

      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        aria-label="Search the admin"
        className="border-hairline bg-surface text-fg mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-xl border p-0 shadow-[0_24px_60px_-12px_rgb(9_9_11/0.35)] backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
      >
        <div className="border-hairline flex items-center gap-3 border-b px-4">
          {searching ? (
            <LoaderCircle className="text-muted size-4 animate-spin" aria-hidden />
          ) : (
            <Search className="text-muted size-4" aria-hidden />
          )}
          <input
            ref={input}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((current + 1) % Math.max(items.length, 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((current - 1 + items.length) % Math.max(items.length, 1));
              } else if (e.key === "Enter" && items[current]) {
                e.preventDefault();
                go(items[current].href);
              }
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={items[current] ? `${listId}-${current}` : undefined}
            aria-label="Search orders, products and pages"
            placeholder="Order number, customer, product or SKU"
            className="placeholder:text-muted/70 h-12 flex-1 bg-transparent text-[15px] outline-none"
          />
          <Kbd>Esc</Kbd>
        </div>
        <ul id={listId} role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-1.5">
          {items.length === 0 && (
            <li className="text-muted px-3 py-8 text-center text-sm">
              {searching ? "Searching…" : `Nothing matches “${query}”.`}
            </li>
          )}
          {items.map((item, i) => {
            const Icon = item.icon === "order" ? ShoppingBag : item.icon === "product" ? Package : ArrowRight;
            const header =
              i === 0 && found.length > 0 ? "Found" : i === found.length ? (q ? "Pages" : "Go to") : null;
            return (
              <li key={item.key} role="presentation">
                {header && <p className="text-muted px-2.5 pt-2.5 pb-1.5 text-xs font-medium">{header}</p>}
                <button
                  type="button"
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === current}
                  tabIndex={-1}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(item.href)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm",
                    i === current ? "bg-sunken text-fg" : "text-fg/90",
                  )}
                >
                  <Icon className="text-muted size-4 shrink-0" aria-hidden />
                  <span className={cn("min-w-0 truncate", item.icon === "order" && "num")}>{item.title}</span>
                  {item.detail && (
                    <span className="text-muted min-w-0 truncate text-[13px]">{item.detail}</span>
                  )}
                  {i === current && (
                    <CornerDownLeft className="text-muted ml-auto size-3.5 shrink-0" aria-hidden />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </dialog>
    </>
  );
}
