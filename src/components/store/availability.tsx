import type { Availability } from "@/features/catalog/types";
import { cn } from "@/lib/utils";

/**
 * JaraCharge's availability "charge meter": four bars, filled by how ready an item is to ship.
 * Honest by design — supplier-backed items show an empty meter and a lead time, never "In stock".
 */
const levels: Record<Availability, { bars: number; tone: string; label: (lead: number | null) => string }> = {
  in_stock: { bars: 4, tone: "bg-ok", label: () => "In stock" },
  limited_stock: { bars: 2, tone: "bg-warn", label: () => "Only a few left" },
  on_order: {
    bars: 0,
    tone: "bg-blue",
    label: (d) => (d ? `Ships in ${d} day${d === 1 ? "" : "s"}` : "Available on order"),
  },
  out_of_stock: { bars: 0, tone: "bg-slate", label: () => "Out of stock" },
};

export function AvailabilityMeter({
  availability,
  leadTimeDays,
  className,
}: {
  availability: Availability;
  leadTimeDays: number | null;
  className?: string;
}) {
  const level = levels[availability];
  return (
    <span className={cn("text-slate inline-flex items-center gap-2 text-xs font-medium", className)}>
      <span className="flex h-2.5 items-end gap-[2px]" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn(
              "w-[3px] rounded-[1px]",
              i < level.bars ? level.tone : "bg-line",
              ["h-1", "h-1.5", "h-2", "h-2.5"][i],
            )}
          />
        ))}
      </span>
      {level.label(leadTimeDays)}
    </span>
  );
}
