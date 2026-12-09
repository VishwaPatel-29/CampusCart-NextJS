"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: string;
  image_url: string;
  listing_type?: string;
  status?: string;
}

interface FavoriteItem {
  id: string;
  product_id: string;
  products: Listing;
}

export default function Favorites() {
  const [items, setItems] = useState<Array<{ favoriteId: string; product: Listing }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const userEmail = localStorage.getItem("campuscart_user_email") || "student@campus.edu";
        const res = await fetch(`/api/favorites?user_email=${encodeURIComponent(userEmail)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load favorites");

        if (active && Array.isArray(data)) {
          setItems(
            data
              .filter((f: FavoriteItem) => Boolean(f.products))
              .map((f: FavoriteItem) => ({ favoriteId: f.id, product: f.products }))
          );
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Could not load saved items.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function removeFav(favoriteId: string) {
    try {
      const res = await fetch(`/api/favorites/${favoriteId}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.favoriteId !== favoriteId));
        window.dispatchEvent(new Event("favorites-updated"));
      } else {
        setError("Failed to remove item from favorites.");
      }
    } catch {
      setError("Connection error while removing favorite.");
    }
  }

  return (
    <main className="min-h-screen bg-[#faf9f5]">
      <Navbar />

      <section className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-extrabold text-[#284a32]">Saved Favorites</h1>
        <p className="text-sm text-gray-600 mt-1">Bookmarked items you want to keep an eye on.</p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="mt-8 text-center text-sm text-gray-500">Loading saved items...</p>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center border border-[#e9eee6]">
            <p className="text-sm font-semibold text-gray-700">No favorite items saved yet.</p>
            <Link href="/marketplace" className="mt-3 inline-block rounded-xl bg-[#355c40] px-4 py-2 text-xs font-bold text-white">
              Explore Marketplace
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
            {items.map(({ favoriteId, product: item }) => (
              <div key={favoriteId} className="relative flex flex-col rounded-2xl border border-[#e9eee6] bg-white overflow-hidden shadow-sm">
                <Link href={`/marketplace/${item.id}`}>
                  <div className="relative h-40 w-full bg-[#e9eee6]">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-3xl">🛍️</div>
                    )}
                    {item.status && item.status !== "Available" && (
                      <span className={`absolute top-2 left-2 rounded px-2 py-0.5 text-xs font-bold text-white ${item.status === "Sold" ? "bg-red-600" : "bg-amber-600"}`}>
                        {item.status}
                      </span>
                    )}
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => removeFav(favoriteId)}
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-xs font-bold text-red-500 shadow"
                >
                  ✕
                </button>

                <div className="flex flex-1 flex-col p-4">
                  <span className="text-xs text-gray-500">{item.category} • {item.condition}</span>
                  <Link href={`/marketplace/${item.id}`}>
                    <h3 className="mt-1 text-sm font-bold text-[#284a32] truncate hover:underline">{item.title}</h3>
                  </Link>
                  <p className="mt-auto pt-2 text-base font-extrabold text-[#355c40]">
                    {item.listing_type === "Free" ? "FREE" : item.listing_type === "Exchange" ? "EXCHANGE" : `₹${item.price}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
