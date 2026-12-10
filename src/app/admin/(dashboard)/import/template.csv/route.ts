import { io } from "next/cache";
import type { CsvRow } from "@/features/admin/csv";
import { csvResponse, toCsv } from "@/features/admin/csv-server";
import { listCategories } from "@/features/admin/queries";
import { requireOwner } from "@/lib/auth";

/** The import columns with two example rows that use this store's real categories. */
export async function GET() {
  // Always per request: the file depends on who is signed in.
  await io();
  await requireOwner();
  const categories = await listCategories();
  const first = categories[0]?.slug ?? "workspace-essentials";
  const second = categories[1]?.slug ?? first;
  const examples: CsvRow[] = [
    {
      sku: "JC-EXAMPLE-01",
      name: "Adjustable Laptop Stand",
      category: first,
      price_ngn: "15000",
      compare_at_price_ngn: "18000",
      availability: "on_order",
      stock_qty: "",
      lead_time_days: "3",
      status: "draft",
      featured: "false",
      brand: "",
      short_description: "Raises your screen to eye level. Folds flat for travel.",
      description: "Six height settings. Fits 10–17 inch laptops.\n\nIn the box: stand and pouch.",
      specs: "Material: Aluminium; Fits: 10–17 inch laptops; Weight: 260 g",
      tags: "ergonomic|desk",
      image_urls: "https://example.com/photos/stand-front.jpg|https://example.com/photos/stand-side.jpg",
      supplier: "",
      supplier_cost_ngn: "",
    },
    {
      sku: "JC-EXAMPLE-02",
      name: "20,000mAh Power Bank",
      category: second,
      price_ngn: "45000",
      availability: "in_stock",
      stock_qty: "6",
      lead_time_days: "",
      status: "draft",
      featured: "true",
      brand: "Anker",
      short_description: "Charges a laptop twice. USB-C PD 30W.",
      specs: "Capacity: 20,000mAh; Output: 30W USB-C PD",
      tags: "power|backup",
    },
  ];
  return csvResponse(toCsv(true, examples), "jaracharge-import-template.csv");
}
