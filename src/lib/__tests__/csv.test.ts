import { describe, expect, it } from "vitest";
import { isPrivateAddress } from "@/features/admin/private-address";
import {
  cleanCell,
  formatSpecs,
  parseBool,
  parseSpecs,
  parseTags,
  productToRow,
  readHeader,
  validateRows,
  type CsvColumn,
  type ImportContext,
} from "@/features/admin/csv";

const CAT = "11111111-1111-4111-8111-111111111111";
const SUP = "22222222-2222-4222-8222-222222222222";

const existingProduct = {
  sku: "JC-WS-STAND-01",
  name: "Laptop Stand",
  categorySlug: "workspace-essentials",
  price_ngn: 15000,
  compare_at_price_ngn: null,
  availability: "in_stock",
  stock_qty: 4,
  lead_time_days: null,
  status: "published",
  is_featured: true,
  brand: null,
  short_description: "Raises your screen to eye level.",
  description: "Aluminium.\n\nFolds flat.",
  specs: [{ key: "Material", value: "Aluminium" }],
  tags: ["desk", "ergonomic"],
  imageUrls: ["https://cdn.example/stand.webp"],
  supplier: { name: "Ikeja Gadget Hub", cost_ngn: 11000 },
};

const ctx: ImportContext = {
  categories: [
    { id: CAT, slug: "workspace-essentials" },
    { id: "33333333-3333-4333-8333-333333333333", slug: "power-charging" },
  ],
  suppliers: [{ id: SUP, name: "Ikeja Gadget Hub" }],
  existing: {
    "JC-WS-STAND-01": { id: "p1", slug: "laptop-stand", row: productToRow(existingProduct, true) },
  },
};
const ALL = readHeader(Object.keys(productToRow(existingProduct, true))).present;

describe("cell parsers", () => {
  it("reads specs as Key: value pairs", () => {
    expect(parseSpecs("Capacity: 20,000mAh; Output: 30W USB-C ; Ratio: 16:9")).toEqual({
      specs: [
        { key: "Capacity", value: "20,000mAh" },
        { key: "Output", value: "30W USB-C" },
        { key: "Ratio", value: "16:9" },
      ],
      bad: [],
    });
    expect(parseSpecs("Capacity 20000").bad).toEqual(["Capacity 20000"]);
    expect(
      formatSpecs([
        { key: "A", value: "1" },
        { key: "B", value: "2" },
      ]),
    ).toBe("A: 1; B: 2");
  });

  it("reads tags separated by |", () => {
    expect(parseTags("Power| backup |power||")).toEqual(["power", "backup"]);
  });

  it("reads booleans", () => {
    expect(parseBool("TRUE")).toBe(true);
    expect(parseBool("yes")).toBe(true);
    expect(parseBool("0")).toBe(false);
    expect(parseBool("")).toBeNull();
    expect(parseBool("maybe")).toBeUndefined();
  });

  it("removes the apostrophe added to stop spreadsheet formulas", () => {
    expect(cleanCell("'=SUM(A1)")).toBe("=SUM(A1)");
    expect(cleanCell("'- first point")).toBe("- first point");
    expect(cleanCell("'quoted'")).toBe("'quoted'");
  });

  it("recognises known columns", () => {
    expect(readHeader(["SKU", " price_ngn ", "colour"])).toEqual({
      present: ["sku", "price_ngn"],
      unknown: ["colour"],
    });
  });
});

describe("validateRows", () => {
  it("creates a new product with numbers typed in different ways", () => {
    const [r] = validateRows(
      [
        {
          sku: "jc-pw-anker-20",
          name: "Anker Power Bank",
          category: "Power-Charging",
          price_ngn: "45,000",
          availability: "On order",
          lead_time_days: "5",
          featured: "yes",
          tags: "power|backup",
          specs: "Capacity: 20,000mAh",
          image_urls: "https://example.com/a.jpg|https://example.com/b.jpg",
        },
      ],
      ctx,
      [
        "sku",
        "name",
        "category",
        "price_ngn",
        "availability",
        "lead_time_days",
        "featured",
        "tags",
        "specs",
        "image_urls",
      ],
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.action).toBe("create");
    expect(r.sku).toBe("JC-PW-ANKER-20");
    expect(r.slug).toBe("anker-power-bank");
    expect(r.values).toMatchObject({
      price_ngn: 45000,
      availability: "on_order",
      lead_time_days: 5,
      is_featured: true,
      status: "draft",
      tags: ["power", "backup"],
      specs: [{ key: "Capacity", value: "20,000mAh" }],
      stock_qty: null,
    });
    expect(r.newImageUrls).toHaveLength(2);
  });

  it("an unchanged export row is unchanged", () => {
    const [r] = validateRows([productToRow(existingProduct, true)], ctx, ALL);
    expect(r).toMatchObject({ ok: true, action: "unchanged", changes: [] });
  });

  it("only the columns in the file change an existing product", () => {
    const [r] = validateRows([{ sku: "jc-ws-stand-01", price_ngn: "16,500" }], ctx, ["sku", "price_ngn"]);
    expect(r).toMatchObject({ ok: true, action: "update", changes: ["price_ngn"] });
    if (r.ok) {
      expect(r.values.price_ngn).toBe(16500);
      expect(r.values.status).toBe("published");
      expect(r.values.description).toBe("Aluminium.\n\nFolds flat.");
    }
  });

  it("treats an empty status on an existing product as 'keep it'", () => {
    const [r] = validateRows([{ ...productToRow(existingProduct, true), status: "" }], ctx, ALL);
    expect(r).toMatchObject({ ok: true, action: "unchanged" });
  });

  it("keeps existing photo paths but wants full links for new photos", () => {
    const local = {
      ...ctx,
      existing: {
        "JC-WS-STAND-01": {
          ...ctx.existing["JC-WS-STAND-01"],
          row: { ...ctx.existing["JC-WS-STAND-01"].row, image_urls: "/sample/stand.webp" },
        },
      },
    };
    const [same] = validateRows([{ sku: "JC-WS-STAND-01", image_urls: "/sample/stand.webp" }], local, [
      "sku",
      "image_urls",
    ]);
    expect(same).toMatchObject({ ok: true, action: "unchanged" });
    const [bad] = validateRows(
      [{ sku: "JC-WS-STAND-01", image_urls: "/sample/stand.webp|photos/new.jpg" }],
      local,
      ["sku", "image_urls"],
    );
    expect(!bad.ok && bad.errors[0]).toMatchObject({ column: "image_urls" });
  });

  it("notices new photo links and supplier cost changes", () => {
    const row = productToRow(existingProduct, true);
    const [r] = validateRows(
      [{ ...row, image_urls: `${row.image_urls}|https://example.com/new.jpg`, supplier_cost_ngn: "11500" }],
      ctx,
      ALL,
    );
    expect(r).toMatchObject({ ok: true, action: "update", newImageUrls: ["https://example.com/new.jpg"] });
    if (r.ok) expect(r.changes).toEqual(expect.arrayContaining(["image_urls", "supplier"]));
  });

  it("a column in the file with an empty cell clears the value", () => {
    const [r] = validateRows([{ sku: "JC-WS-STAND-01", brand: "", short_description: "" }], ctx, [
      "sku",
      "brand",
      "short_description",
    ]);
    expect(r).toMatchObject({ ok: true, action: "update", changes: ["short_description"] });
    const [bad] = validateRows([{ sku: "JC-WS-STAND-01", price_ngn: "" }], ctx, ["sku", "price_ngn"]);
    expect(bad.ok).toBe(false);
  });

  it("explains bad rows by column", () => {
    const present: CsvColumn[] = [
      "sku",
      "name",
      "category",
      "price_ngn",
      "availability",
      "featured",
      "supplier",
      "supplier_cost_ngn",
    ];
    const results = validateRows(
      [
        { sku: "NEW-1", name: "Thing", category: "power", price_ngn: "12000", availability: "in_stock" },
        {
          sku: "NEW-2",
          name: "Thing 2",
          category: "power-charging",
          price_ngn: "12k",
          availability: "soon",
          featured: "maybe",
        },
        { sku: "NEW-1", name: "Dup", category: "power-charging", price_ngn: "1", availability: "in_stock" },
        {
          sku: "JC-WS-STAND-01",
          name: "Laptop Stand",
          category: "workspace-essentials",
          price_ngn: "15000",
          availability: "in_stock",
          supplier: "Unknown Ltd",
          supplier_cost_ngn: "100",
        },
        { sku: "", name: "No SKU" },
      ],
      ctx,
      present,
    );
    const errors = results.flatMap((r) => (r.ok ? [] : r.errors.map((e) => `${r.rowNumber} ${e.column}`)));
    expect(errors).toEqual([
      "2 category",
      "3 featured",
      "3 price_ngn",
      "3 availability",
      "4 sku",
      "5 supplier",
      "6 sku",
    ]);
    const row2 = results[0];
    expect(!row2.ok && row2.errors[0].message).toBe(
      "'power' does not exist. Use one of: workspace-essentials, power-charging.",
    );
  });
});

describe("photo links", () => {
  it("never fetches private or local addresses", () => {
    for (const ip of [
      "127.0.0.1",
      "10.1.2.3",
      "192.168.0.10",
      "172.20.1.1",
      "169.254.169.254",
      "100.64.0.1",
      "0.0.0.0",
      "::1",
      "fd00::1",
      "fe80::1",
      "::ffff:127.0.0.1",
    ]) {
      expect(isPrivateAddress(ip), ip).toBe(true);
    }
    for (const ip of ["102.89.1.1", "8.8.8.8", "172.32.0.1", "2a00:1450:4001::1"]) {
      expect(isPrivateAddress(ip), ip).toBe(false);
    }
  });
});
