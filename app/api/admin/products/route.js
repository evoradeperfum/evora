/* Admin products — list, add, edit and delete catalogue products.
   Server-only, service-role key, passcode-checked like the other admin
   routes. Missing configuration answers HTTP 200 { configured:false }
   (never 500, never says which variable is missing). Wrong/missing
   passcode answers HTTP 401. */
import { NextResponse } from "next/server";
import { getServiceSupabase } from "../../../../lib/supabase-server";

export const dynamic = "force-dynamic";

var WHO = ["For Him", "For Her", "Unisex"];

function notConfigured() {
  return NextResponse.json(
    { configured: false, message: "Admin is not configured yet." },
    { status: 200 }
  );
}

function wrongPasscode() {
  return NextResponse.json({ error: "Wrong passcode." }, { status: 401 });
}

function checkAdmin(req) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.ADMIN_PASSWORD) {
    return "not-configured";
  }
  if ((req.headers.get("x-admin-passcode") || "").trim() !== (process.env.ADMIN_PASSWORD || "").trim()) {
    return "wrong-passcode";
  }
  return null;
}

function intVal(v, fallback) {
  var n = parseInt(v, 10);
  if (isNaN(n) || n < 0) return fallback;
  return n;
}

function cleanProduct(body, isNew) {
  var id = String((body && body.id) || "").trim().toLowerCase();
  var name = String((body && body.name) || "").trim();
  if (isNew && !/^[a-z0-9][a-z0-9-]*$/.test(id)) return { error: "Slug must be lowercase letters, numbers and hyphens (e.g. baccarat-rouge)." };
  if (!name || name.length > 120) return { error: "Product name is required." };
  var price30 = intVal(body.price_30, -1);
  var price50 = intVal(body.price_50, -1);
  var price100 = intVal(body.price_100, -1);
  if (price30 <= 0 || price50 <= 0 || price100 <= 0) {
    return { error: "All three prices (30 / 50 / 100 ml) must be greater than 0." };
  }
  var who = String((body && body.who) || "Unisex").trim();
  if (WHO.indexOf(who) === -1) who = "Unisex";
  var fam = String((body && body.fam) || "Oriental").trim();
  if (!fam) fam = "Oriental";
  return {
    row: {
      name: name,
      insp: String((body && body.insp) || "").trim().slice(0, 200),
      fam: fam.slice(0, 40),
      who: who,
      img: String((body && body.img) || "").trim().slice(0, 500),
      price_30: price30,
      price_50: price50,
      price_100: price100,
      was: intVal(body.was, 0),
      badge: String((body && body.badge) || "").trim().slice(0, 40),
      tag: String((body && body.tag) || "").trim().slice(0, 300),
      desc: String((body && body.desc) || "").trim().slice(0, 2000),
      top: String((body && body.top) || "").trim().slice(0, 300),
      heart: String((body && body.heart) || "").trim().slice(0, 300),
      base: String((body && body.base) || "").trim().slice(0, 300),
      longevity: Math.max(0, Math.min(100, intVal(body.longevity, 80))),
      sillage: Math.max(0, Math.min(100, intVal(body.sillage, 75))),
    },
  };
}

export async function GET(req) {
  try {
    var bad = checkAdmin(req);
    if (bad === "not-configured") return notConfigured();
    if (bad === "wrong-passcode") return wrongPasscode();
    var sb = getServiceSupabase();
    if (!sb) return notConfigured();
    var res = await sb
      .from("products")
      .select(
        "id,name,insp,fam,who,img,price_30,price_50,price_100,was,badge,tag,desc,top,heart,base,longevity,sillage,created_at"
      )
      .order("created_at", { ascending: true });
    if (res.error) return NextResponse.json({ error: "Could not load products." }, { status: 200 });
    return NextResponse.json({ products: res.data || [] }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not load products." }, { status: 200 });
  }
}

export async function POST(req) {
  try {
    var bad = checkAdmin(req);
    if (bad === "not-configured") return notConfigured();
    if (bad === "wrong-passcode") return wrongPasscode();
    var sb = getServiceSupabase();
    if (!sb) return notConfigured();
    var body = await req.json().catch(function () {
      return null;
    });
    if (!body) return NextResponse.json({ error: "Invalid data." }, { status: 200 });
    var cleaned = cleanProduct(body, true);
    if (cleaned.error) return NextResponse.json({ error: cleaned.error }, { status: 200 });
    var id = String(body.id).trim().toLowerCase();
    var row = cleaned.row;
    row.id = id;
    var res = await sb.from("products").insert(row).select().maybeSingle();
    if (res.error) {
      if (res.error.code === "23505") {
        return NextResponse.json({ error: "A product with that slug already exists." }, { status: 200 });
      }
      return NextResponse.json({ error: "Could not add the product." }, { status: 200 });
    }
    return NextResponse.json({ added: true, product: res.data }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not add the product." }, { status: 200 });
  }
}

export async function PATCH(req) {
  try {
    var bad = checkAdmin(req);
    if (bad === "not-configured") return notConfigured();
    if (bad === "wrong-passcode") return wrongPasscode();
    var sb = getServiceSupabase();
    if (!sb) return notConfigured();
    var body = await req.json().catch(function () {
      return null;
    });
    if (!body || !body.id) return NextResponse.json({ error: "Invalid data." }, { status: 200 });
    var cleaned = cleanProduct(body, false);
    if (cleaned.error) return NextResponse.json({ error: cleaned.error }, { status: 200 });
    var res = await sb
      .from("products")
      .update(cleaned.row)
      .eq("id", String(body.id).trim().toLowerCase())
      .select()
      .maybeSingle();
    if (res.error) return NextResponse.json({ error: "Could not update the product." }, { status: 200 });
    if (!res.data) return NextResponse.json({ error: "Product not found." }, { status: 200 });
    return NextResponse.json({ updated: true, product: res.data }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not update the product." }, { status: 200 });
  }
}

export async function DELETE(req) {
  try {
    var bad = checkAdmin(req);
    if (bad === "not-configured") return notConfigured();
    if (bad === "wrong-passcode") return wrongPasscode();
    var sb = getServiceSupabase();
    if (!sb) return notConfigured();
    var body = await req.json().catch(function () {
      return null;
    });
    if (!body || !body.id) return NextResponse.json({ error: "Invalid data." }, { status: 200 });
    var res = await sb
      .from("products")
      .delete()
      .eq("id", String(body.id).trim().toLowerCase());
    if (res.error) return NextResponse.json({ error: "Could not delete the product." }, { status: 200 });
    return NextResponse.json({ deleted: true }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Could not delete the product." }, { status: 200 });
  }
}
