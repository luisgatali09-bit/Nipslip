/**
 * Security Utilities - Main Export
 *
 * Central export for all security-related utilities.
 */

// Rate Limiting
export {
  checkRateLimit,
  getClientIdentifier,
  getRateLimitHeaders,
  createRateLimitChecker,
  RATE_LIMITS,
  type RateLimitResult,
} from "./rate-limit";

// CSRF Protection
export {
  getOrCreateCSRFToken,
  validateCSRFToken,
  csrfProtection,
  withCSRFCookie,
} from "./csrf";

// Security Headers
export {
  getSecurityHeaders,
  applySecurityHeaders,
  getNextSecurityHeaders,
  type SecurityHeadersConfig,
} from "./headers";

// Signed URLs
export {
  createSignedUrl,
  verifySignedUrl,
  createSignedUrlString,
  parseAndVerifySignedUrl,
  getSecureMediaUrl,
  type SignedUrlOptions,
  type SignedUrlData,
} from "./signed-urls";

// Input Validation
export {
  isValidUUID,
  isValidEmail,
  validateString,
  validateInteger,
  validatePlanId,
  sanitizeHtml,
  sanitizeComment,
  validateUrl,
  validateJsonBody,
  type ValidationResult,
} from "./validation";
