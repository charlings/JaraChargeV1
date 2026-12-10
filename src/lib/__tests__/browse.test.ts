import { describe, expect, it } from "vitest";
import { browse, PAGE_SIZE, parseShopParams, searchScore, shopQuery } from "@/features/catalog/browse";
import type { BrowseProduct } from "@/features/catalog/types";

let n = 0;
function product(p: Partial<BrowseProduct> & Pick<BrowseProduct, "name">): BrowseProduct {
  n += 1;
  return {
    id: `p${n}`,
    sku: `JC-${n}`,
    slug: `p-${n}`,
    shortDescription: null,
    categorySlug: "workspace-essentials",
    categoryName: "Workspace Essentials",
    price: 10000,
    compareAtPrice: null,
    availability: "in_stock",
    stockQty: null,
    leadTimeDays: null,
    imageUrl: null,
    imageAlt: p.name,
    brand: null,
    tags: [],
    isFeatured: false,
    createdAt: `2026-12-${String(n).padStart(2, "0")}T00:00:00Z`,
    updatedAt: "2026-12-01T00:00:00Z",
    ...p,
  };
}

const stand = product({
  name: "Adjustable Aluminium Laptop Stand",
  brand: "Nulaxy",
  price: 15000,
  isFeatured: true,
});
const hub = product({
  name: "7-in-1 USB-C Hub",
  brand: "Anker",
  price: 22000,
  categorySlug: "connectivity",
  categoryName: "Connectivity",
  tags: ["dock", "hdmi"],
  availability: "on_order",
});
const ups = product({
  name: "Mini UPS for Router",
  brand: "Anker",
  price: 38000,
  categorySlug: "power-charging",
  categoryName: "Power & Charging",
  availability: "out_of_stock",
  isFeatured: true,
});
const mouse = product({ name: "Ergonomic Wireless Mouse", price: 9000, availability: "limited_stock" });
const catalog = [stand, hub, ups, mouse];

describe("shop URL params", () => {
  it("reads filters and drops anything unknown", () => {
    const f = parseShopParams({
      q: "  hub ",
      brand: ["Anker", "Anker", "Nulaxy"],
      stock: "ready,bogus",
      min: "30,000",
      max: "5000",
      sort: "price-desc",
      page: "3",
    });
    expect(f).toEqual({
      q: "hub",
      category: null,
      brands: ["Anker", "Nulaxy"],
      stock: ["ready"],
      min: 5000,
      max: 30000,
      sort: "price-desc",
      page: 3,
    });
    expect(parseShopParams({ sort: "cheapest", page: "-2", min: "abc" })).toMatchObject({
      sort: "featured",
      page: 1,
      min: null,
    });
  });

  it("writes short, shareable links", () => {
    expect(shopQuery({ sort: "featured", page: 1 })).toBe("");
    expect(
      shopQuery({ q: "usb c", brands: ["Anker"], stock: ["ready"], min: 0, sort: "newest", page: 2 }),
    ).toBe("?q=usb+c&brand=Anker&stock=ready&min=0&sort=newest&page=2");
    const f = parseShopParams(
      Object.fromEntries(new URLSearchParams("q=hub&brand=Anker&brand=Nulaxy&page=2")),
    );
    expect(f.q).toBe("hub");
  });
});

describe("search", () => {
  it("matches word starts across name, brand, SKU and tags", () => {
    expect(searchScore(stand, "laptop stand")).toBeGreaterThan(0);
    expect(searchScore(stand, "lap")).toBeGreaterThan(0);
    expect(searchScore(stand, "stands")).toBeGreaterThan(0);
    expect(searchScore(hub, "anker")).toBeGreaterThan(0);
    expect(searchScore(hub, "usbc")).toBeGreaterThan(0);
    expect(searchScore(hub, "7in1")).toBeGreaterThan(0);
    expect(searchScore(hub, "usb c")).toBeGreaterThan(0);
    expect(searchScore(hub, "hdmi dock")).toBeGreaterThan(0);
    expect(searchScore(hub, JSON.stringify(hub.sku).replace(/"/g, ""))).toBeGreaterThan(0);
    expect(searchScore(stand, "stand hub")).toBe(0);
    expect(searchScore(stand, "")).toBe(1);
    // A single letter only matches a whole word.
    const lamp = product({ name: "LED Desk Lamp with USB Port", shortDescription: "Charges your phone" });
    expect(searchScore(lamp, "usb c")).toBe(0);
  });

  it("puts name matches first", () => {
    const desc = product({ name: "Desk Mat", shortDescription: "Goes well under a mouse" });
    const r = browse([desc, mouse], parseShopParams({ q: "mouse" }));
    expect(r.items.map((p) => p.name)).toEqual(["Ergonomic Wireless Mouse", "Desk Mat"]);
  });
});

describe("browse", () => {
  it("sorts featured first and out of stock last", () => {
    const r = browse(catalog, parseShopParams({}));
    expect(r.items.map((p) => p.name)).toEqual([
      "Adjustable Aluminium Laptop Stand",
      "Ergonomic Wireless Mouse",
      "7-in-1 USB-C Hub",
      "Mini UPS for Router",
    ]);
  });

  it("sorts by price and newest", () => {
    expect(browse(catalog, parseShopParams({ sort: "price-asc" })).items.map((p) => p.price)).toEqual([
      9000, 15000, 22000, 38000,
    ]);
    expect(browse(catalog, parseShopParams({ sort: "price-desc" })).items[0].price).toBe(38000);
    expect(browse(catalog, parseShopParams({ sort: "newest" })).items[0].name).toBe(
      "Ergonomic Wireless Mouse",
    );
  });

  it("filters by category, brand, stock and price", () => {
    const names = (q: Record<string, string | string[]>) =>
      browse(catalog, parseShopParams(q)).items.map((p) => p.name);
    expect(names({ category: "connectivity" })).toEqual(["7-in-1 USB-C Hub"]);
    expect(names({ brand: "Anker" }).sort()).toEqual(["7-in-1 USB-C Hub", "Mini UPS for Router"]);
    expect(names({ stock: "ready" }).sort()).toEqual([
      "Adjustable Aluminium Laptop Stand",
      "Ergonomic Wireless Mouse",
    ]);
    expect(names({ stock: ["ready", "order"] })).toHaveLength(3);
    expect(names({ min: "10000", max: "25000" }).sort()).toEqual([
      "7-in-1 USB-C Hub",
      "Adjustable Aluminium Laptop Stand",
    ]);
  });

  it("counts each facet without its own selection", () => {
    const r = browse(catalog, parseShopParams({ brand: "Anker", stock: "ready" }));
    expect(r.total).toBe(0);
    // Brands are counted with the stock filter applied, but not the brand filter.
    expect(r.facets.brands).toEqual([{ value: "Nulaxy", label: "Nulaxy", count: 1 }]);
    // Stock is counted with the brand filter applied, but not the stock filter.
    expect(r.facets.stock.map((s) => s.count)).toEqual([0, 1]);
    expect(r.priceRange).toEqual({ min: 9000, max: 38000 });
  });

  it("pages 24 at a time and never past the last page", () => {
    const many = Array.from({ length: PAGE_SIZE + 5 }, (_, i) => product({ name: `Cable ${i}` }));
    const p2 = browse(many, parseShopParams({ page: "2" }));
    expect(p2.items).toHaveLength(5);
    expect(p2.pageCount).toBe(2);
    expect(browse(many, parseShopParams({ page: "9" })).page).toBe(2);
  });
});
