"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface Listing {
  id: string;
  title: string;
  price: number;
  category: string;
  image_url: string;
  status?: string;
  listing_type?: string;
  seller_name?: string;
  seller_email?: string;
}

export default function SellerProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const sellerEmail = decodeURIComponent(id);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"active" | "history">("active");

  useEffect(() => {
    setLoading(true);
    setError("");
    fetch(`/api/products?status=all&sellerEmail=${encodeURIComponent(sellerEmail)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load seller listings.");
        setListings(Array.isArray(data) ? data : []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load seller."))
      .finally(() => setLoading(false));
  }, [sellerEmail]);

  if (loading) return <div className="p-10 text-center">Loading seller profile...</div>;
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>;

  const sellerName = listings[0]?.seller_name || "Campus Student";
  const activeItems = listings.filter((l) => l.status === "Available");
  const historyItems = listings.filter((l) => l.status !== "Available");
  const soldCount = listings.filter((l) => l.status === "Sold").length;
  const displayed = tab === "active" ? activeItems : historyItems;

  return (
    <main className="min-h-screen bg-[#faf9f5]">
      <Navbar />

      <section className="mx-auto max-w-5xl px-4 py-8">
        <Link href="/marketplace" className="text-xs font-semibold text-[#355c40] hover:underline">
          ← Back to Marketplace
        </Link>

        {/* Profile Card */}
        <div className="mt-4 rounded-3xl border border-[#e9eee6] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#355c40] text-2xl font-bold text-white">
              {sellerName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#284a32]">{sellerName}</h1>
              <p className="text-xs text-gray-500">✉️ {sellerEmail}</p>
            </div>
            <div className="ml-auto flex gap-2">
              <div className="rounded-xl bg-[#faf9f5] border p-2 text-center text-xs">
                <span className="block font-bold text-[#355c40]">{activeItems.length}</span>
                <span className="text-gray-400">Active</span>
              </div>
              <div className="rounded-xl bg-[#faf9f5] border p-2 text-center text-xs">
                <span className="block font-bold text-gray-700">{soldCount}</span>
                <span className="text-gray-400">Sold</span>
              </div>
            </div>
          </div>
        </div>

        {/* Listings Tabs */}
        <div className="mt-8 flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-lg font-bold text-[#284a32]">Listings by {sellerName}</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setTab("active")}
              className={`rounded-xl px-4 py-1.5 text-xs font-bold ${tab === "active" ? "bg-[#355c40] text-white" : "bg-white border"}`}
            >
              Active ({activeItems.length})
            </button>
            <button
              onClick={() => setTab("history")}
              className={`rounded-xl px-4 py-1.5 text-xs font-bold ${tab === "history" ? "bg-[#355c40] text-white" : "bg-white border"}`}
            >
              Listing History ({historyItems.length})
            </button>
          </div>
        </div>

        {displayed.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-[#e9eee6] bg-white p-8 text-center text-sm text-gray-500">
            {tab === "active" ? "No active listings right now." : "No past listings in history yet."}
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {displayed.map((item) => (
              <Link
                key={item.id}
                href={`/marketplace/${item.id}`}
                className="rounded-2xl border bg-white p-3 shadow-sm hover:shadow transition"
              >
                <div className="h-36 w-full bg-[#e9eee6] rounded-xl overflow-hidden">
                  {item.image_url ? <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-3xl">🛍️</div>}
                </div>
                <div className="mt-2">
                  <span className="text-[11px] font-bold text-[#355c40]">{item.status || "Available"}</span>
                  <h3 className="text-sm font-bold text-[#284a32] truncate">{item.title}</h3>
                  <p className="text-sm font-extrabold text-[#355c40]">
                    {item.listing_type === "Free" ? "FREE" : item.listing_type === "Exchange" ? "EXCHANGE" : `₹${item.price}`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
