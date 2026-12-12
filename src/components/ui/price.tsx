import { cn } from "@/lib/utils";

const group = new Intl.NumberFormat("en-NG");

/**
 * A naira amount in the numbers font. The ₦ sign is set slightly smaller and lighter so the
 * figure reads first.
 */
export function Price({
  amount,
  className,
  strike = false,
}: {
  amount: number;
  className?: string;
  strike?: boolean;
}) {
  return (
    <span
      className={cn(
        "num inline-flex items-baseline whitespace-nowrap",
        strike && "text-muted line-through",
        className,
      )}
    >
      <span className="mr-[0.08em] font-sans text-[0.86em] font-normal opacity-70">₦</span>
      {group.format(amount)}
    </span>
  );
}

/** SKUs, references and other codes. */
export function Code({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("num text-[0.92em]", className)}>{children}</span>;
}
