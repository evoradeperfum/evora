/* Product reviews — public read + guest submit.
   GET ?product_id=<id> returns that product's reviews, newest first.
   POST validates and inserts one review via the anon client (RLS
   allows public SELECT + INSERT on the reviews table). Photos are
   optional: POST accepts an `images` array of up to 3 public photo
   URLs (uploaded first via POST /api/reviews/upload) and stores them
   in the reviews.images column. A successful insert also broadcasts
   a {type:"new_review"} signal on "evora-admin" so the admin panel
   updates instantly (best-effort; the 20s poll is the fallback).
   The reviews table must exist in Supabase (run supabase/reviews.sql)
   — without it GET answers an empty list and POST answers a clean
   error, so the product page never breaks. Never 500s: every failure
   mode answers HTTP 200 JSON. */
import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";
import { broadcastRealtime } from "../../../lib/supabase-server";

export const dynamic = "force-dynamic";

var REVIEW_COLUMNS = "id,product_id,customer_name,email,rating,review,images,created_at";

export async function GET(req) {
  try {
    var params = new URL(req.url).searchParams;
    var productId = (params.get("product_id") || "").trim();
    if (!productId || !supabase) return NextResponse.json({ reviews: [] }, { status: 200 });
    var res = await supabase
      .from("reviews")
      .select(REVIEW_COLUMNS)
      .eq("product_id", productId)
      .order("created_at", { ascending: false })
      .range(0, 99);
    if (res.error || !res.data) return NextResponse.json({ reviews: [] }, { status: 200 });
    return NextResponse.json({ reviews: res.data }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ reviews: [] }, { status: 200 });
  }
}

export async function POST(req) {
  try {
    var body = await req.json().catch(function () {
      return null;
    });
    if (!body) return NextResponse.json({ saved: false, error: "Please fill in the review form and try again." }, { status: 200 });
    var productId = String(body.product_id || "").trim();
    var name = String(body.customer_name || "").trim();
    var email = String(body.email || "").trim();
    var review = String(body.review || "").trim();
    var rating = Number(body.rating);
    if (!productId) return NextResponse.json({ saved: false, error: "Please open a product first, then write your review." }, { status: 200 });
    if (name.length < 2) return NextResponse.json({ saved: false, error: "Please enter your name." }, { status: 200 });
    if (name.length > 120) return NextResponse.json({ saved: false, error: "Please keep your name under 120 characters." }, { status: 200 });
    if (email.length > 200) return NextResponse.json({ saved: false, error: "Please keep your email under 200 characters." }, { status: 200 });
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ saved: false, error: "Please choose a star rating from 1 to 5." }, { status: 200 });
    }
    if (review.length < 2) return NextResponse.json({ saved: false, error: "Please write your review." }, { status: 200 });
    if (review.length > 2000) return NextResponse.json({ saved: false, error: "Please keep your review under 2000 characters." }, { status: 200 });
    /* Photos are optional: an array of up to 3 public image URLs
       (uploaded first via POST /api/reviews/upload). Anything else is
       dropped, never blocks the review. */
    var images = [];
    if (Array.isArray(body.images)) {
      images = body.images
        .filter(function (u) {
          return typeof u === "string" && u.indexOf("http") === 0 && u.length <= 500;
        })
        .slice(0, 3);
    }
    if (!supabase) {
      return NextResponse.json({ saved: false, error: "Reviews are not set up yet — please try again later." }, { status: 200 });
    }
    var res = await supabase
      .from("reviews")
      .insert({ product_id: productId, customer_name: name, email: email || null, rating: rating, review: review, images: images })
      .select(REVIEW_COLUMNS)
      .single();
    if (res.error || !res.data) {
      return NextResponse.json({ saved: false, error: "Reviews are not set up yet — please run the reviews table query in Supabase first." }, { status: 200 });
    }
    /* Tell the admin panel instantly (best-effort, never blocks). */
    await broadcastRealtime("evora-admin", "admin", { type: "new_review", id: String(res.data.id || "") });
    return NextResponse.json({ saved: true, review: res.data }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ saved: false, error: "Could not save your review — please try again." }, { status: 200 });
  }
}
