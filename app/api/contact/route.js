/* Contact form — save a message to contact_messages.
   Saves server-side first, with the service-role key (the same pattern
   as POST /api/orders), so saving no longer depends on the browser
   anon key. Falls back to the anon client insert when the service
   key is not configured. The contact_messages table must exist in
   Supabase (run supabase/contact_messages.sql) — without it both
   paths fail and the answer is honestly { saved: false }.
   Never 500s: every failure answers { saved: false } with HTTP 200,
   and the site keeps its copy-message behaviour instead. */
import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";
import { getServiceSupabase, broadcastRealtime } from "../../../lib/supabase-server";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    var body = await req.json().catch(function () {
      return null;
    });
    var name = String((body && body.name) || "").trim();
    var phone = String((body && body.phone) || "").trim();
    var message = String((body && body.message) || "").trim();
    if (!name || !phone || !message) return NextResponse.json({ saved: false }, { status: 200 });

    /* 1) Server-side insert (service-role key bypasses RLS). */
    var sb = getServiceSupabase();
    if (sb) {
      var res = await sb
        .from("contact_messages")
        .insert({ name: name, phone: phone, message: message, status: "new" });
      if (!res.error) {
        /* Tell the admin panel instantly (best-effort, never blocks). */
        await broadcastRealtime("evora-admin", "admin", { type: "new_message" });
        return NextResponse.json({ saved: true }, { status: 200 });
      }
    }

    /* 2) Fallback: browser anon key (RLS allows INSERT only). */
    if (supabase) {
      var res2 = await supabase
        .from("contact_messages")
        .insert({ name: name, phone: phone, message: message, status: "new" });
      if (!res2.error) {
        await broadcastRealtime("evora-admin", "admin", { type: "new_message" });
        return NextResponse.json({ saved: true }, { status: 200 });
      }
    }

    return NextResponse.json({ saved: false }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ saved: false }, { status: 200 });
  }
}
