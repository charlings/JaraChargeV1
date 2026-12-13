import Papa from "papaparse";
import { io } from "next/cache";
import { csvResponse } from "@/features/admin/csv-server";
import { listSubscribers } from "@/features/admin/newsletter";
import { requireOwner } from "@/lib/auth";

/** The newsletter list as CSV, ready for Mailchimp, Brevo or a spreadsheet. Owner only. */
export async function GET() {
  // Always per request: the list is private and changes with every sign-up.
  await io();
  await requireOwner();
  const rows = await listSubscribers();
  const body =
    "﻿" +
    Papa.unparse(
      {
        fields: ["email", "signed_up_from", "signed_up_at"],
        data: rows.map((r) => [r.email, r.source, r.created_at]),
      },
      { escapeFormulae: true, newline: "\r\n" },
    );
  const date = new Date().toISOString().slice(0, 10);
  return csvResponse(body, `jaracharge-newsletter-${date}.csv`);
}
