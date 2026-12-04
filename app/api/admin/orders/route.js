/* Admin orders — list orders and update their status. Server-only.
   Both endpoints need the admin passcode in the x-admin-passcode header,
   compared against ADMIN_PASSWORD, and the service-role key.
   Missing configuration answers HTTP 200 with a generic message (never
   500, and never says which variable is missing). Wrong/missing
   passcode answers HTTP 401. A successful status change also broadcasts
   {order_no, status} on "evora-orders" so the customer sees it instantly
   (best-effort; the 20s poll is the fallback). */
import { NextResponse } from "next/server";
import { getServiceSupabase, broadcastRealtime } from "../../../../lib/supabase-server";

export const dynamic = "force-dynamic";

var STATUSES = ["pending", "confirmed", "packed", "dispatched", "delivered", "cancelled"];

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
    var params = new URL(req.url).searchParams;
    var offset = Math.max(0, parseInt(params.get("offset") || "0", 10) || 0);
    var res = await sb
      .from("orders")
      .select(
        "id,order_no,customer_name,email,phone,city,postcode,address,note,payment_method,items,subtotal,delivery_fee,total,status,created_at"
      )
      .order("created_at", { ascending: false })
      .range(offset, offset + 49);
    if (res.error) return NextResponse.json({ error: "Could not load orders." }, { status: 200 });
    return NextResponse.json({ orders: res.data || [] }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not load orders." }, { status: 200 });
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
    if (!body || !body.id || STATUSES.indexOf(body.status) === -1) {
      return NextResponse.json({ error: "Invalid status." }, { status: 200 });
    }
    var res = await sb
      .from("orders")
      .update({ status: body.status })
      .eq("id", body.id)
      .select("order_no")
      .single();
    if (res.error || !res.data) return NextResponse.json({ error: "Could not update order." }, { status: 200 });
    /* Tell the customer instantly (best-effort, never blocks). */
    await broadcastRealtime("evora-orders", "status", {
      order_no: String(res.data.order_no || ""),
      status: body.status,
    });
    return NextResponse.json({ updated: true }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not update order." }, { status: 200 });
  }
}
