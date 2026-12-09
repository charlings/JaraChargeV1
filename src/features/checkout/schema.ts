import { z } from "zod";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { normalizeNigerianPhone } from "@/lib/phone";

/** Checkout details. Shared by the form (browser) and placeOrder (server). */
export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(80, "Keep your name under 80 characters."),
  phone: z
    .string()
    .trim()
    .min(1, "Enter your WhatsApp number.")
    .refine((v) => normalizeNigerianPhone(v) !== null, "Enter a Nigerian mobile number, e.g. 0803 123 4567."),
  email: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email, or leave it empty."),
  address: z
    .string()
    .trim()
    .min(5, "Enter your street address.")
    .max(300, "Keep the address under 300 characters."),
  city: z.string().trim().min(2, "Enter your city or town.").max(80),
  state: z.enum(NIGERIAN_STATES, { error: "Choose your state." }),
  notes: z.string().trim().max(500, "Keep notes under 500 characters."),
  consent: z.boolean().refine((v) => v, "Please agree to the delivery and returns policy."),
});

export type CheckoutValues = z.input<typeof checkoutSchema>;

export const orderItemsSchema = z
  .array(
    z.object({
      type: z.enum(["product", "bundle"]),
      id: z.uuid(),
      quantity: z.number().int().min(1).max(10),
    }),
  )
  .min(1)
  .max(30);

export type OrderItemInput = z.infer<typeof orderItemsSchema>[number];
