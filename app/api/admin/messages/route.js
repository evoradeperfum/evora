/* Admin messages — list contact_messages and mark them read/new.
   Server-only, service-role key, passcode-checked. Missing configuration
   answers HTTP 200 { configured:false } (never 500). Wrong/missing
   passcode answers HTTP 401. */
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
      .from("contact_messages")
      .select("id,name,phone,message,status,created_at")
      .order("created_at", { ascending: false })
      .range(0, 99);
    if (res.error) return NextResponse.json({ error: "Could not load messages." }, { status: 200 });
    return NextResponse.json({ messages: res.data || [] }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not load messages." }, { status: 200 });
  }
}

export async function PATCH(req) {
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.ADMIN_PASSWORD) {
      return notConfigured();
    }
    if ((req.headers.get("x-admin-passcode") || "").trim() !== (process.env.ADMIN_PASSWORD || "").trim()) {
      return wrongPasscode();
    }
    var sb = getServiceSupabase();
    if (!sb) return notConfigured();
    var body = await req.json().catch(function () {
      return null;
    });
    if (!body || !body.id || (body.status !== "new" && body.status !== "read")) {
      return NextResponse.json({ error: "Invalid status." }, { status: 200 });
    }
    var res = await sb
      .from("contact_messages")
      .update({ status: body.status })
      .eq("id", body.id);
    if (res.error) return NextResponse.json({ error: "Could not update the message." }, { status: 200 });
    return NextResponse.json({ updated: true }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not update the message." }, { status: 200 });
  }
}
