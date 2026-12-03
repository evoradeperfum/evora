/* Newsletter signup — save an email to newsletter_subscribers.
   Saves server-side first, with the service-role key (the same pattern
   as POST /api/orders and /api/contact), so saving does not depend on
   the browser anon key. Falls back to the anon client insert when the
   service key is not configured. The newsletter_subscribers table must
   exist in Supabase (run supabase/newsletter_subscribers.sql) — without
   it both paths fail and the answer is honestly { saved: false }.
   Subscribing twice with the same email is not an error: it still
   answers { saved: true }. Never 500s. */
import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";
import { getServiceSupabase } from "../../../lib/supabase-server";

export const dynamic = "force-dynamic";

function isDuplicateError(err) {
  return err && (err.code === "23505" || /duplicate key/i.test(String(err.message || "")));
}

export async function POST(req) {
  try {
    var body = await req.json().catch(function () {
      return null;
    });
    var email = String((body && body.email) || "").trim().toLowerCase();
    var source = String((body && body.source) || "website").trim() || "website";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ saved: false }, { status: 200 });
    }

    /* 1) Server-side upsert (service-role key bypasses RLS). */
    var sb = getServiceSupabase();
    if (sb) {
      var res = await sb
        .from("newsletter_subscribers")
        .upsert({ email: email, source: source }, { onConflict: "email" });
      if (!res.error) return NextResponse.json({ saved: true }, { status: 200 });
    }

    /* 2) Fallback: browser anon key (RLS allows INSERT only). */
    if (supabase) {
      var res2 = await supabase
        .from("newsletter_subscribers")
        .insert({ email: email, source: source });
      if (!res2.error || isDuplicateError(res2.error)) {
        return NextResponse.json({ saved: true }, { status: 200 });
      }
    }

    return NextResponse.json({ saved: false }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ saved: false }, { status: 200 });
  }
}
