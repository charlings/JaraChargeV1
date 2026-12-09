import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Pages under /admin that work without a session.
const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/auth/"];

/**
 * Keeps the admin session cookie fresh and sends signed-out visitors to the login page.
 * This is a first, fast check only: every admin page and Server Action checks again on the server.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isPublic = PUBLIC_ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(p));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // No database yet: only the login page (which explains this) is reachable.
  if (!url || !key) {
    return isPublic ? NextResponse.next() : redirectToLogin(request, pathname + search);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
      },
    },
  });

  // Don't put code between createServerClient and getClaims: it refreshes the session.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  if (!signedIn && !isPublic) {
    return withCookies(redirectToLogin(request, pathname + search), response);
  }

  if (signedIn && pathname === "/admin/login") {
    const target = request.nextUrl.clone();
    target.pathname = "/admin";
    target.search = "";
    return withCookies(NextResponse.redirect(target), response);
  }

  return response;
}

function redirectToLogin(request: NextRequest, next: string) {
  const target = request.nextUrl.clone();
  target.pathname = "/admin/login";
  target.search = "";
  if (next && next !== "/admin") target.searchParams.set("next", next);
  return NextResponse.redirect(target);
}

/** Carry refreshed session cookies over to a redirect response. */
function withCookies(redirect: NextResponse, from: NextResponse) {
  for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  matcher: ["/admin/:path*"],
};
