import { describe, expect, it } from "vitest";
import { navForRole } from "@/features/admin/nav";
import { safeAdminPath } from "@/lib/safe-path";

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
    expect(navForRole("staff").map((g) => g.label)).not.toContain("Owner");
  });
});
