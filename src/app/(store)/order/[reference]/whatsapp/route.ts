import { NextResponse, type NextRequest } from "next/server";
import { getCustomerOrder, markWhatsAppOpened } from "@/features/checkout/order";

/**
 * "Open WhatsApp" goes through here: we note that the customer opened WhatsApp, then send them
 * to wa.me with the order typed out. A plain link, so it works without JavaScript and is never
 * blocked as a pop-up.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/order/[reference]/whatsapp">) {
  const { reference } = await ctx.params;
  const key = request.nextUrl.searchParams.get("k");
  const order = await getCustomerOrder(reference, key);

  if (!order?.whatsappUrl) {
    return NextResponse.redirect(new URL(`/order/${reference}?k=${key ?? ""}`, request.url), 303);
  }

  await markWhatsAppOpened(order.reference).catch(() => {
    // Not worth failing the hand-off over.
  });
  return NextResponse.redirect(order.whatsappUrl, 303);
}
