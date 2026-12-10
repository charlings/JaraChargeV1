import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

/** Breadcrumb, title and an optional line of text at the top of a store page. */
export function PageIntro({
  crumbs,
  title,
  children,
}: {
  crumbs: { href?: string; label: string }[];
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div>
      <nav aria-label="Breadcrumb">
        <ol className="text-slate flex flex-wrap items-center gap-1.5 text-xs">
          {crumbs.map((c, i) => (
            <li key={c.label} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="size-3" aria-hidden />}
              {c.href ? (
                <Link href={c.href} className="hover:text-ink">
                  {c.label}
                </Link>
              ) : (
                <span className="text-ink font-semibold" aria-current="page">
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <h1 className="text-navy mt-4 text-3xl font-extrabold tracking-[-0.01em] uppercase sm:text-4xl">
        {title}
      </h1>
      {children && <div className="text-slate mt-3 max-w-2xl text-base">{children}</div>}
    </div>
  );
}
