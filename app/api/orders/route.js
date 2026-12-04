/* Orders — POST saves a new checkout order (server-side, service-role
   key, so it does not depend on the browser anon key); GET is Track
   Order — look up ONE order by order number, and only show it when
   the phone number matches (last 10 digits). The order number is
   assigned by the database (orders_sequence.sql: EV-YYYY-NNNN, in
   order) — the client never sends one. POST returns the assigned
   order_no so the confirmation shows the real number, and broadcasts
   a {type:"new_order"} signal on "evora-admin" so the admin panel
   updates instantly (best-effort; the 20s poll is the fallback).
   Never 500s: every failure mode answers with HTTP 200 JSON. */
import { NextResponse } from "next/server";
import { getServiceSupabase, phonesMatch, broadcastRealtime } from "../../../lib/supabase-server";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    var sb = getServiceSupabase();
    if (!sb) return NextResponse.json({ saved: false }, { status: 200 });
    var body = await req.json().catch(function () {
      return null;
    });
    if (!body) return NextResponse.json({ saved: false }, { status: 200 });
    var name = String(body.customer_name || "").trim();
    var phone = String(body.phone || "").trim();
    var city = String(body.city || "").trim();
    var address = String(body.address || "").trim();
    var pay = String(body.payment_method || "").trim();
    var items = Array.isArray(body.items) ? body.items : [];
    var subtotal = Number(body.subtotal);
    var deliveryFee = Number(body.delivery_fee);
    var total = Number(body.total);
    if (name.length < 3) return NextResponse.json({ saved: false }, { status: 200 });
    if (phone.replace(/\D/g, "").length < 10) return NextResponse.json({ saved: false }, { status: 200 });
    if (city.length < 2 || address.length < 8) return NextResponse.json({ saved: false }, { status: 200 });
    if (pay !== "Cash on Delivery" && pay !== "Bank Transfer") return NextResponse.json({ saved: false }, { status: 200 });
    if (!items.length || !isFinite(subtotal) || !isFinite(deliveryFee) || !isFinite(total)) {
      return NextResponse.json({ saved: false }, { status: 200 });
    }
    /* order_no is omitted on purpose — the database default assigns the
       next sequential number (EV-YYYY-NNNN). */
    var row = {
      customer_name: name,
      phone: phone,
      city: city,
      postcode: String(body.postcode || "").trim() || null,
      address: address,
      email: String(body.email || "").trim() || null,
      note: String(body.note || "").trim() || null,
      payment_method: pay,
      items: items,
      subtotal: subtotal,
      delivery_fee: deliveryFee,
      total: total,
      status: "pending",
    };
    var res = await sb.from("orders").insert(row).select("order_no").single();
    if (res.error || !res.data || !res.data.order_no) {
      /* Fallback: the sequence/default may not be set up yet
         (orders_sequence.sql not run). Retry once with a generated number
         so the order still saves instead of being lost. */
      var fallbackNo = "EV-" + Date.now().toString(36).toUpperCase().slice(-6);
      var res2 = await sb
        .from("orders")
        .insert({ ...row, order_no: fallbackNo })
        .select("order_no")
        .single();
      if (res2.error || !res2.data || !res2.data.order_no) {
        return NextResponse.json({ saved: false }, { status: 200 });
      }
      res = res2;
    }
    var orderNo = String(res.data.order_no);
    /* Tell the admin panel instantly (best-effort, never blocks). */
    await broadcastRealtime("evora-admin", "admin", { type: "new_order", order_no: orderNo });
    return NextResponse.json({ saved: true, order_no: orderNo }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ saved: false }, { status: 200 });
  }
}

export async function GET(req) {
  try {
    var sb = getServiceSupabase();
    if (!sb) return NextResponse.json({ configured: false }, { status: 200 });
    var params = new URL(req.url).searchParams;
    var orderNo = (params.get("order_no") || "").trim().toUpperCase();
    var phone = params.get("phone") || "";
    if (!orderNo || !phone) return NextResponse.json({ found: false }, { status: 200 });
    var res = await sb
      .from("orders")
      .select(
        "order_no,customer_name,phone,city,address,payment_method,items,subtotal,delivery_fee,total,status,created_at"
      )
      .eq("order_no", orderNo)
      .maybeSingle();
    if (res.error || !res.data) return NextResponse.json({ found: false }, { status: 200 });
    if (!phonesMatch(res.data.phone, phone)) return NextResponse.json({ found: false }, { status: 200 });
    return NextResponse.json({ found: true, order: res.data }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ found: false }, { status: 200 });
  }
}
