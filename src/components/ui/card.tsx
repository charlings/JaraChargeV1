import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A hairline-bordered panel. No shadow. */
export function Card({
  title,
  description,
  actions,
  className,
  bodyClassName,
  children,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("border-hairline bg-surface rounded-card border", className)}>
      {(title || actions) && (
        <header className="border-hairline flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-fg text-sm font-semibold tracking-[-0.01em]">{title}</h2>}
            {description && <p className="text-muted mt-0.5 text-[13px]">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

/** A number with its label, for overview rows. */
export function Metric({
  label,
  value,
  note,
  delta,
}: {
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  /** Change vs the previous period, as a fraction (0.12 = +12%). */
  delta?: number | null;
}) {
  return (
    <div className="border-hairline bg-surface rounded-card min-w-0 border px-4 py-4 sm:px-5">
      <dt className="text-muted text-[13px]">{label}</dt>
      <dd className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="num text-fg text-xl leading-none font-medium tracking-[-0.03em] sm:text-2xl">
          {value}
        </span>
        {delta !== undefined && delta !== null && <Delta value={delta} />}
      </dd>
      {note && <dd className="text-muted mt-2 text-xs">{note}</dd>}
    </div>
  );
}

export function Delta({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const tone = pct > 0 ? "text-accent" : pct < 0 ? "text-red-600 dark:text-red-400" : "text-muted";
  return (
    <span className={cn("num text-xs font-medium", tone)}>
      {pct > 0 ? "+" : pct < 0 ? "−" : "±"}
      {Math.abs(pct)}%
    </span>
  );
}
