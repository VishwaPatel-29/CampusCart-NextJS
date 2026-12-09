import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

function isValidUuid(value) {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

// DELETE /api/favorites/[id] - Remove a favorite by its favorite ID
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    if (!isValidUuid(id)) {
      return NextResponse.json({ message: "Invalid favorite ID" }, { status: 400 });
    }

    const supabase = getSupabase();
    const { data: deleted, error } = await supabase
      .from("favorites")
      .delete()
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    if (!deleted) {
      return NextResponse.json({ message: "Favorite not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Removed from favorites" });
  } catch (error) {
    console.error("DELETE /api/favorites/[id] error:", error);
    return NextResponse.json({ message: error.message || "Failed to remove favorite" }, { status: 500 });
  }
}
