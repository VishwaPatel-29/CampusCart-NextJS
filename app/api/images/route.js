import { NextResponse } from "next/server";

const IMAGES = {
  books: [
    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80",
    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&q=80",
  ],
  electronics: [
    "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&q=80",
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80",
  ],
  furniture: [
    "https://images.unsplash.com/photo-1580481077195-c22ae4534524?w=800&q=80",
    "https://images.unsplash.com/photo-1503602642458-232111445657?w=800&q=80",
  ],
  stationery: [
    "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=800&q=80",
  ],
  other: [
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
  ],
};

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("query") || "").toLowerCase();

    const apiKey = process.env.PEXELS_API_KEY;
    if (apiKey && apiKey !== "paste_your_api_key_here") {
      try {
        const res = await fetch(
          `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=6`,
          { headers: { Authorization: apiKey } }
        );
        if (res.ok) {
          const data = await res.json();
          if (data.photos?.length) {
            return NextResponse.json(
              data.photos.map((p) => ({
                id: p.id,
                alt: p.alt || query,
                image: p.src.large,
                thumbnail: p.src.medium,
              }))
            );
          }
        }
      } catch {
        // Fall back to curated images
      }
    }

    const key = Object.keys(IMAGES).find((k) => query.includes(k.slice(0, 4))) || "books";
    const photos = (IMAGES[key] || IMAGES.books).map((url, i) => ({
      id: i + 1,
      alt: query,
      image: url,
      thumbnail: url,
    }));

    return NextResponse.json(photos);
  } catch (error) {
    console.error("GET /api/images error:", error);
    return NextResponse.json({ message: "Unable to find images" }, { status: 500 });
  }
}
