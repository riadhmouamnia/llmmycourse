import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Public routes that don't require authentication
const publicRoutes = [
  "/",
  "/login",
  "/signup",
  "/auth",
  "/pricing",
  "/api/stripe/webhook",
  "/api/widget",
  "/api/inngest",
];

function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

/**
 * Validate redirect URL to prevent open redirect attacks.
 * Only allows internal paths (starting with /) that don't have protocol handlers.
 */
export function validateRedirect(redirect: string | null | undefined): string {
  const defaultRedirect = "/dashboard";

  if (!redirect) {
    return defaultRedirect;
  }

  // Must start with a single forward slash (not //)
  if (!redirect.startsWith("/") || redirect.startsWith("//")) {
    return defaultRedirect;
  }

  // Check for protocol handlers (javascript:, data:, etc.)
  if (/^\/[a-z]+:/i.test(redirect)) {
    return defaultRedirect;
  }

  // Check for encoded characters that could be decoded to bypass checks
  try {
    const decoded = decodeURIComponent(redirect);
    if (decoded !== redirect && (decoded.includes("//") || decoded.includes(":"))) {
      return defaultRedirect;
    }
  } catch {
    // If decoding fails, reject the redirect
    return defaultRedirect;
  }

  // Limit length to prevent abuse
  if (redirect.length > 500) {
    return defaultRedirect;
  }

  return redirect;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh session - required for server components
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Allow public routes
  if (isPublicRoute(pathname)) {
    return supabaseResponse;
  }

  // Redirect unauthenticated users to login
  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from auth pages
  if (user && (pathname === "/login" || pathname === "/signup")) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
