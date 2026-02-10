/**
 * Signed URL Utility
 *
 * Creates time-limited, tamper-proof URLs for video/image access.
 * Uses HMAC-SHA256 for signature generation.
 */

const SIGNATURE_EXPIRY_SECONDS = 60 * 60; // 1 hour default expiry

/**
 * Get the signing secret from environment
 */
function getSigningSecret(): string {
  const secret = process.env.URL_SIGNING_SECRET;
  if (!secret) {
    // Fall back to a derived secret from Supabase key (not ideal, but better than nothing)
    const fallback = process.env.SUPABASE_SERVICE_ROLE_KEY || "default-secret-change-me";
    console.warn("URL_SIGNING_SECRET not set, using fallback. Set this in production!");
    return fallback;
  }
  return secret;
}

/**
 * Create HMAC-SHA256 signature
 */
async function createSignature(data: string): Promise<string> {
  const secret = getSigningSecret();
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(data)
  );

  // Convert to hex string
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Verify HMAC-SHA256 signature
 */
async function verifySignature(data: string, signature: string): Promise<boolean> {
  const expectedSignature = await createSignature(data);

  // Constant-time comparison
  if (expectedSignature.length !== signature.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < expectedSignature.length; i++) {
    result |= expectedSignature.charCodeAt(i) ^ signature.charCodeAt(i);
  }

  return result === 0;
}

export interface SignedUrlOptions {
  expirySeconds?: number;
  userId?: string;
}

export interface SignedUrlData {
  url: string;
  expires: number;
  signature: string;
}

/**
 * Create a signed URL for protected content
 */
export async function createSignedUrl(
  originalUrl: string,
  options: SignedUrlOptions = {}
): Promise<SignedUrlData> {
  const { expirySeconds = SIGNATURE_EXPIRY_SECONDS, userId } = options;

  const expires = Math.floor(Date.now() / 1000) + expirySeconds;

  // Data to sign: URL + expiry + optional user ID
  const dataToSign = `${originalUrl}|${expires}${userId ? `|${userId}` : ""}`;
  const signature = await createSignature(dataToSign);

  return {
    url: originalUrl,
    expires,
    signature,
  };
}

/**
 * Verify a signed URL
 */
export async function verifySignedUrl(
  originalUrl: string,
  expires: number,
  signature: string,
  userId?: string
): Promise<{ valid: boolean; reason?: string }> {
  // Check expiry
  const now = Math.floor(Date.now() / 1000);
  if (now > expires) {
    return { valid: false, reason: "URL has expired" };
  }

  // Reconstruct data to verify
  const dataToVerify = `${originalUrl}|${expires}${userId ? `|${userId}` : ""}`;
  const isValid = await verifySignature(dataToVerify, signature);

  if (!isValid) {
    return { valid: false, reason: "Invalid signature" };
  }

  return { valid: true };
}

/**
 * Create a signed URL string with query parameters
 */
export async function createSignedUrlString(
  baseUrl: string,
  options: SignedUrlOptions = {}
): Promise<string> {
  const signed = await createSignedUrl(baseUrl, options);

  const url = new URL(baseUrl);
  url.searchParams.set("expires", signed.expires.toString());
  url.searchParams.set("signature", signed.signature);

  if (options.userId) {
    url.searchParams.set("uid", options.userId);
  }

  return url.toString();
}

/**
 * Parse and verify a signed URL string
 */
export async function parseAndVerifySignedUrl(
  signedUrl: string
): Promise<{ valid: boolean; originalUrl?: string; reason?: string }> {
  try {
    const url = new URL(signedUrl);
    const expires = parseInt(url.searchParams.get("expires") || "0", 10);
    const signature = url.searchParams.get("signature") || "";
    const userId = url.searchParams.get("uid") || undefined;

    // Remove signature params to get original URL
    url.searchParams.delete("expires");
    url.searchParams.delete("signature");
    url.searchParams.delete("uid");

    const originalUrl = url.toString();

    const result = await verifySignedUrl(originalUrl, expires, signature, userId);

    if (result.valid) {
      return { valid: true, originalUrl };
    }

    return result;
  } catch (error) {
    return { valid: false, reason: "Invalid URL format" };
  }
}

/**
 * Middleware helper to create signed video/image URLs
 * Use this in your video/image serving endpoints
 */
export async function getSecureMediaUrl(
  mediaUrl: string,
  userId: string,
  expirySeconds: number = 3600
): Promise<string> {
  // If it's already a signed URL or external URL, return as-is for now
  // In production, you might want to proxy external URLs through your server
  if (!mediaUrl.startsWith("http")) {
    return mediaUrl;
  }

  return createSignedUrlString(mediaUrl, {
    expirySeconds,
    userId,
  });
}
