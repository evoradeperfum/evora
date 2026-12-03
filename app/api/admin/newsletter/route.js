/* Admin newsletter subscribers — list who signed up for news/offers.
   Server-only, service-role key, passcode-checked (same pattern as
   /api/admin/messages). Read-only GET. Missing configuration answers
   HTTP 200 { configured:false } (never 500). Wrong/missing passcode
   answers HTTP 401. */
import { NextResponse } from "next/server";
import { getServiceSupabase } from "../../../../lib/supabase-server";

export const dynamic = "force-dynamic";

function notConfigured() {
  return NextResponse.json(
    { configured: false, message: "Admin is not configured yet." },
    { status: 200 }
  );
}

function wrongPasscode() {
  return NextResponse.json({ error: "Wrong passcode." }, { status: 401 });
}

export async function GET(req) {
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.ADMIN_PASSWORD) {
      return notConfigured();
    }
    if ((req.headers.get("x-admin-passcode") || "").trim() !== (process.env.ADMIN_PASSWORD || "").trim()) {
      return wrongPasscode();
    }
    var sb = getServiceSupabase();
    if (!sb) return notConfigured();
    var res = await sb
      .from("newsletter_subscribers")
      .select("id,email,source,created_at")
      .order("created_at", { ascending: false })
      .range(0, 99);
    if (res.error) return NextResponse.json({ error: "Could not load subscribers." }, { status: 200 });
    return NextResponse.json({ subscribers: res.data || [] }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not load subscribers." }, { status: 200 });
  }
}
