"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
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

interface FavoriteRow {
  id: string;
  product_id: string;
}

const CATEGORIES = ["All", "Books", "Electronics", "Furniture", "Stationery", "Other"];
const CONDITIONS = ["All", "Brand New", "Like New", "Good", "Fair"];
const TYPES = ["All", "For Sale", "Free", "Exchange"];

function MarketplaceView() {
  const params = useSearchParams();

  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState(params.get("search") || "");
  const [category, setCategory] = useState(params.get("category") || "All");
  const [condition, setCondition] = useState("All");
  const [listingType, setListingType] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  // Favorites: map product_id -> favorite row id
  const [favs, setFavs] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    async function loadFavorites() {
      const userEmail = localStorage.getItem("campuscart_user_email") || "student@campus.edu";
      try {
        const res = await fetch(`/api/favorites?user_email=${encodeURIComponent(userEmail)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data)) {
          const map: Record<string, string> = {};
          data.forEach((f: FavoriteRow) => {
            map[f.product_id] = f.id;
          });
          setFavs(map);
        }
      } catch {
        if (active) setFavs({});
      }
    }
    loadFavorites();
    return () => {
      active = false;
    };
  }, []);

  async function toggleFav(productId: string, e: React.MouseEvent) {
    e.preventDefault();
    const userEmail = localStorage.getItem("campuscart_user_email") || "student@campus.edu";
    const existingFavId = favs[productId];

    try {
      if (existingFavId) {
        const res = await fetch(`/api/favorites/${existingFavId}`, { method: "DELETE" });
        if (res.ok) {
          setFavs((prev) => {
            const next = { ...prev };
            delete next[productId];
            return next;
          });
          window.dispatchEvent(new Event("favorites-updated"));
        } else {
          const errData = await res.json().catch(() => ({}));
          setError(errData.message || "Failed to remove favorite.");
        }
      } else {
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_id: productId, user_email: userEmail }),
        });
        const data = await res.json().catch(() => ({}));
        if ((res.ok || res.status === 409) && data.favorite?.id) {
          setFavs((prev) => ({ ...prev, [productId]: data.favorite.id }));
          window.dispatchEvent(new Event("favorites-updated"));
        } else {
          setError(data.message || "Failed to save favorite.");
        }
      }
    } catch {
      setError("Connection error while updating favorite.");
    }
  }

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const q = new URLSearchParams();
      if (search.trim()) q.append("search", search.trim());
      if (category !== "All") q.append("category", category);
      if (condition !== "All") q.append("condition", condition);
      if (listingType !== "All") q.append("listingType", listingType);
      if (minPrice) q.append("minPrice", minPrice);
      if (maxPrice) q.append("maxPrice", maxPrice);
      q.append("sort", sort);

      const res = await fetch(`/api/products?${q.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to load marketplace items");
      }
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setItems([]);
      setError(err instanceof Error ? err.message : "Failed to load marketplace items");
    } finally {
      setLoading(false);
    }
  }, [search, category, condition, listingType, minPrice, maxPrice, sort]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  function resetFilters() {
    setSearch("");
    setCategory("All");
    setCondition("All");
    setListingType("All");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
  }

  return (
    <main className="min-h-screen bg-[#faf9f5]">
      <Navbar />

      <section className="mx-auto max-w-7xl px-4 py-8">
        {/* Title */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#e9eee6] pb-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-[#284a32]">Campus Marketplace</h1>
            <p className="text-sm text-gray-600">Find books, electronics and items from students.</p>
          </div>
          <Link href="/sell" className="rounded-xl bg-[#355c40] px-4 py-2 text-sm font-semibold text-white hover:bg-[#284a32]">
            + Post Listing
          </Link>
        </div>

        {/* Search & Sort */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm md:flex-row">
          <input
            type="text"
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 rounded-xl border border-gray-200 px-4 py-2 text-sm outline-none focus:border-[#355c40]"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        {/* Categories Pills */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                category === c ? "bg-[#355c40] text-white" : "bg-white border border-[#e9eee6] text-gray-700"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Secondary Filters */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 md:flex">
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 outline-none"
          >
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>Condition: {c}</option>
            ))}
          </select>

          <select
            value={listingType}
            onChange={(e) => setListingType(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 outline-none"
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>Type: {t}</option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Min ₹"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
          />

          <input
            type="number"
            placeholder="Max ₹"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
          />

          <button
            onClick={resetFilters}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            Reset
          </button>
        </div>

        {/* Items Grid */}
        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="mt-10 text-center text-sm text-gray-500">Loading marketplace items...</p>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-10 text-center border border-[#e9eee6]">
            <p className="text-base font-bold text-gray-700">No items match your filters</p>
            <button onClick={resetFilters} className="mt-3 text-xs font-semibold text-[#355c40] underline">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => {
              const isFav = Boolean(favs[item.id]);
              return (
                <Link
                  key={item.id}
                  href={`/marketplace/${item.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e9eee6] bg-white shadow-sm hover:shadow-md transition"
                >
                  <div className="relative h-44 w-full bg-[#e9eee6]">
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
                    <button
                      type="button"
                      onClick={(e) => toggleFav(item.id, e)}
                      className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow text-sm"
                    >
                      {isFav ? "❤️" : "🤍"}
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <span className="text-xs text-gray-500">{item.category} • {item.condition}</span>
                    <h3 className="mt-1 text-sm font-bold text-[#284a32] truncate">{item.title}</h3>
                    <p className="mt-1 text-xs text-gray-500 line-clamp-2">{item.description}</p>
                    <p className="mt-auto pt-3 text-base font-extrabold text-[#355c40]">
                      {item.listing_type === "Free" ? "FREE" : item.listing_type === "Exchange" ? "EXCHANGE" : `₹${item.price}`}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default function Marketplace() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <MarketplaceView />
    </Suspense>
  );
}
