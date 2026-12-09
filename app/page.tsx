"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
}

const CATEGORIES = [
  { name: "Books", icon: "📚", desc: "Textbooks & notes" },
  { name: "Electronics", icon: "💻", desc: "Laptops & tech" },
  { name: "Furniture", icon: "🪑", desc: "Desks & chairs" },
  { name: "Stationery", icon: "✏️", desc: "Drafters & calculators" },
  { name: "Other", icon: "🎒", desc: "Cycles & gear" },
];

export default function Home() {
  const router = useRouter();
  const [recentListings, setRecentListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/products?limit=4")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load items");
        if (Array.isArray(data)) setRecentListings(data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load recent items"))
      .finally(() => setLoading(false));
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) router.push(`/marketplace?search=${encodeURIComponent(query.trim())}`);
    else router.push("/marketplace");
  }

  return (
    <main className="min-h-screen bg-[#faf9f5]">
      <Navbar />

      {/* Hero Section */}
      <section className="px-6 py-16 text-center md:py-24">
        <div className="mx-auto max-w-4xl">
          <span className="rounded-full border border-[#355c40]/20 bg-white px-4 py-1 text-xs font-semibold text-[#355c40]">
            🎓 Student Marketplace
          </span>

          <h1 className="mt-5 text-4xl font-extrabold text-[#284a32] sm:text-6xl">
            CampusCart
          </h1>

          <p className="mt-2 text-xl font-medium text-[#355c40]">
            Your Campus. Your Marketplace.
          </p>

          <p className="mx-auto mt-3 max-w-xl text-sm text-gray-600 sm:text-base">
            Buy, sell, and exchange textbooks, electronics, and dorm essentials with verified students on campus.
          </p>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="mx-auto mt-8 flex max-w-md items-center rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
            <input
              type="text"
              placeholder="Search books, calculators, desks..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent px-3 py-2 text-sm outline-none"
            />
            <button type="submit" className="rounded-xl bg-[#355c40] px-5 py-2 text-sm font-semibold text-white hover:bg-[#284a32]">
              Search
            </button>
          </form>

          <div className="mt-6 flex justify-center gap-3">
            <Link href="/marketplace" className="rounded-xl bg-[#355c40] px-6 py-3 text-sm font-semibold text-white hover:bg-[#284a32]">
              Explore Marketplace →
            </Link>
            <Link href="/sell" className="rounded-xl border border-[#355c40] bg-white px-6 py-3 text-sm font-semibold text-[#355c40] hover:bg-[#e9eee6]">
              + Sell Item
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="text-xl font-bold text-[#284a32]">Popular Categories</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/marketplace?category=${cat.name}`}
              className="flex flex-col items-center rounded-2xl border border-[#e9eee6] bg-white p-5 text-center shadow-sm hover:-translate-y-1 transition"
            >
              <span className="text-3xl">{cat.icon}</span>
              <span className="mt-2 text-sm font-bold text-[#284a32]">{cat.name}</span>
              <span className="text-xs text-gray-500">{cat.desc}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Listings */}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#284a32]">Recent Campus Finds</h2>
          <Link href="/marketplace" className="text-xs font-semibold text-[#355c40] hover:underline">
            View all →
          </Link>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-gray-500">Loading recent items...</p>
        ) : error ? (
          <div className="mt-4 rounded-2xl bg-white p-8 text-center border border-red-200">
            <p className="text-sm font-semibold text-red-600">{error}</p>
          </div>
        ) : recentListings.length === 0 ? (
          <div className="mt-4 rounded-2xl bg-white p-8 text-center border border-[#e9eee6]">
            <p className="text-sm font-semibold text-gray-700">No items listed yet.</p>
            <Link href="/sell" className="mt-2 inline-block text-xs font-bold text-[#355c40] underline">
              Be the first to list!
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
            {recentListings.map((item) => (
              <Link
                key={item.id}
                href={`/marketplace/${item.id}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#e9eee6] bg-white shadow-sm hover:shadow-md transition"
              >
                <div className="h-40 w-full bg-[#e9eee6]">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-3xl">🛍️</div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-[11px] font-bold text-[#355c40]">{item.category}</span>
                  <h3 className="mt-1 text-sm font-bold text-[#284a32] truncate">{item.title}</h3>
                  <p className="mt-auto pt-2 text-base font-extrabold text-[#355c40]">
                    {item.listing_type === "Free" ? "FREE" : item.listing_type === "Exchange" ? "EXCHANGE" : `₹${item.price}`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* How it Works */}
      <section className="border-t border-[#e9eee6] bg-white py-12">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 className="text-xl font-bold text-[#284a32]">How CampusCart Works</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            <div className="rounded-xl bg-[#faf9f5] p-5">
              <span className="text-2xl">📸</span>
              <h3 className="mt-2 text-sm font-bold text-[#284a32]">1. List an Item</h3>
              <p className="mt-1 text-xs text-gray-600">Snap a photo and set your price.</p>
            </div>
            <div className="rounded-xl bg-[#faf9f5] p-5">
              <span className="text-2xl">💬</span>
              <h3 className="mt-2 text-sm font-bold text-[#284a32]">2. Connect & Offer</h3>
              <p className="mt-1 text-xs text-gray-600">Students send enquiries and offers.</p>
            </div>
            <div className="rounded-xl bg-[#faf9f5] p-5">
              <span className="text-2xl">🤝</span>
              <h3 className="mt-2 text-sm font-bold text-[#284a32]">3. Meet on Campus</h3>
              <p className="mt-1 text-xs text-gray-600">Meet safely in the library or cafeteria.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e9eee6] py-6 text-center text-xs text-gray-500">
        CampusCart – Your Campus. Your Marketplace.
      </footer>
    </main>
  );
}
