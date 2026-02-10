import { createClient } from "@supabase/supabase-js";

// Admin client for server-side operations that bypass RLS
// Only use this for webhook handlers and admin operations
// Note: Using untyped client due to Supabase type inference issues.
// Type safety is ensured at the database level via RLS and schema constraints.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
