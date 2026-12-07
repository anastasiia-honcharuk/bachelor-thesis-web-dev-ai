import { createClient } from '@supabase/supabase-js'
const supabase_url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const secret_key = process.env.SUPABASE_SECRET_KEY!;
export const supabaseAdmin = createClient(supabase_url, secret_key, {
    auth: {
    autoRefreshToken: false,
    persistSession: false
}
})

