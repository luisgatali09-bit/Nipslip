import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Session timeout configuration
const SESSION_TIMEOUT_HOURS = 24; // Maximum session duration
const SESSION_IDLE_HOURS = 2; // Idle timeout (extended on activity)
const LAST_ACTIVITY_COOKIE = "__last_activity";

/**
 * Check if session has exceeded idle timeout
 */
function isSessionIdle(request: NextRequest): boolean {
  const lastActivity = request.cookies.get(LAST_ACTIVITY_COOKIE)?.value;
  if (!lastActivity) return false;

  const lastActivityTime = parseInt(lastActivity, 10);
  const idleLimit = SESSION_IDLE_HOURS * 60 * 60 * 1000; // Convert to milliseconds
  const now = Date.now();

  return now - lastActivityTime > idleLimit;
}

/**
 * Generate CSRF token if not present
 */
function ensureCSRFToken(request: NextRequest, response: NextResponse): void {
  const CSRF_COOKIE_NAME = "__csrf_token";
  const existingToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;

  if (!existingToken) {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    const token = Array.from(array, (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("");

    response.cookies.set(CSRF_COOKIE_NAME, token, {
      httpOnly: false, // Must be readable by JavaScript
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24, // 24 hours
    });
  }
}

/**
 * Update last activity timestamp
 */
function updateLastActivity(response: NextResponse): void {
  response.cookies.set(LAST_ACTIVITY_COOKIE, Date.now().toString(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TIMEOUT_HOURS * 60 * 60,
  });
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: "",
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value: "",
            ...options,
          });
        },
      },
    }
  );

  // Get session and check status
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Check for idle timeout if user has an active session
  if (session) {
    if (isSessionIdle(request)) {
      // Session has been idle too long - sign out
      await supabase.auth.signOut();

      // Redirect to login with message
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("message", "session_expired");

      // Clear session cookies
      response = NextResponse.redirect(loginUrl);
      response.cookies.delete(LAST_ACTIVITY_COOKIE);

      return response;
    }

    // Update last activity for authenticated users
    updateLastActivity(response);
  }

  // Ensure CSRF token is set
  ensureCSRFToken(request, response);

  // Protected routes check
  const protectedPaths = ["/upgrade", "/profile", "/admin"];
  const isProtectedPath = protectedPaths.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  );

  if (isProtectedPath && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Admin routes check
  if (request.nextUrl.pathname.startsWith("/admin")) {
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Check admin status from profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", session.user.id)
      .single();

    if (!profile?.is_admin) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Check if user is banned
  if (session) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_banned")
      .eq("id", session.user.id)
      .single();

    if (profile?.is_banned) {
      // Sign out banned users
      await supabase.auth.signOut();
      const bannedUrl = new URL("/banned", request.url);
      return NextResponse.redirect(bannedUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api/webhooks (webhook endpoints that need raw body)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|api/webhooks).*)",
  ],
};
