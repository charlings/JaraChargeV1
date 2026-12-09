/** Only allow redirects back into the admin, never to another site or back to the login page. */
export function safeAdminPath(next: unknown, fallback = "/admin"): string {
  if (typeof next !== "string") return fallback;
  if (!/^\/admin(\/|$|\?)/.test(next)) return fallback;
  if (next.startsWith("/admin/login")) return fallback;
  return next;
}
