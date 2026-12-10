import type { ZodError } from "zod";

/** What every admin Server Action returns to its form. */
export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

export function fromZod(error: ZodError): {
  ok: false;
  message: string;
  fieldErrors: Record<string, string>;
} {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    fieldErrors[key] ??= issue.message;
  }
  return { ok: false, message: "Check the highlighted fields.", fieldErrors };
}

type DbError = { code?: string; message?: string; details?: string | null };

/** Turn a database error into something the owner can act on. */
export function fromDb(
  error: DbError,
  what = "this",
): { ok: false; message: string; fieldErrors?: Record<string, string> } {
  const text = `${error.message ?? ""} ${error.details ?? ""}`;
  if (error.code === "23505") {
    // With row-level security on, Postgres leaves out the clashing value, so go by the
    // constraint name in the message (products_sku_key, categories_slug_key, suppliers_name_key…).
    if (/_slug_key|\(slug\)/.test(text)) {
      return {
        ok: false,
        message: "That web address is taken.",
        fieldErrors: { slug: "Already used. Change it a little." },
      };
    }
    if (/_sku_key|\(sku\)/.test(text)) {
      return {
        ok: false,
        message: "That SKU is taken.",
        fieldErrors: { sku: "Another product uses this SKU." },
      };
    }
    if (/_name_key|\(name\)/.test(text)) {
      return { ok: false, message: "That name is taken.", fieldErrors: { name: "Already used." } };
    }
    return { ok: false, message: `Couldn't save ${what}: something with the same details already exists.` };
  }
  if (error.code === "23503") {
    return { ok: false, message: `Couldn't change ${what} because other records still use it.` };
  }
  if (error.code === "42501" || /row-level security|permission denied|NOT_AUTHORIZED/i.test(text)) {
    return {
      ok: false,
      message:
        "Your account isn't allowed to do that. Staff can change availability, stock and lead time only.",
    };
  }
  console.error("admin write failed", error);
  return { ok: false, message: `Couldn't save ${what}. Please try again.` };
}
