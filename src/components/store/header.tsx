import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import type { CategorySummary } from "@/features/catalog/types";
import { CategoryIcon } from "./category-icon";
import { CartButton } from "./cart-button";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

const navLink = "text-[13px] text-fg/75 transition-colors hover:text-fg";

export function AnnouncementBar({ items }: { items: string[] }) {
  return (
    <div className="bg-subtle border-hairline text-muted border-b px-4 py-2 text-center text-xs">
      {items.map((item, i) => (
        <span key={item} className={i > 0 ? "hidden sm:inline" : undefined}>
          {i > 0 && (
            <span className="text-fg/20 mx-3" aria-hidden>
              /
            </span>
          )}
          {item}
        </span>
      ))}
    </div>
  );
}

export function Header({ categories }: { categories: CategorySummary[] }) {
  return (
    <header className="border-hairline sticky top-0 z-30 border-b bg-white/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <MobileMenu categories={categories} />
        <Logo />
        <nav aria-label="Main" className="ml-10 hidden lg:block">
          <ul className="flex items-center gap-7">
            <li>
              <Link href="/shop" className={navLink}>
                Shop
              </Link>
            </li>
            <li className="group">
              <Link href="/shop" className={`${navLink} inline-flex items-center gap-1`}>
                Categories
                <ChevronDown
                  className="size-3 transition-transform duration-200 group-focus-within:rotate-180 group-hover:rotate-180"
                  aria-hidden
                />
              </Link>
              <CategoryPanel categories={categories} />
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
                className="text-muted pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                aria-hidden
              />
              <input
                name="q"
                type="search"
                placeholder="Search products"
                className="bg-sunken placeholder:text-muted focus:border-hairline-strong h-9 w-60 rounded-lg border border-transparent pr-3 pl-9 text-[13px] transition-colors focus:bg-white focus:outline-none"
              />
            </label>
          </form>
          <Link
            href="/shop"
            className="text-fg hover:bg-sunken grid size-10 place-items-center rounded-full xl:hidden"
            aria-label="Search products"
          >
            <Search className="size-[18px]" aria-hidden />
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}

/** Full-width panel under the header: every category with its picture. */
function CategoryPanel({ categories }: { categories: CategorySummary[] }) {
  return (
    <div className="invisible absolute inset-x-0 top-full z-40 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
      <div className="border-hairline border-b bg-white shadow-[0_24px_48px_-28px_rgb(9_9_11/0.25)]">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_220px] gap-10 px-6 py-8">
          <ul className="grid grid-cols-3 gap-x-6 gap-y-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  className="hover:bg-subtle flex items-center gap-4 rounded-xl p-2 transition-colors"
                >
                  <span className="bg-subtle relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg">
                    {c.imageUrl ? (
                      <Image
                        src={c.imageUrl}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-contain p-1.5 mix-blend-multiply"
                      />
                    ) : (
                      <CategoryIcon slug={c.slug} className="text-fg/60 size-6" strokeWidth={1.4} />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="text-fg block text-sm font-medium">{c.name}</span>
                    <span className="text-muted line-clamp-1 block text-xs">{c.blurb}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-hairline flex flex-col justify-between border-l pl-8">
            <div>
              <p className="text-fg text-sm font-medium">Not sure where to start?</p>
              <p className="text-muted mt-1 text-xs leading-relaxed">
                Setups put the pieces together for you, at a lower price than buying them one by one.
              </p>
            </div>
            <Link
              href="/bundles"
              className="text-fg mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium hover:underline"
            >
              See setups <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
