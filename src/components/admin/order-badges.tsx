import { adminStatusLabels, type OrderStatus } from "@/features/orders/status";
import type { BadgeTone } from "@/components/ui/badge";
import { Badge } from "./ui";

export const statusTones: Record<OrderStatus, BadgeTone> = {
  pending_confirmation: "amber",
  awaiting_payment: "blue",
  paid: "green",
  processing: "violet",
  ready_for_dispatch: "violet",
  shipped: "blue",
  delivered: "green",
  cancelled: "neutral",
};
const tones = statusTones;

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={tones[status]}>{adminStatusLabels[status]}</Badge>;
}

const flagText = {
  whatsapp_not_opened: "WhatsApp not opened",
  pending_long: "Waiting over 2 hours",
  unpaid_long: "Unpaid over 24 hours",
} as const;

export function OrderFlag({ flag }: { flag: keyof typeof flagText }) {
  return <Badge tone={flag === "whatsapp_not_opened" ? "amber" : "red"}>{flagText[flag]}</Badge>;
}

const dateTime = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Africa/Lagos",
});

export function formatWhen(iso: string) {
  return dateTime.format(new Date(iso));
}
