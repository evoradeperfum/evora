/* Contact form — save a message to contact_messages via the anon key
   (RLS allows INSERT only). Never 500s: every failure answers
   { saved: false } with HTTP 200, and the site keeps its copy-message
   behaviour instead. */
import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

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
    if (!supabase) return NextResponse.json({ saved: false }, { status: 200 });
    var res = await supabase
      .from("contact_messages")
      .insert({ name: name, phone: phone, message: message, status: "new" });
    if (res.error) return NextResponse.json({ saved: false }, { status: 200 });
    return NextResponse.json({ saved: true }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ saved: false }, { status: 200 });
  }
}
