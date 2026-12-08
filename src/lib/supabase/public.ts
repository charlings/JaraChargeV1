import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabasePublishableKey, supabaseUrl } from "./env";

/**
 * Anonymous, cookie-free client for public catalogue reads on the server.
 * Safe inside "use cache" scopes. RLS limits it to published products and categories.
 */
export function createPublicClient() {
  return createClient(supabaseUrl(), supabasePublishableKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
