"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "Books",
    condition: "Good",
    image_url: "",
    listing_type: "For Sale",
    status: "Available",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${encodeURIComponent(id)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load listing");
        setForm({
          title: data.title || "",
          description: data.description || "",
          price: String(data.price ?? ""),
          category: data.category || "Books",
          condition: data.condition || "Good",
          image_url: data.image_url || "",
          listing_type: data.listing_type || "For Sale",
          status: data.status || "Available",
        });
      })
      .catch((err) => {
        setIsError(true);
        setMsg(err instanceof Error ? err.message : "Could not load listing.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setIsError(false);

    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, price: Number(form.price) || 0 }),
      });
      const data = await res.json();

      if (res.ok) {
        setMsg("Saved successfully!");
        setTimeout(() => router.push(`/marketplace/${id}`), 1000);
      } else {
        setIsError(true);
        setMsg(data.message || "Failed to save.");
        setSaving(false);
      }
    } catch {
      setIsError(true);
      setMsg("Connection error while saving.");
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this listing?")) return;
    const res = await fetch(`/api/products/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) router.push("/marketplace");
    else {
      setIsError(true);
      setMsg("Failed to delete listing.");
    }
  }

  if (loading) return <div className="p-10 text-center">Loading...</div>;

  return (
    <main className="min-h-screen bg-[#faf9f5]">
      <Navbar />

      <section className="mx-auto max-w-xl px-4 py-8">
        <div className="flex items-center justify-between">
          <Link href={`/marketplace/${id}`} className="text-xs font-semibold text-[#355c40]">
            ← Cancel
          </Link>
          <button onClick={handleDelete} className="text-xs font-bold text-red-600">
            🗑️ Delete
          </button>
        </div>

        <div className="mt-4 rounded-3xl border border-[#e9eee6] bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-[#284a32]">Edit Listing</h1>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700">Title</label>
              <input
                type="text"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border p-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700">Description</label>
              <textarea
                name="description"
                required
                rows={3}
                value={form.description}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border p-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-xl border p-2 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700">Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-xl border p-2 text-sm"
                >
                  <option value="Available">Available</option>
                  <option value="Reserved">Reserved</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-xl border p-2 text-sm"
                >
                  <option value="Books">Books</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Stationery">Stationery</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700">Condition</label>
                <select
                  name="condition"
                  value={form.condition}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-xl border p-2 text-sm"
                >
                  <option value="Brand New">Brand New</option>
                  <option value="Like New">Like New</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700">Image URL</label>
              <input
                type="url"
                name="image_url"
                value={form.image_url}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border p-2 text-sm"
              />
            </div>

            {msg && (
              <p className={`text-xs font-bold text-center ${isError ? "text-red-600" : "text-[#355c40]"}`}>
                {msg}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-[#355c40] py-3 text-sm font-bold text-white hover:bg-[#284a32]"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
