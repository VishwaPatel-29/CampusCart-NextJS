import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

const VALID_LISTING_TYPES = ["For Sale", "Free", "Exchange"];
const VALID_STATUSES = ["Available", "Reserved", "Sold"];

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// GET /api/products - Search, filter, and sort products
export async function GET(req) {
  try {
    const supabase = getSupabase();
    const { searchParams } = new URL(req.url);

    const search = (searchParams.get("search") || searchParams.get("q") || "").trim();
    const category = searchParams.get("category");
    const condition = searchParams.get("condition");
    const listingType = searchParams.get("listingType");
    const status = searchParams.get("status");
    const sellerEmail = searchParams.get("sellerEmail") || searchParams.get("seller");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") || "newest";
    const limit = searchParams.get("limit");

    let query = supabase.from("products").select("*");

    // Show only Available products in the main marketplace unless status=all or a specific status is passed
    if (!status) {
      query = query.eq("status", "Available");
    } else if (status.toLowerCase() !== "all") {
      if (!VALID_STATUSES.includes(status)) {
        return NextResponse.json({ message: "Invalid status filter" }, { status: 400 });
      }
      query = query.eq("status", status);
    }

    if (search) {
      const safeSearch = search.replace(/[(),]/g, " ").trim();
      if (safeSearch) {
        query = query.or(`title.ilike.%${safeSearch}%,description.ilike.%${safeSearch}%`);
      }
    }

    if (category && category !== "All") {
      query = query.eq("category", category);
    }

    if (condition && condition !== "All") {
      query = query.eq("condition", condition);
    }

    if (listingType && listingType !== "All") {
      query = query.eq("listing_type", listingType);
    }

    if (sellerEmail) {
      query = query.ilike("seller_email", sellerEmail.trim());
    }

    if (minPrice !== null && minPrice !== "") {
      const min = Number(minPrice);
      if (Number.isNaN(min) || min < 0) {
        return NextResponse.json({ message: "Invalid minPrice" }, { status: 400 });
      }
      query = query.gte("price", min);
    }

    if (maxPrice !== null && maxPrice !== "") {
      const max = Number(maxPrice);
      if (Number.isNaN(max) || max < 0) {
        return NextResponse.json({ message: "Invalid maxPrice" }, { status: 400 });
      }
      query = query.lte("price", max);
    }

    if (sort === "price-asc" || sort === "lowest") {
      query = query.order("price", { ascending: true });
    } else if (sort === "price-desc" || sort === "highest") {
      query = query.order("price", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    if (limit) {
      const parsedLimit = Number(limit);
      if (Number.isInteger(parsedLimit) && parsedLimit > 0) {
        query = query.limit(parsedLimit);
      }
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json(data || []);
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ message: error.message || "Failed to fetch products" }, { status: 500 });
  }
}

// POST /api/products - Create a new product listing
export async function POST(req) {
  try {
    const supabase = getSupabase();
    const body = await req.json();

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const condition = typeof body.condition === "string" ? body.condition.trim() : "";
    const imageUrl = typeof (body.image_url ?? body.image) === "string" ? (body.image_url ?? body.image).trim() : "";
    const listingType = (body.listing_type || body.listingType || "For Sale").trim();
    const sellerName = typeof (body.seller_name ?? body.sellerName) === "string"
      ? (body.seller_name ?? body.sellerName).trim()
      : "";
    const sellerEmail = typeof (body.seller_email ?? body.sellerEmail) === "string"
      ? (body.seller_email ?? body.sellerEmail).trim().toLowerCase()
      : "";

    if (!title || !description || !category || !condition) {
      return NextResponse.json(
        { message: "Title, description, category, and condition are required" },
        { status: 400 }
      );
    }

    if (!VALID_LISTING_TYPES.includes(listingType)) {
      return NextResponse.json(
        { message: "listing_type must be For Sale, Free, or Exchange" },
        { status: 400 }
      );
    }

    if (!sellerName || !isValidEmail(sellerEmail)) {
      return NextResponse.json(
        { message: "Valid seller name and seller email are required" },
        { status: 400 }
      );
    }

    let price = 0;
    if (listingType === "For Sale") {
      if (body.price === undefined || body.price === null || body.price === "") {
        return NextResponse.json({ message: "Price is required for For Sale listings" }, { status: 400 });
      }
      price = Number(body.price);
      if (Number.isNaN(price) || price < 0) {
        return NextResponse.json({ message: "Price must be a non-negative number" }, { status: 400 });
      }
    }

    const { data: product, error } = await supabase
      .from("products")
      .insert({
        title,
        description,
        price,
        category,
        condition,
        image_url: imageUrl,
        listing_type: listingType,
        status: "Available",
        seller_name: sellerName,
        seller_email: sellerEmail,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Product created successfully", product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ message: error.message || "Failed to create product" }, { status: 500 });
  }
}
