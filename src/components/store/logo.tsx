import Link from "next/link";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Monochrome mark and wordmark. `dark` follows the text colour (so it works in the admin's dark
 * mode); `light` is for photos and obsidian sections.
 */
export function Logo({
  tone = "dark",
  className,
  href = "/",
  label = "JaraCharge home",
  wordmark = true,
}: {
  tone?: "dark" | "light";
  className?: string;
  href?: string;
  label?: string;
  wordmark?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn("inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.03em]", className)}
    >
      <span
        className={cn(
          "grid size-[26px] shrink-0 place-items-center rounded-[7px]",
          tone === "light" ? "bg-white text-[#09090b]" : "bg-fg text-surface",
        )}
      >
        <Zap className="size-[15px]" strokeWidth={2.4} fill="currentColor" aria-hidden />
      </span>
      {wordmark && <span className={tone === "light" ? "text-white" : "text-fg"}>JaraCharge</span>}
    </Link>
  );
}
