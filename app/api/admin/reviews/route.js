/* Admin reviews — list all product reviews and delete one.
   Server-only, service-role key, passcode-checked. Missing configuration
   answers HTTP 200 { configured:false } (never 500). Wrong/missing
   passcode answers HTTP 401. Product names are resolved from the
   products table; when that lookup fails the review still lists with
   its product_id, and the admin panel falls back to its own list. */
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

function checkPasscode(req) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.ADMIN_PASSWORD) {
    return "notsetup";
  }
  if ((req.headers.get("x-admin-passcode") || "").trim() !== (process.env.ADMIN_PASSWORD || "").trim()) {
    return "wrong";
  }
  return null;
}

export async function GET(req) {
  try {
    var gate = checkPasscode(req);
    if (gate === "notsetup") return notConfigured();
    if (gate === "wrong") return wrongPasscode();
    var sb = getServiceSupabase();
    if (!sb) return notConfigured();
    var res = await sb
      .from("reviews")
      .select("id,product_id,customer_name,email,rating,review,images,created_at")
      .order("created_at", { ascending: false })
      .range(0, 199);
    if (res.error) return NextResponse.json({ error: "Could not load reviews." }, { status: 200 });
    var reviews = res.data || [];
    /* Resolve product names from the products table (same service key). */
    try {
      var pres = await sb.from("products").select("id,name");
      var names = {};
      (pres.data || []).forEach(function (p) { names[p.id] = p.name; });
      reviews = reviews.map(function (r) {
        return { ...r, product_name: names[r.product_id] || null };
      });
    } catch (e) {
      /* Names stay null; the panel falls back to the product id. */
    }
    return NextResponse.json({ reviews: reviews }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not load reviews." }, { status: 200 });
  }
}

export async function DELETE(req) {
  try {
    var gate = checkPasscode(req);
    if (gate === "notsetup") return notConfigured();
    if (gate === "wrong") return wrongPasscode();
    var sb = getServiceSupabase();
    if (!sb) return notConfigured();
    var id = new URL(req.url).searchParams.get("id") || "";
    if (!id) {
      var body = await req.json().catch(function () {
        return null;
      });
      id = (body && body.id) || "";
    }
    if (!id) return NextResponse.json({ error: "Please choose a review to delete." }, { status: 200 });
    var res = await sb.from("reviews").delete().eq("id", String(id));
    if (res.error) return NextResponse.json({ error: "Could not delete the review." }, { status: 200 });
    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not delete the review." }, { status: 200 });
  }
}
