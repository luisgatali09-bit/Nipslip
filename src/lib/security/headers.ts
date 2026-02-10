/**
 * Security Headers Configuration
 *
 * Implements best-practice security headers including CSP, HSTS, etc.
 */

export interface SecurityHeadersConfig {
  contentSecurityPolicy?: boolean;
  strictTransportSecurity?: boolean;
  xContentTypeOptions?: boolean;
  xFrameOptions?: boolean;
  xXssProtection?: boolean;
  referrerPolicy?: boolean;
  permissionsPolicy?: boolean;
}

const defaultConfig: SecurityHeadersConfig = {
  contentSecurityPolicy: true,
  strictTransportSecurity: true,
  xContentTypeOptions: true,
  xFrameOptions: true,
  xXssProtection: true,
  referrerPolicy: true,
  permissionsPolicy: true,
};

/**
 * Content Security Policy directives
 * Adjust these based on your specific requirements
 */
function getCSPDirectives(): string {
  const directives = [
    // Default fallback
    "default-src 'self'",

    // Scripts - allow self and inline for Next.js
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com",

    // Styles - allow self and inline for styled-components/tailwind
    "style-src 'self' 'unsafe-inline'",

    // Images - allow self, data URIs, and HTTPS sources for video thumbnails
    "img-src 'self' data: https: blob:",

    // Fonts
    "font-src 'self' data:",

    // Connect - API calls, Supabase, Stripe
    `connect-src 'self' ${process.env.NEXT_PUBLIC_SUPABASE_URL || ""} https://*.supabase.co wss://*.supabase.co https://api.stripe.com`,

    // Media - for video playback
    "media-src 'self' https: blob:",

    // Frame sources - for Stripe checkout
    "frame-src 'self' https://js.stripe.com https://hooks.stripe.com",

    // Frame ancestors - prevent clickjacking
    "frame-ancestors 'self'",

    // Form actions
    "form-action 'self'",

    // Base URI
    "base-uri 'self'",

    // Object sources - disable plugins
    "object-src 'none'",

    // Upgrade insecure requests in production
    ...(process.env.NODE_ENV === "production" ? ["upgrade-insecure-requests"] : []),
  ];

  return directives.join("; ");
}

/**
 * Permissions Policy (formerly Feature-Policy)
 */
function getPermissionsPolicy(): string {
  const policies = [
    "camera=()",
    "microphone=()",
    "geolocation=()",
    "interest-cohort=()", // Disable FLoC
    "payment=(self)", // Allow payment API for Stripe
    "usb=()",
    "magnetometer=()",
    "gyroscope=()",
    "accelerometer=()",
  ];

  return policies.join(", ");
}

/**
 * Get all security headers
 */
export function getSecurityHeaders(
  config: SecurityHeadersConfig = defaultConfig
): Record<string, string> {
  const headers: Record<string, string> = {};

  if (config.contentSecurityPolicy) {
    headers["Content-Security-Policy"] = getCSPDirectives();
  }

  if (config.strictTransportSecurity && process.env.NODE_ENV === "production") {
    // HSTS - 2 years, include subdomains, preload
    headers["Strict-Transport-Security"] =
      "max-age=63072000; includeSubDomains; preload";
  }

  if (config.xContentTypeOptions) {
    // Prevent MIME type sniffing
    headers["X-Content-Type-Options"] = "nosniff";
  }

  if (config.xFrameOptions) {
    // Prevent clickjacking (also handled by CSP frame-ancestors)
    headers["X-Frame-Options"] = "SAMEORIGIN";
  }

  if (config.xXssProtection) {
    // XSS filter (legacy, but still useful for older browsers)
    headers["X-XSS-Protection"] = "1; mode=block";
  }

  if (config.referrerPolicy) {
    // Control referrer information
    headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
  }

  if (config.permissionsPolicy) {
    headers["Permissions-Policy"] = getPermissionsPolicy();
  }

  return headers;
}

/**
 * Apply security headers to a Response
 */
export function applySecurityHeaders(
  response: Response,
  config?: SecurityHeadersConfig
): Response {
  const headers = getSecurityHeaders(config);
  const newHeaders = new Headers(response.headers);

  for (const [key, value] of Object.entries(headers)) {
    newHeaders.set(key, value);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  });
}

/**
 * Next.js headers configuration for next.config.js
 * Export this and use in your next.config.ts
 */
export function getNextSecurityHeaders() {
  const headers = getSecurityHeaders();

  return Object.entries(headers).map(([key, value]) => ({
    key,
    value,
  }));
}
