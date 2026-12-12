import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/*
 * Buttons. One accent: only `primary` uses it. Everything else is neutral, so the one action that
 * matters on a screen is always the coloured one.
 */

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap select-none transition-[background-color,border-color,color,box-shadow] duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

const variants = {
  primary: "bg-accent text-accent-fg hover:bg-accent-hover",
  /** Obsidian on light surfaces, white on dark ones. */
  inverse: "bg-fg text-surface hover:opacity-90",
  secondary: "border border-hairline bg-surface text-fg hover:border-hairline-strong hover:bg-subtle",
  ghost: "text-muted hover:bg-sunken hover:text-fg",
  /** For dark photography and obsidian sections. */
  glass: "border border-white/20 text-white hover:border-white/40 hover:bg-white/10",
  danger: "bg-red-600 text-white hover:bg-red-700",
  "danger-ghost": "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10",
  // Older names, kept while pages move over.
  dark: "bg-fg text-surface hover:opacity-90",
  outline: "border border-hairline bg-surface text-fg hover:border-hairline-strong hover:bg-subtle",
  ghostLight: "border border-white/20 text-white hover:border-white/40 hover:bg-white/10",
} as const;

const sizes = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-[15px]",
  icon: "size-9",
  "icon-sm": "size-8",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra?: string) {
  return cn(base, variants[variant], sizes[size], extra);
}

/** Kept for code written against the earlier cva-based button. */
export function buttonVariants({
  variant,
  size,
}: { variant?: ButtonVariant | null; size?: ButtonSize | null } = {}) {
  return buttonClass(variant ?? "primary", size ?? "md");
}

type Props = { variant?: ButtonVariant; size?: ButtonSize; pending?: boolean };

export function Button({
  variant = "primary",
  size = "md",
  pending = false,
  className,
  children,
  type = "button",
  ...props
}: ComponentProps<"button"> & Props) {
  return (
    <button
      type={type}
      {...props}
      disabled={props.disabled || pending}
      aria-busy={pending || undefined}
      className={buttonClass(variant, size, className)}
    >
      {pending && <LoaderCircle className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & Omit<Props, "pending">) {
  return <Link {...props} className={buttonClass(variant, size, className)} />;
}
