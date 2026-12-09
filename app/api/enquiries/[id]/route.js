import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

const VALID_STATUSES = ["Pending", "Accepted", "Rejected"];

function isValidUuid(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

// PUT /api/enquiries/[id] - Accept or reject an enquiry
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ message: "Invalid enquiry ID" }, { status: 400 });
    }

    const body = await req.json();
    const status = typeof body.status === "string" ? body.status.trim() : "";

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { message: "status must be Pending, Accepted, or Rejected" },
        { status: 400 }
      );
    }

    const supabase = getSupabase();
    const { data: enquiry, error } = await supabase
      .from("enquiries")
      .update({ status })
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    if (!enquiry) {
      return NextResponse.json({ message: "Enquiry not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Enquiry updated", enquiry });
  } catch (error) {
    console.error("PUT /api/enquiries/[id] error:", error);
    return NextResponse.json({ message: error.message || "Failed to update enquiry" }, { status: 500 });
  }
}
