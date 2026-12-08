import Link from "next/link";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <Link
      href="/"
      aria-label="JaraCharge home"
      className={cn(
        "font-display inline-flex items-center gap-1.5 text-xl font-extrabold tracking-tight",
        className,
      )}
    >
      <span className="bg-blue grid size-7 place-items-center rounded-md text-white">
        <Zap className="size-4" strokeWidth={2.5} aria-hidden />
      </span>
      <span className={tone === "light" ? "text-white" : "text-navy"}>
        Jara<span className="text-blue">Charge</span>
      </span>
    </Link>
  );
}
