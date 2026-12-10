import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Shared admin building blocks. Server-safe: no hooks here. */

const buttonBase =
  "rounded-control inline-flex items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-60";

const buttonVariants = {
  primary: "bg-navy text-white hover:bg-blue",
  secondary: "border-line text-ink border bg-white hover:bg-offwhite",
  ghost: "text-slate hover:bg-offwhite hover:text-ink",
  danger: "bg-red-600 text-white hover:bg-red-700",
  "danger-ghost": "text-red-600 hover:bg-red-50",
};

const buttonSizes = { sm: "h-9 px-3", md: "h-11 px-5", icon: "size-9" };

export type ButtonVariant = keyof typeof buttonVariants;

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: keyof typeof buttonSizes = "md",
  extra?: string,
) {
  return cn(buttonBase, buttonVariants[variant], buttonSizes[size], extra);
}

export function Button({
  variant = "primary",
  size = "md",
  pending = false,
  className,
  children,
  ...props
}: ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: keyof typeof buttonSizes;
  pending?: boolean;
}) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || pending}
      className={buttonClass(variant, size, className)}
    >
      {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: keyof typeof buttonSizes }) {
  return <Link {...props} className={buttonClass(variant, size, className)} />;
}

export const controlClass =
  "border-line text-ink placeholder:text-slate/60 focus:border-blue focus:ring-blue/20 rounded-control block w-full border bg-white px-3.5 text-sm outline-none transition focus:ring-4 aria-invalid:border-red-500 disabled:bg-offwhite disabled:text-slate";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input {...props} className={cn(controlClass, "h-11", className)} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea {...props} className={cn(controlClass, "resize-y py-2.5 leading-relaxed", className)} />;
}

const chevron =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23687789' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

export function Select({ className, style, ...props }: ComponentProps<"select">) {
  return (
    <select
      {...props}
      style={{ backgroundImage: chevron, ...style }}
      className={cn(
        controlClass,
        "h-11 appearance-none bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9",
        className,
      )}
    />
  );
}

/** Whole-naira amount with a ₦ prefix. Value is a plain digit string. */
export function NairaInput({ className, ...props }: Omit<ComponentProps<"input">, "type" | "inputMode">) {
  return (
    <div className="relative">
      <span className="text-slate pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm">
        ₦
      </span>
      <input
        {...props}
        type="text"
        inputMode="numeric"
        className={cn(controlClass, "h-11 pl-8", className)}
      />
    </div>
  );
}

export function Field({
  id,
  label,
  hint,
  error,
  optional,
  className,
  children,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-ink text-sm font-semibold">
        {label} {optional && <span className="text-slate font-normal">(optional)</span>}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="text-slate mt-1.5 text-xs leading-relaxed">{hint}</p>
      )}
    </div>
  );
}

export function Card({
  title,
  description,
  actions,
  className,
  children,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("border-line rounded-card border bg-white", className)}>
      {(title || actions) && (
        <header className="border-line flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4 sm:px-6">
          <div>
            {title && <h2 className="text-ink text-[15px] font-bold">{title}</h2>}
            {description && <p className="text-slate mt-0.5 text-sm">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

const badgeTones = {
  neutral: "bg-offwhite text-slate",
  blue: "bg-blue-50 text-blue",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-700",
};

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: keyof typeof badgeTones;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        badgeTones[tone],
      )}
    >
      {children}
    </span>
  );
}

export const availabilityLabels = {
  in_stock: "In stock",
  limited_stock: "Limited stock",
  on_order: "On order",
  out_of_stock: "Out of stock",
} as const;

export function AvailabilityBadge({ value }: { value: keyof typeof availabilityLabels }) {
  const tone =
    value === "in_stock"
      ? "green"
      : value === "limited_stock"
        ? "amber"
        : value === "on_order"
          ? "blue"
          : "red";
  return <Badge tone={tone}>{availabilityLabels[value]}</Badge>;
}

export const statusLabels = { draft: "Draft", published: "Published", archived: "Archived" } as const;

export function StatusBadge({ value }: { value: keyof typeof statusLabels }) {
  return (
    <Badge tone={value === "published" ? "green" : value === "draft" ? "amber" : "neutral"}>
      {statusLabels[value]}
    </Badge>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="border-line rounded-card border border-dashed bg-white px-6 py-14 text-center">
      <p className="text-ink font-semibold">{title}</p>
      {text && <p className="text-slate mx-auto mt-1 max-w-md text-sm">{text}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/** Table shell with horizontal scroll on small screens. */
export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("border-line rounded-card overflow-x-auto border bg-white", className)}>
      <table className="[&_th]:text-slate [&_thead]:bg-offwhite [&_tbody_tr]:border-line [&_tbody_tr:hover]:bg-offwhite/60 w-full min-w-[720px] text-left text-sm [&_tbody_tr]:border-t [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_th]:text-xs [&_th]:font-semibold [&_th]:tracking-wide [&_th]:uppercase">
        {children}
      </table>
    </div>
  );
}
