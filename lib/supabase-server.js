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

/* Broadcast a Realtime message (best-effort, never throws).
   Uses the Realtime HTTP broadcast endpoint with the service-role key,
   so it works from any server route without a persistent socket.
   topic is the channel name WITHOUT the "realtime:" prefix (added here).
   Returns true when the Realtime server accepted the message.
   Callers must not depend on it — the 20s polling is the fallback. */
export async function broadcastRealtime(topic, event, payload) {
  try {
    var url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    var key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return false;
    var ctrl = null;
    var timer = null;
    try {
      ctrl = new AbortController();
      timer = setTimeout(function () {
        try {
          ctrl.abort();
        } catch (e) {}
      }, 3000);
    } catch (e) {
      ctrl = null;
    }
    var res = await fetch(url.replace(/\/$/, "") + "/realtime/v1/api/broadcast", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Authorization: "Bearer " + key,
      },
      body: JSON.stringify({
        messages: [{ topic: "realtime:" + topic, event: event, payload: payload || {} }],
      }),
      signal: ctrl ? ctrl.signal : undefined,
    });
    if (timer) clearTimeout(timer);
    return !!res.ok;
  } catch (e) {
    return false;
  }
}

/* Phones match when their last 10 digits match, so 03xx and 92xx
   spellings of the same number both work. */
export function phonesMatch(a, b) {
  var da = digitsOnly(a);
  var db = digitsOnly(b);
  if (!da || !db) return false;
  return da.slice(-10) === db.slice(-10);
}
