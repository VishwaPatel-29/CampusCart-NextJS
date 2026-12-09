import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

const VALID_LISTING_TYPES = ["For Sale", "Free", "Exchange"];
const VALID_STATUSES = ["Available", "Reserved", "Sold"];

function isValidUuid(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

// GET /api/products/[id] - Fetch a single product and similar items
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ message: "Invalid product ID" }, { status: 400 });
    }

    const supabase = getSupabase();
    const { data: product, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    const { data: similar } = await supabase
      .from("products")
      .select("*")
      .eq("category", product.category)
      .eq("status", "Available")
      .neq("id", product.id)
      .order("created_at", { ascending: false })
      .limit(4);

    return NextResponse.json({ ...product, similar: similar || [] });
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json({ message: error.message || "Failed to fetch product" }, { status: 500 });
  }
}

// PUT /api/products/[id] - Update product details or status
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ message: "Invalid product ID" }, { status: 400 });
    }

    const body = await req.json();
    const updates = {};

    if (typeof body.title === "string") {
      if (!body.title.trim()) {
        return NextResponse.json({ message: "Title cannot be empty" }, { status: 400 });
      }
      updates.title = body.title.trim();
    }

    if (typeof body.description === "string") {
      if (!body.description.trim()) {
        return NextResponse.json({ message: "Description cannot be empty" }, { status: 400 });
      }
      updates.description = body.description.trim();
    }

    if (typeof body.category === "string" && body.category.trim()) {
      updates.category = body.category.trim();
    }

    if (typeof body.condition === "string" && body.condition.trim()) {
      updates.condition = body.condition.trim();
    }

    if (body.image_url !== undefined || body.image !== undefined) {
      updates.image_url = String(body.image_url ?? body.image ?? "").trim();
    }

    const incomingType = body.listing_type ?? body.listingType;
    if (incomingType !== undefined) {
      if (!VALID_LISTING_TYPES.includes(incomingType)) {
        return NextResponse.json(
          { message: "listing_type must be For Sale, Free, or Exchange" },
          { status: 400 }
        );
      }
      updates.listing_type = incomingType;
      if (incomingType === "Free" || incomingType === "Exchange") {
        updates.price = 0;
      }
    }

    if (body.price !== undefined && updates.listing_type !== "Free" && updates.listing_type !== "Exchange") {
      const price = Number(body.price);
      if (Number.isNaN(price) || price < 0) {
        return NextResponse.json({ message: "Price must be a non-negative number" }, { status: 400 });
      }
      updates.price = price;
    }

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json(
          { message: "status must be Available, Reserved, or Sold" },
          { status: 400 }
        );
      }
      updates.status = body.status;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ message: "No valid fields to update" }, { status: 400 });
    }

    const supabase = getSupabase();
    const { data: product, error } = await supabase
      .from("products")
      .update(updates)
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Product updated", product });
  } catch (error) {
    console.error("PUT /api/products/[id] error:", error);
    return NextResponse.json({ message: error.message || "Failed to update product" }, { status: 500 });
  }
}

// DELETE /api/products/[id] - Delete a product listing
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ message: "Invalid product ID" }, { status: 400 });
    }

    const supabase = getSupabase();
    const { data: product, error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Product deleted" });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json({ message: error.message || "Failed to delete product" }, { status: 500 });
  }
}
