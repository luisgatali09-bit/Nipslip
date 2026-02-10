import { createBrowserClient } from "@supabase/ssr";

// Note: Database types are defined in @/types/database but due to Supabase client
// type inference issues with the current version, we use untyped client here.
// The actual type safety is ensured at the database level via RLS and schema constraints.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
