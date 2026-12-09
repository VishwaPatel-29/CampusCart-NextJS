"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function SellPage() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "Books",
    condition: "Good",
    image: "",
    listingType: "For Sale",
    sellerName: "Campus Student",
    sellerEmail: "student@campus.edu",
  });

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [createdId, setCreatedId] = useState("");
  const [suggestions, setSuggestions] = useState<Array<{ id: number; image: string; thumbnail: string }>>([]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "listingType" && (value === "Free" || value === "Exchange") ? { price: "0" } : {}),
    }));
  }

  async function handleSuggestPhotos() {
    const query = form.title.trim() || form.category;
    try {
      const res = await fetch(`/api/images?query=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (Array.isArray(data)) setSuggestions(data);
    } catch {}
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    setIsError(false);
    setCreatedId("");

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          price: Number(form.price) || 0,
          category: form.category,
          condition: form.condition,
          image_url: form.image,
          listing_type: form.listingType,
          seller_name: form.sellerName,
          seller_email: form.sellerEmail,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setMsg("Item listed successfully!");
        setCreatedId(data.product?.id || "");
        setForm({ ...form, title: "", description: "", price: "", image: "" });
        setSuggestions([]);
      } else {
        setIsError(true);
        setMsg(data.message || "Failed to list item.");
      }
    } catch {
      setIsError(true);
      setMsg("Connection error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf9f5]">
      <Navbar />

      <section className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-3xl border border-[#e9eee6] bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-[#284a32]">List an Item for Sale</h1>
          <p className="text-xs text-gray-500 mt-1">Share your unused essentials with students on campus.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700">Item Title *</label>
              <input
                type="text"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Engineering Mathematics Book"
                className="mt-1 w-full rounded-xl border p-2.5 text-sm outline-none focus:border-[#355c40]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700">Description *</label>
              <textarea
                name="description"
                required
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="Item condition, notes, campus meetup spot..."
                className="mt-1 w-full rounded-xl border p-2.5 text-sm outline-none focus:border-[#355c40]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Type</label>
                <select name="listingType" value={form.listingType} onChange={handleChange} className="mt-1 w-full rounded-xl border p-2 text-xs">
                  <option value="For Sale">For Sale</option>
                  <option value="Free">Free</option>
                  <option value="Exchange">Exchange</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700">Category</label>
                <select name="category" value={form.category} onChange={handleChange} className="mt-1 w-full rounded-xl border p-2 text-xs">
                  <option value="Books">Books</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Stationery">Stationery</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700">Condition</label>
                <select name="condition" value={form.condition} onChange={handleChange} className="mt-1 w-full rounded-xl border p-2 text-xs">
                  <option value="Brand New">Brand New</option>
                  <option value="Like New">Like New</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700">Price (₹)</label>
              <input
                type="number"
                name="price"
                min="0"
                disabled={form.listingType !== "For Sale"}
                required={form.listingType === "For Sale"}
                value={form.price}
                onChange={handleChange}
                placeholder="Enter price in INR"
                className="mt-1 w-full rounded-xl border p-2 text-sm outline-none disabled:bg-gray-100"
              />
            </div>

            <div>
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-gray-700">Product Image URL</label>
                <button type="button" onClick={handleSuggestPhotos} className="text-xs font-bold text-[#355c40] underline">
                  ⚡ Suggest Photos
                </button>
              </div>
              <input
                type="url"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="Paste URL or click a suggestion below"
                className="mt-1 w-full rounded-xl border p-2 text-sm outline-none"
              />

              {suggestions.length > 0 && (
                <div className="mt-2 flex gap-2 overflow-x-auto p-2 bg-[#faf9f5] rounded-xl border">
                  {suggestions.map((s) => (
                    <img
                      key={s.id}
                      src={s.thumbnail}
                      alt="Suggestion"
                      onClick={() => setForm({ ...form, image: s.image })}
                      className="h-14 w-14 rounded-lg object-cover cursor-pointer hover:scale-105 transition"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <p className="text-xs font-bold text-gray-500 mb-2">SELLER INFO</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <input type="text" name="sellerName" value={form.sellerName} onChange={handleChange} placeholder="Your Name" className="border p-2 rounded-lg" />
                <input type="email" name="sellerEmail" value={form.sellerEmail} onChange={handleChange} placeholder="Campus Email" className="border p-2 rounded-lg" />
              </div>
            </div>

            {msg && (
              <div className={`rounded-xl p-3 text-center text-xs font-bold ${isError ? "bg-red-50 text-red-700 border border-red-200" : "bg-[#e9eee6] text-[#284a32]"}`}>
                <p>{msg}</p>
                {createdId && (
                  <Link href={`/marketplace/${createdId}`} className="mt-2 inline-block text-[#355c40] underline">
                    View Your Listing →
                  </Link>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#355c40] py-3 text-sm font-bold text-white hover:bg-[#284a32] disabled:opacity-50"
            >
              {loading ? "Listing..." : "Post Listing Now"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
