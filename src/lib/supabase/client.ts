import { createBrowserClient } from "@supabase/ssr";

/** Browser client — used by the admin login form and admin image uploads. */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
