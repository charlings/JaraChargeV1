"use server";

import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type SearchHit = { kind: "order" | "product"; href: string; title: string; detail: string };

/** Quick search for the ⌘K menu: orders by reference, name or phone; products by name or SKU. */
export async function adminSearch(query: string): Promise<SearchHit[]> {
  await requireAdmin();
  // Characters PostgREST treats as syntax in an or() filter.
  const q = query
    .replace(/[,()*%\\]/g, " ")
    .trim()
    .slice(0, 60);
  if (q.length < 2) return [];
  const digits = q.replace(/\D/g, "");
  const phone = digits.startsWith("0") ? `234${digits.slice(1)}` : digits;

  const db = await createClient();
  const [orders, products] = await Promise.all([
    db
      .from("orders")
      .select("id, reference, customer_name, status")
      .or(
        [
          `reference.ilike.*${q}*`,
          `customer_name.ilike.*${q}*`,
          phone.length >= 4 ? `customer_phone.ilike.*${phone}*` : null,
        ]
          .filter(Boolean)
          .join(","),
      )
      .order("created_at", { ascending: false })
      .limit(5),
    db
      .from("products")
      .select("id, name, sku, status")
      .or(`name.ilike.*${q}*,sku.ilike.*${q}*`)
      .order("updated_at", { ascending: false })
      .limit(5),
  ]);

  return [
    ...(orders.data ?? []).map((o) => ({
      kind: "order" as const,
      href: `/admin/orders/${o.id}`,
      title: o.reference,
      detail: o.customer_name,
    })),
    ...(products.data ?? []).map((p) => ({
      kind: "product" as const,
      href: `/admin/products/${p.id}`,
      title: p.name,
      detail: p.status === "published" ? p.sku : `${p.sku} · ${p.status}`,
    })),
  ];
}
