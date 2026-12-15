import { createClient, SupabaseClient } from "@supabase/supabase-js";

// Used only by API routes. When a server-only secret key is set in the
// environment, orders are written with it, so the public key no longer needs
// any write access to the orders table. Without it, the public key is used
// as before.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const secretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const publicKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "";

const key = secretKey || publicKey;

export const usesServerSecretKey = Boolean(secretKey);

export const supabaseServer: SupabaseClient | null =
  url.startsWith("http") && key
    ? createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;
