import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import type { CategorySummary } from "@/features/catalog/types";
import { Logo } from "./logo";
import { CartButton } from "./cart-button";
import { MobileMenu } from "./mobile-menu";

const navLink = "text-[13px] font-semibold tracking-[0.06em] text-ink/85 uppercase hover:text-blue";

export function AnnouncementBar({ items }: { items: string[] }) {
  return (
    <div className="bg-night px-4 py-2.5 text-center text-[11px] font-semibold tracking-[0.08em] text-white/90 uppercase">
      {items.map((item, i) => (
        <span key={item} className={i > 0 ? "hidden sm:inline" : undefined}>
          {i > 0 && <span className="mx-3 text-white/30">|</span>}
          {item}
        </span>
      ))}
    </div>
  );
}

export function Header({ categories }: { categories: CategorySummary[] }) {
  return (
    <header className="border-line sticky top-0 z-30 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <MobileMenu categories={categories} />
        <Logo />
        <nav aria-label="Main" className="ml-10 hidden lg:block">
          <ul className="flex items-center gap-8">
            <li>
              <Link href="/shop" className={navLink}>
                Shop
              </Link>
            </li>
            <li className="group relative">
              <Link href="/shop" className={`${navLink} inline-flex items-center gap-1`}>
                Categories <ChevronDown className="size-3.5" aria-hidden />
              </Link>
              <div className="invisible absolute top-full left-1/2 z-40 w-72 -translate-x-1/2 pt-4 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <ul className="rounded-card border-line border bg-white p-2 shadow-[0_18px_40px_-18px_rgb(15_27_43/0.35)]">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/category/${c.slug}`}
                        className="rounded-control hover:bg-stage block px-3 py-2.5"
                      >
                        <span className="text-ink block text-sm font-semibold">{c.name}</span>
                        <span className="text-slate block text-xs">{c.blurb}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
            <li>
              <Link href="/bundles" className={navLink}>
                Setups
              </Link>
            </li>
            <li>
              <Link href="/track" className={navLink}>
                Track order
              </Link>
            </li>
            <li>
              <Link href="/contact" className={navLink}>
                Support
              </Link>
            </li>
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <form action="/shop" role="search" className="hidden xl:block">
            <label className="relative block">
              <span className="sr-only">Search products</span>
              <Search
                className="text-slate pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                aria-hidden
              />
              <input
                name="q"
                type="search"
                placeholder="Search products"
                className="border-line bg-stage placeholder:text-slate focus:border-blue h-10 w-56 rounded-full border pr-4 pl-9 text-sm focus:bg-white focus:outline-none"
              />
            </label>
          </form>
          <Link
            href="/shop"
            className="text-ink hover:bg-stage grid size-10 place-items-center rounded-full xl:hidden"
            aria-label="Search products"
          >
            <Search className="size-5" aria-hidden />
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
