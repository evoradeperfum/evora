/* Supabase client — created only when BOTH env vars are set.
   No URL or key is hardcoded here; set them in .env (see .env.example).
   When either is missing, `supabase` is null and the site keeps working
   exactly as before (on-screen order confirmation only). */
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
