/* Admin image upload — product photos go to the product-images bucket.
   Server-only, service-role key, passcode-checked. Accepts multipart
   form-data with a "file" field (image, max 5 MB) and returns the public
   URL. Missing configuration answers HTTP 200 { configured:false }
   (never 500). Wrong/missing passcode answers HTTP 401. */
import { NextResponse } from "next/server";
import { getServiceSupabase } from "../../../../lib/supabase-server";

export const dynamic = "force-dynamic";

var MAX_BYTES = 5 * 1024 * 1024;

function notConfigured() {
  return NextResponse.json(
    { configured: false, message: "Admin is not configured yet." },
    { status: 200 }
  );
}

function wrongPasscode() {
  return NextResponse.json({ error: "Wrong passcode." }, { status: 401 });
}

export async function POST(req) {
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.ADMIN_PASSWORD) {
      return notConfigured();
    }
    if ((req.headers.get("x-admin-passcode") || "").trim() !== (process.env.ADMIN_PASSWORD || "").trim()) {
      return wrongPasscode();
    }
    var sb = getServiceSupabase();
    if (!sb) return notConfigured();
    var form = await req.formData().catch(function () {
      return null;
    });
    if (!form) return NextResponse.json({ error: "No file received." }, { status: 200 });
    var file = form.get("file");
    if (!file || typeof file === "string" || !file.arrayBuffer) {
      return NextResponse.json({ error: "No file received." }, { status: 200 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image must be under 5 MB." }, { status: 200 });
    }
    var type = String(file.type || "");
    if (type.indexOf("image/") !== 0) {
      return NextResponse.json({ error: "Only image files are allowed." }, { status: 200 });
    }
    var ext = "jpg";
    var orig = String(file.name || "").toLowerCase();
    if (orig.indexOf(".png") === orig.length - 4) ext = "png";
    else if (orig.indexOf(".webp") === orig.length - 5) ext = "webp";
    else if (orig.indexOf(".jpeg") === orig.length - 5) ext = "jpg";
    var path = "prod-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
    var buf = await file.arrayBuffer();
    var res = await sb.storage
      .from("product-images")
      .upload(path, buf, { contentType: type, upsert: false });
    if (res.error) {
      return NextResponse.json({ error: "Upload failed. Make sure the product-images bucket exists (run storage.sql)." }, { status: 200 });
    }
    var url =
      (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "") +
      "/storage/v1/object/public/product-images/" +
      path;
    return NextResponse.json({ uploaded: true, url: url, path: path }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: "Upload failed." }, { status: 200 });
  }
}
