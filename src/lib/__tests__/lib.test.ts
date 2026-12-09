import { describe, expect, it } from "vitest";
import { formatNaira, formatNairaPlain } from "../money";
import { formatPhoneLocal, normalizeNigerianPhone } from "../phone";
import { buildOrderMessage, buildPaymentDetailsMessage, waLink } from "../whatsapp";

describe("money", () => {
  it("formats naira without decimals", () => {
    expect(formatNaira(18000)).toBe("₦18,000");
    expect(formatNairaPlain(1234567)).toBe("N1,234,567");
  });
});

describe("phone", () => {
  it.each([
    ["0801 234 5678", "2348012345678"],
    ["+234 801 234 5678", "2348012345678"],
    ["2348012345678", "2348012345678"],
    ["801-234-5678", "2348012345678"],
    ["07066380184", "2347066380184"],
    ["09012345678", "2349012345678"],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeNigerianPhone(input)).toBe(expected);
  });

  it.each(["", "12345", "0601 234 5678", "23480123456789", "abc"])("rejects %s", (input) => {
    expect(normalizeNigerianPhone(input)).toBeNull();
  });

  it("formats for display", () => {
    expect(formatPhoneLocal("2348012345678")).toBe("0801 234 5678");
  });
});

describe("whatsapp", () => {
  const order = {
    reference: "JC-2026-0001",
    customerName: "Ada Obi",
    customerPhone: "2348012345678",
    address: "12 Allen Ave",
    city: "Ikeja",
    state: "Lagos",
    items: [
      { name: "Adjustable Laptop Stand", quantity: 1, lineTotal: 18000 },
      { name: "Wireless Keyboard & Mouse", quantity: 2, lineTotal: 30000 },
    ],
    subtotal: 48000,
    trackUrl: "https://jaracharge.ng/track?ref=JC-2026-0001",
  };

  it("builds the order message", () => {
    const msg = buildOrderMessage(order);
    expect(msg).toContain("Order: JC-2026-0001");
    expect(msg).toContain("Phone: 0801 234 5678");
    expect(msg).toContain("2. Wireless Keyboard & Mouse x2 - N30,000");
    expect(msg).toContain("Subtotal: N48,000");
    expect(msg).not.toContain("₦");
  });

  it("lists what a combo contains", () => {
    const msg = buildOrderMessage({
      ...order,
      items: [
        {
          name: "Starter Desk",
          quantity: 1,
          lineTotal: 49500,
          components: [
            { name: "Laptop Stand", quantity: 1 },
            { name: "Compact Keyboard", quantity: 1 },
          ],
        },
      ],
    });
    expect(msg).toContain("1. Starter Desk x1 - N49,500\n   - Laptop Stand x1\n   - Compact Keyboard x1");
  });

  it("trims long item names", () => {
    const msg = buildOrderMessage({
      ...order,
      items: [{ name: "A".repeat(100), quantity: 1, lineTotal: 1000 }],
    });
    expect(msg).toContain(`${"A".repeat(59)}…`);
  });

  it("encodes the link so & and newlines survive", () => {
    const url = waLink("2348000000000", buildOrderMessage(order));
    expect(url.startsWith("https://wa.me/2348000000000?text=")).toBe(true);
    expect(url).not.toContain("\n");
    expect(decodeURIComponent(url.split("?text=")[1])).toBe(buildOrderMessage(order));
  });

  it("builds the payment details message with the right total", () => {
    const msg = buildPaymentDetailsMessage({
      reference: "JC-2026-0001",
      customerName: "Ada Obi",
      subtotal: 33000,
      deliveryFee: 3500,
      deliveryLabel: "Ikeja",
      bankName: "Test Bank",
      accountName: "JaraCharge Ventures",
      accountNumber: "0123456789",
    });
    expect(msg).toContain("Hi Ada,");
    expect(msg).toContain("Total to pay: N36,500");
    expect(msg).toContain("Delivery (Ikeja): N3,500");
  });
});
