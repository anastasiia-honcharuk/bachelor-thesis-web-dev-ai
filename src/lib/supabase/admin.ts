import "server-only";
import { createClient } from "@supabase/supabase-js";

// Supabase client with the service-role key. It bypasses Row Level Security,
// so use it only for things the logged-in user's client cannot do:
// creating and deleting logins (only after checking that the user is the admin)
// and marking payments as paid in the Stripe webhook (only after checking Stripe's signature).
export function createSupabaseAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
    },
  );
}
