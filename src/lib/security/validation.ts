/**
 * Input Validation Utilities
 *
 * Provides strict validation for API inputs to prevent injection attacks
 * and ensure data integrity.
 */

/**
 * Validation result type
 */
export interface ValidationResult<T> {
  valid: boolean;
  data?: T;
  error?: string;
}

/**
 * Validate UUID format
 */
export function isValidUUID(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(value);
}

/**
 * Validate email format
 */
export function isValidEmail(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value) && value.length <= 254;
}

/**
 * Validate string with length constraints
 */
export function validateString(
  value: unknown,
  options: {
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    required?: boolean;
  } = {}
): ValidationResult<string> {
  const { minLength = 0, maxLength = Infinity, pattern, required = true } = options;

  if (value === undefined || value === null) {
    if (required) {
      return { valid: false, error: "Value is required" };
    }
    return { valid: true, data: undefined };
  }

  if (typeof value !== "string") {
    return { valid: false, error: "Value must be a string" };
  }

  const trimmed = value.trim();

  if (required && trimmed.length === 0) {
    return { valid: false, error: "Value cannot be empty" };
  }

  if (trimmed.length < minLength) {
    return { valid: false, error: `Value must be at least ${minLength} characters` };
  }

  if (trimmed.length > maxLength) {
    return { valid: false, error: `Value must be at most ${maxLength} characters` };
  }

  if (pattern && !pattern.test(trimmed)) {
    return { valid: false, error: "Value format is invalid" };
  }

  return { valid: true, data: trimmed };
}

/**
 * Validate integer with range constraints
 */
export function validateInteger(
  value: unknown,
  options: {
    min?: number;
    max?: number;
    required?: boolean;
  } = {}
): ValidationResult<number> {
  const { min = -Infinity, max = Infinity, required = true } = options;

  if (value === undefined || value === null) {
    if (required) {
      return { valid: false, error: "Value is required" };
    }
    return { valid: true, data: undefined };
  }

  const num = typeof value === "string" ? parseInt(value, 10) : value;

  if (typeof num !== "number" || isNaN(num) || !Number.isInteger(num)) {
    return { valid: false, error: "Value must be an integer" };
  }

  if (num < min) {
    return { valid: false, error: `Value must be at least ${min}` };
  }

  if (num > max) {
    return { valid: false, error: `Value must be at most ${max}` };
  }

  return { valid: true, data: num };
}

/**
 * Validate plan ID for checkout
 */
export function validatePlanId(value: unknown): ValidationResult<"monthly" | "lifetime"> {
  if (typeof value !== "string") {
    return { valid: false, error: "Plan ID must be a string" };
  }

  if (value !== "monthly" && value !== "lifetime") {
    return { valid: false, error: "Invalid plan ID. Must be 'monthly' or 'lifetime'" };
  }

  return { valid: true, data: value };
}

/**
 * Sanitize string to prevent XSS
 * Escapes HTML special characters
 */
export function sanitizeHtml(input: string): string {
  const escapeMap: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#x27;",
    "/": "&#x2F;",
    "`": "&#x60;",
    "=": "&#x3D;",
  };

  return input.replace(/[&<>"'`=/]/g, (char) => escapeMap[char] || char);
}

/**
 * Sanitize comment content
 * Removes potentially dangerous content while preserving safe text
 */
export function sanitizeComment(content: string): string {
  // Trim whitespace
  let sanitized = content.trim();

  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, "");

  // Remove control characters except newlines and tabs
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

  // Normalize multiple newlines to max 2
  sanitized = sanitized.replace(/\n{3,}/g, "\n\n");

  // Escape HTML to prevent XSS
  sanitized = sanitizeHtml(sanitized);

  return sanitized;
}

/**
 * Validate and sanitize URL
 */
export function validateUrl(
  value: unknown,
  options: {
    allowedProtocols?: string[];
    allowedHosts?: string[];
    required?: boolean;
  } = {}
): ValidationResult<string> {
  const {
    allowedProtocols = ["http:", "https:"],
    allowedHosts,
    required = true,
  } = options;

  if (value === undefined || value === null || value === "") {
    if (required) {
      return { valid: false, error: "URL is required" };
    }
    return { valid: true, data: undefined };
  }

  if (typeof value !== "string") {
    return { valid: false, error: "URL must be a string" };
  }

  try {
    const url = new URL(value);

    if (!allowedProtocols.includes(url.protocol)) {
      return { valid: false, error: `URL protocol must be one of: ${allowedProtocols.join(", ")}` };
    }

    if (allowedHosts && !allowedHosts.includes(url.hostname)) {
      return { valid: false, error: "URL host is not allowed" };
    }

    return { valid: true, data: url.toString() };
  } catch {
    return { valid: false, error: "Invalid URL format" };
  }
}

/**
 * Validate request body JSON
 */
export async function validateJsonBody<T extends Record<string, unknown>>(
  request: Request,
  validators: {
    [K in keyof T]: (value: unknown) => ValidationResult<T[K]>;
  }
): Promise<ValidationResult<T>> {
  try {
    const body = await request.json();

    if (typeof body !== "object" || body === null) {
      return { valid: false, error: "Request body must be an object" };
    }

    const result: Partial<T> = {};
    const errors: string[] = [];

    for (const [key, validator] of Object.entries(validators)) {
      const fieldResult = (validator as (value: unknown) => ValidationResult<unknown>)(
        body[key]
      );

      if (!fieldResult.valid) {
        errors.push(`${key}: ${fieldResult.error}`);
      } else if (fieldResult.data !== undefined) {
        result[key as keyof T] = fieldResult.data as T[keyof T];
      }
    }

    if (errors.length > 0) {
      return { valid: false, error: errors.join("; ") };
    }

    return { valid: true, data: result as T };
  } catch {
    return { valid: false, error: "Invalid JSON body" };
  }
}
