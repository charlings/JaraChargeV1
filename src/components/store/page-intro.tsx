import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

type Crumb = { href?: string; label: string };

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="text-muted flex flex-wrap items-center gap-1.5 text-xs">
        {crumbs.map((c, i) => (
          <li key={c.label} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <ChevronRight className="text-fg/30 size-3 shrink-0" aria-hidden />}
            {c.href ? (
              <Link href={c.href} className="hover:text-fg transition-colors">
                {c.label}
              </Link>
            ) : (
              <span className="text-fg truncate" aria-current="page">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Breadcrumb, title and an optional line of text at the top of a store page. */
export function PageIntro({
  crumbs,
  title,
  children,
}: {
  crumbs: Crumb[];
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div>
      <Breadcrumbs crumbs={crumbs} />
      <h1 className="text-fg mt-5 text-[2rem] leading-[1.1] font-semibold tracking-[-0.035em] text-balance sm:text-5xl">
        {title}
      </h1>
      {children && (
        <div className="text-muted mt-3 max-w-2xl text-base leading-relaxed sm:text-[17px]">{children}</div>
      )}
    </div>
  );
}
