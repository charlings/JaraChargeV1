import { describe, expect, it } from "vitest";
import { navForRole } from "@/features/admin/nav";
import { safeAdminPath } from "@/lib/safe-path";
import { marginPercent, parseNaira, slugify } from "@/features/admin/slug";
import { bundleSchema, productSchema } from "@/features/admin/schemas";

describe("safeAdminPath", () => {
  it("keeps paths inside the admin", () => {
    expect(safeAdminPath("/admin/orders")).toBe("/admin/orders");
    expect(safeAdminPath("/admin/orders?status=paid")).toBe("/admin/orders?status=paid");
    expect(safeAdminPath("/admin")).toBe("/admin");
  });

  it("falls back for anything else", () => {
    expect(safeAdminPath("https://evil.example")).toBe("/admin");
    expect(safeAdminPath("//evil.example/admin")).toBe("/admin");
    expect(safeAdminPath("/administrator")).toBe("/admin");
    expect(safeAdminPath("/checkout")).toBe("/admin");
    expect(safeAdminPath("/admin/login?next=/admin")).toBe("/admin");
    expect(safeAdminPath(null)).toBe("/admin");
  });
});

describe("navForRole", () => {
  const labels = (role: "owner" | "staff") => navForRole(role).flatMap((g) => g.items.map((i) => i.label));

  it("shows owner pages to the owner", () => {
    expect(labels("owner")).toEqual(expect.arrayContaining(["Suppliers", "Reports", "Settings", "Orders"]));
  });

  it("hides owner pages and the empty group from staff", () => {
    expect(labels("staff")).not.toEqual(expect.arrayContaining(["Suppliers"]));
    expect(labels("staff")).not.toContain("Reports");
    expect(labels("staff")).not.toContain("Settings");
    expect(labels("staff")).not.toContain("Categories");
    expect(labels("staff")).toEqual(expect.arrayContaining(["Products", "Inventory", "Combos"]));
    expect(navForRole("staff").map((g) => g.label)).not.toContain("Owner");
  });
});

describe("catalogue helpers", () => {
  it("makes clean slugs", () => {
    expect(slugify("Anker 20,000mAh Power Bank")).toBe("anker-20000mah-power-bank");
    expect(slugify("  Audio & Video  ")).toBe("audio-and-video");
    expect(slugify("Café Desk Lamp!!")).toBe("cafe-desk-lamp");
  });

  it("reads naira amounts typed in different ways", () => {
    expect(parseNaira("45,000")).toBe(45000);
    expect(parseNaira("₦ 45 000")).toBe(45000);
    expect(parseNaira("")).toBeNull();
    expect(parseNaira("45k")).toBeNaN();
  });

  it("works out margin on the selling price", () => {
    expect(marginPercent(45000, 36000)).toBe(20);
    expect(marginPercent(0, 100)).toBeNull();
  });
});

describe("product form rules", () => {
  const base = {
    name: "Laptop Stand",
    slug: "laptop-stand",
    sku: "jc-ws-stand-01",
    category_id: "11111111-1111-4111-8111-111111111111",
    brand: "",
    short_description: "",
    description: "",
    specs: [
      { key: "Material", value: "Aluminium" },
      { key: "", value: "" },
    ],
    tags: "Desk, desk, ergonomic",
    price_ngn: "15,000",
    compare_at_price_ngn: "",
    availability: "on_order",
    stock_qty: "",
    lead_time_days: "3",
    is_featured: false,
    status: "draft",
    seo_title: "",
    seo_description: "",
  };

  it("cleans values for the database", () => {
    const r = productSchema.parse(base);
    expect(r.sku).toBe("JC-WS-STAND-01");
    expect(r.price_ngn).toBe(15000);
    expect(r.tags).toEqual(["desk", "ergonomic"]);
    expect(r.specs).toEqual([{ key: "Material", value: "Aluminium" }]);
    expect(r.brand).toBeNull();
    expect(r.stock_qty).toBeNull();
  });

  it("needs a lead time for on-order items and a higher compare-at price", () => {
    const r = productSchema.safeParse({ ...base, lead_time_days: "", compare_at_price_ngn: "10000" });
    expect(r.success).toBe(false);
    const paths = r.error?.issues.map((i) => i.path.join("."));
    expect(paths).toEqual(expect.arrayContaining(["lead_time_days", "compare_at_price_ngn"]));
  });

  it("combos need two different products", () => {
    const id = "11111111-1111-4111-8111-111111111111";
    const combo = {
      name: "Kit",
      slug: "kit",
      description: "",
      image_path: "",
      price_ngn: "1000",
      status: "draft",
    };
    expect(bundleSchema.safeParse({ ...combo, items: [{ product_id: id, quantity: 1 }] }).success).toBe(
      false,
    );
    expect(
      bundleSchema.safeParse({
        ...combo,
        items: [
          { product_id: id, quantity: 1 },
          { product_id: id, quantity: 2 },
        ],
      }).success,
    ).toBe(false);
  });
});
