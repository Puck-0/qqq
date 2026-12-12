import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Full-access client for the server only. The key lives in server environment variables, never in the browser. */
export function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
