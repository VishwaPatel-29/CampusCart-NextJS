import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidUuid(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

// GET /api/enquiries - Fetch enquiries and offers
export async function GET(req) {
  try {
    const supabase = getSupabase();
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId") || searchParams.get("product_id");
    const status = searchParams.get("status");

    let query = supabase
      .from("enquiries")
      .select("*, products(id, title, price, status, seller_name, seller_email)")
      .order("created_at", { ascending: false });

    if (productId) {
      query = query.eq("product_id", productId);
    }

    if (status && status !== "All") {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json(data || []);
  } catch (error) {
    console.error("GET /api/enquiries error:", error);
    return NextResponse.json({ message: error.message || "Failed to fetch enquiries" }, { status: 500 });
  }
}

// POST /api/enquiries - Submit an enquiry or price offer
export async function POST(req) {
  try {
    const supabase = getSupabase();
    const body = await req.json();

    const productId = (body.product_id || body.productId || "").trim();
    const buyerName = typeof (body.buyer_name ?? body.buyerName) === "string"
      ? (body.buyer_name ?? body.buyerName).trim()
      : "";
    const buyerEmail = typeof (body.buyer_email ?? body.buyerEmail) === "string"
      ? (body.buyer_email ?? body.buyerEmail).trim().toLowerCase()
      : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const rawOffer = body.offer_price ?? body.offerPrice;

    if (!isValidUuid(productId)) {
      return NextResponse.json({ message: "Valid product_id is required" }, { status: 400 });
    }

    if (!buyerName || !isValidEmail(buyerEmail) || !message) {
      return NextResponse.json(
        { message: "Buyer name, valid email, and message are required" },
        { status: 400 }
      );
    }

    let offerPrice = null;
    if (rawOffer !== undefined && rawOffer !== null && rawOffer !== "") {
      const parsed = Number(rawOffer);
      if (Number.isNaN(parsed) || parsed <= 0) {
        return NextResponse.json({ message: "offer_price must be a positive number" }, { status: 400 });
      }
      offerPrice = parsed;
    }

    const { data: product, error: productError } = await supabase
      .from("products")
      .select("id, seller_email, status")
      .eq("id", productId)
      .maybeSingle();

    if (productError) {
      return NextResponse.json({ message: productError.message }, { status: 500 });
    }
    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    if (product.status === "Sold") {
      return NextResponse.json({ message: "This product is already sold" }, { status: 400 });
    }

    if (product.seller_email.toLowerCase() === buyerEmail) {
      return NextResponse.json(
        { message: "You cannot send an enquiry to your own listing" },
        { status: 400 }
      );
    }

    const { data: enquiry, error } = await supabase
      .from("enquiries")
      .insert({
        product_id: productId,
        buyer_name: buyerName,
        buyer_email: buyerEmail,
        message,
        offer_price: offerPrice,
        status: "Pending",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { message: offerPrice ? "Offer submitted successfully" : "Enquiry sent successfully", enquiry },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/enquiries error:", error);
    return NextResponse.json({ message: error.message || "Failed to submit enquiry" }, { status: 500 });
  }
}
