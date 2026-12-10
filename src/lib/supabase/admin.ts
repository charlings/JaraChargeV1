import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseSecretKey, supabaseUrl } from "./env";

/**
 * Secret-key client. BYPASSES RLS. Server only, and only for:
 *  - create_order (checkout)
 *  - mark_whatsapp_opened (order confirmation page)
 *  - CSV image fetching
 *  - managing admin logins (invite links, removing a login), after requireOwner()
 * Never import this into a Client Component, and never use it for admin reads/writes that a
 * signed-in admin can do through createClient() in ./server.
 */
export function createAdminClient() {
  return createClient(supabaseUrl(), supabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
