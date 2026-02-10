"use client";

import { useEffect, useState, useCallback } from "react";

const CSRF_COOKIE_NAME = "__csrf_token";

/**
 * Hook to get and manage CSRF token for API requests
 *
 * Usage:
 * ```tsx
 * const { csrfToken, fetchWithCSRF } = useCSRFToken();
 *
 * // Option 1: Use fetchWithCSRF helper
 * const response = await fetchWithCSRF('/api/checkout', {
 *   method: 'POST',
 *   body: JSON.stringify({ plan: 'lifetime' }),
 * });
 *
 * // Option 2: Manually add header
 * const response = await fetch('/api/comments', {
 *   method: 'POST',
 *   headers: {
 *     'Content-Type': 'application/json',
 *     'x-csrf-token': csrfToken || '',
 *   },
 *   body: JSON.stringify({ content: 'Hello' }),
 * });
 * ```
 */
export function useCSRFToken() {
  const [csrfToken, setCSRFToken] = useState<string | null>(null);

  // Get CSRF token from cookie
  const getTokenFromCookie = useCallback(() => {
    if (typeof document === "undefined") return null;

    const cookies = document.cookie.split(";");
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split("=");
      if (name === CSRF_COOKIE_NAME) {
        return value;
      }
    }
    return null;
  }, []);

  // Generate a new token if one doesn't exist
  const generateToken = useCallback(() => {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join(
      ""
    );
  }, []);

  // Initialize or get existing token
  useEffect(() => {
    let token = getTokenFromCookie();

    if (!token) {
      token = generateToken();
      // Set cookie
      const isSecure = window.location.protocol === "https:";
      document.cookie = `${CSRF_COOKIE_NAME}=${token}; path=/; max-age=${60 * 60 * 24}; samesite=strict${isSecure ? "; secure" : ""}`;
    }

    setCSRFToken(token);
  }, [getTokenFromCookie, generateToken]);

  // Fetch wrapper that automatically includes CSRF token
  const fetchWithCSRF = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const token = csrfToken || getTokenFromCookie();

      const headers = new Headers(options.headers);
      headers.set("x-csrf-token", token || "");

      if (!headers.has("Content-Type") && options.body) {
        headers.set("Content-Type", "application/json");
      }

      return fetch(url, {
        ...options,
        headers,
        credentials: "same-origin",
      });
    },
    [csrfToken, getTokenFromCookie]
  );

  return {
    csrfToken,
    fetchWithCSRF,
  };
}

/**
 * Get CSRF headers for use in fetch requests
 */
export function getCSRFHeaders(): Record<string, string> {
  if (typeof document === "undefined") {
    return {};
  }

  const cookies = document.cookie.split(";");
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split("=");
    if (name === CSRF_COOKIE_NAME) {
      return { "x-csrf-token": value };
    }
  }

  return {};
}
