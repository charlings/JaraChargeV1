/* Admin building blocks: the shared kit in components/ui, plus admin-only badges. */

import { Badge } from "@/components/ui/badge";

export { Badge } from "@/components/ui/badge";
export { Button, ButtonLink, buttonClass, type ButtonVariant } from "@/components/ui/button";
export { Card } from "@/components/ui/card";
export { EmptyState } from "@/components/ui/feedback";
export { controlClass, Field, Input, NairaInput, Select, Textarea } from "@/components/ui/field";
export { Table } from "@/components/ui/table";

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
