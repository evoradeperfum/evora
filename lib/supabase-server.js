/* Server-only Supabase helpers — imported ONLY by API routes.
   The service-role key bypasses RLS, so it must never reach the browser:
   never import this file from a client component or from lib/evora-site.js. */
import { createClient } from "@supabase/supabase-js";

/* Returns a service-role client, or null when it is not configured. */
export function getServiceSupabase() {
  var url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  var key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function digitsOnly(s) {
  return String(s || "").replace(/\D/g, "");
}

/* Phones match when their last 10 digits match, so 03xx and 92xx
   spellings of the same number both work. */
export function phonesMatch(a, b) {
  var da = digitsOnly(a);
  var db = digitsOnly(b);
  if (!da || !db) return false;
  return da.slice(-10) === db.slice(-10);
}
