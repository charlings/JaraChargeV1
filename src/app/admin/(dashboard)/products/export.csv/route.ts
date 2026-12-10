import { io } from "next/cache";
import { csvResponse, loadExportRows, toCsv } from "@/features/admin/csv-server";
import { requireAdmin } from "@/lib/auth";

/** All products as CSV, in the import format. Staff get no supplier columns. */
export async function GET() {
  // Always per request: the file depends on who is signed in.
  await io();
  const admin = await requireAdmin();
  const owner = admin.role === "owner";
  const rows = await loadExportRows(owner);
  const date = new Date().toISOString().slice(0, 10);
  return csvResponse(
    toCsv(
      owner,
      rows.map((r) => r.row),
    ),
    `jaracharge-products-${date}.csv`,
  );
}
