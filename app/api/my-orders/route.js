/* My orders — a signed-in customer's own orders only.
   The browser sends its Supabase access token; the server verifies it
   with the service-role key, then returns orders whose email matches the
   account email, or whose phone matches the profile phone (last 10
   digits, so 03xx and 92xx spellings both work). Never 500s: invalid
   token answers HTTP 401, every other failure answers HTTP 200 JSON. */
import { NextResponse } from "next/server";
import { getServiceSupabase, phonesMatch, digitsOnly } from "../../../lib/supabase-server";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    var sb = getServiceSupabase();
    if (!sb) return NextResponse.json({ configured: false }, { status: 200 });
    var body = await req.json().catch(function () {
      return null;
    });
    var token = String((body && body.access_token) || "").trim();
    if (!token) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    var who = await sb.auth.getUser(token);
    if (who.error || !who.data || !who.data.user) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }
    var user = who.data.user;
    var email = String(user.email || "").toLowerCase();
    var phone = "";
    var prof = await sb.from("profiles").select("phone").eq("id", user.id).maybeSingle();
    if (prof.data && prof.data.phone) phone = String(prof.data.phone);
    if (!phone && user.user_metadata && user.user_metadata.phone) {
      phone = String(user.user_metadata.phone);
    }
    var seen = {};
    var orders = [];
    function add(rows) {
      (rows || []).forEach(function (o) {
        if (!o || !o.id || seen[o.id]) return;
        seen[o.id] = true;
        orders.push(o);
      });
    }
    var cols =
      "id,order_no,customer_name,phone,city,address,payment_method,items,subtotal,delivery_fee,total,status,created_at";
    if (email) {
      var byEmail = await sb
        .from("orders")
        .select(cols)
        .eq("email", email)
        .order("created_at", { ascending: false })
        .range(0, 49);
      if (!byEmail.error) add(byEmail.data);
    }
    if (phone) {
      var last10 = digitsOnly(phone).slice(-10);
      if (last10) {
        var byPhone = await sb
          .from("orders")
          .select(cols)
          .like("phone", "%" + last10)
          .order("created_at", { ascending: false })
          .range(0, 49);
        if (!byPhone.error) {
          (byPhone.data || []).forEach(function (o) {
            if (phonesMatch(o.phone, phone)) add([o]);
          });
        }
      }
    }
    orders.sort(function (a, b) {
      return String(b.created_at || "").localeCompare(String(a.created_at || ""));
    });
    return NextResponse.json({ orders: orders }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ orders: [] }, { status: 200 });
  }
}
