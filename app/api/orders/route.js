/* Orders — POST saves a new checkout order (server-side, service-role
   key, so it does not depend on the browser anon key); GET is Track
   Order — look up ONE order by order number, and only show it when
   the phone number matches (last 10 digits). Never 500s: every failure
   mode answers with HTTP 200 JSON. */
import { NextResponse } from "next/server";
import { getServiceSupabase, phonesMatch } from "../../../lib/supabase-server";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    var sb = getServiceSupabase();
    if (!sb) return NextResponse.json({ saved: false }, { status: 200 });
    var body = await req.json().catch(function () {
      return null;
    });
    if (!body) return NextResponse.json({ saved: false }, { status: 200 });
    var orderNo = String(body.order_no || "").trim().toUpperCase();
    var name = String(body.customer_name || "").trim();
    var phone = String(body.phone || "").trim();
    var city = String(body.city || "").trim();
    var address = String(body.address || "").trim();
    var pay = String(body.payment_method || "").trim();
    var items = Array.isArray(body.items) ? body.items : [];
    var subtotal = Number(body.subtotal);
    var deliveryFee = Number(body.delivery_fee);
    var total = Number(body.total);
    if (!/^EV-[A-Z0-9]{6}$/.test(orderNo)) return NextResponse.json({ saved: false }, { status: 200 });
    if (name.length < 3) return NextResponse.json({ saved: false }, { status: 200 });
    if (phone.replace(/\D/g, "").length < 10) return NextResponse.json({ saved: false }, { status: 200 });
    if (city.length < 2 || address.length < 8) return NextResponse.json({ saved: false }, { status: 200 });
    if (pay !== "Cash on Delivery" && pay !== "Bank Transfer") return NextResponse.json({ saved: false }, { status: 200 });
    if (!items.length || !isFinite(subtotal) || !isFinite(deliveryFee) || !isFinite(total)) {
      return NextResponse.json({ saved: false }, { status: 200 });
    }
    var res = await sb.from("orders").insert({
      order_no: orderNo,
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
    });
    if (res.error) return NextResponse.json({ saved: false }, { status: 200 });
    return NextResponse.json({ saved: true }, { status: 200 });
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
