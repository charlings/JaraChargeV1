import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight uppercase sm:text-[28px]">
          {title}
        </h1>
        {description && <p className="text-slate mt-1.5 max-w-2xl text-sm">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

/** Placeholder body for sections that arrive in a later milestone. */
export function ComingSoon({ milestone, items }: { milestone: string; items: string[] }) {
  return (
    <div className="border-line rounded-card mt-8 border border-dashed bg-white p-6 sm:p-8">
      <p className="text-blue text-xs font-semibold tracking-[0.12em] uppercase">Arrives in {milestone}</p>
      <ul className="text-ink/80 mt-4 space-y-2 text-sm">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span className="bg-line mt-2 size-1.5 shrink-0 rounded-full" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
