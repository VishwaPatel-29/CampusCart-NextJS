import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidUuid(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

// GET /api/favorites?user_email=... - Fetch user's favorite products
export async function GET(req) {
  try {
    const supabase = getSupabase();
    const { searchParams } = new URL(req.url);
    const userEmail = (searchParams.get("user_email") || searchParams.get("userEmail") || "").trim().toLowerCase();

    if (!isValidEmail(userEmail)) {
      return NextResponse.json({ message: "Valid user_email query parameter is required" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("favorites")
      .select("id, product_id, user_email, created_at, products(*)")
      .eq("user_email", userEmail)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    const favorites = (data || []).filter((fav) => fav.products !== null);
    return NextResponse.json(favorites);
  } catch (error) {
    console.error("GET /api/favorites error:", error);
    return NextResponse.json({ message: error.message || "Failed to fetch favorites" }, { status: 500 });
  }
}

// POST /api/favorites - Add a product to favorites
export async function POST(req) {
  try {
    const supabase = getSupabase();
    const body = await req.json();

    const productId = (body.product_id || body.productId || "").trim();
    const userEmail = typeof (body.user_email ?? body.userEmail) === "string"
      ? (body.user_email ?? body.userEmail).trim().toLowerCase()
      : "";

    if (!isValidUuid(productId) || !isValidEmail(userEmail)) {
      return NextResponse.json(
        { message: "Valid product_id and user_email are required" },
        { status: 400 }
      );
    }

    const { data: product, error: productError } = await supabase
      .from("products")
      .select("id")
      .eq("id", productId)
      .maybeSingle();

    if (productError) {
      return NextResponse.json({ message: productError.message }, { status: 500 });
    }
    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    const { data: existing } = await supabase
      .from("favorites")
      .select("*")
      .eq("product_id", productId)
      .eq("user_email", userEmail)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { message: "Product is already in favorites", favorite: existing },
        { status: 409 }
      );
    }

    const { data: favorite, error } = await supabase
      .from("favorites")
      .insert({
        product_id: productId,
        user_email: userEmail,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Added to favorites", favorite }, { status: 201 });
  } catch (error) {
    console.error("POST /api/favorites error:", error);
    return NextResponse.json({ message: error.message || "Failed to add favorite" }, { status: 500 });
  }
}
