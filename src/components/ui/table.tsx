import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Table shell: hairline frame, quiet header, row hover. Scrolls sideways on small screens.
 * Put `num` on cells with prices, references and counts so the digits line up.
 */
export function Table({
  children,
  className,
  minWidth = 720,
}: {
  children: ReactNode;
  className?: string;
  minWidth?: number;
}) {
  return (
    <div className={cn("border-hairline bg-surface rounded-card relative overflow-x-auto border", className)}>
      <table
        style={{ minWidth }}
        className="[&_th]:text-muted [&_thead]:bg-subtle [&_thead_tr]:border-hairline [&_tbody_tr]:border-hairline [&_tbody_tr:hover]:bg-subtle/70 w-full text-left text-sm [&_tbody_tr]:border-t [&_tbody_tr]:transition-colors [&_td]:px-4 [&_td]:py-3 [&_th]:h-10 [&_th]:px-4 [&_th]:text-xs [&_th]:font-medium [&_thead_tr]:border-b"
      >
        {children}
      </table>
    </div>
  );
}
