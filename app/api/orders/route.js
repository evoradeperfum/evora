/* Track Order — look up ONE order by order number, and only show it when
   the phone number matches (last 10 digits). Never 500s: every failure
   mode answers with HTTP 200 JSON. */
import { NextResponse } from "next/server";
import { getServiceSupabase, phonesMatch } from "../../../lib/supabase-server";

export const dynamic = "force-dynamic";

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
