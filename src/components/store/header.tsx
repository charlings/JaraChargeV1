import Link from "next/link";
import { Search } from "lucide-react";
import { Logo } from "./logo";
import { CartButton } from "./cart-button";
import { MobileMenu } from "./mobile-menu";

const nav = [
  { href: "/shop", label: "Shop" },
  { href: "/shop#categories", label: "Categories" },
  { href: "/bundles", label: "Bundles" },
  { href: "/track", label: "Track order" },
  { href: "/contact", label: "Contact" },
];

export function AnnouncementBar({ text }: { text: string }) {
  return (
    <div className="bg-navy-950 px-4 py-2 text-center text-xs font-medium text-white/85 sm:text-sm">
      {text}
    </div>
  );
}

export function Header() {
  return (
    <header className="border-line sticky top-0 z-30 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <MobileMenu />
        <Logo />
        <nav aria-label="Main" className="ml-8 hidden lg:block">
          <ul className="text-ink/80 flex items-center gap-7 text-sm font-semibold">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-blue">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <form action="/shop" role="search" className="hidden md:block">
            <label className="relative block">
              <span className="sr-only">Search products</span>
              <Search
                className="text-slate pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                aria-hidden
              />
              <input
                name="q"
                type="search"
                placeholder="Search stands, headsets, hubs…"
                className="rounded-control border-line bg-offwhite placeholder:text-slate focus:border-blue h-10 w-64 border pr-3 pl-9 text-sm focus:bg-white focus:outline-none"
              />
            </label>
          </form>
          <Link
            href="/shop"
            className="rounded-control text-ink hover:bg-offwhite grid size-10 place-items-center md:hidden"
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
