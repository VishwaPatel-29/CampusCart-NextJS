"use client";

import { useEffect, useState, use } from "react";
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
  status?: string;
  seller_name?: string;
  seller_email?: string;
  similar?: Listing[];
}

export default function ProductDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [item, setItem] = useState<Listing | null>(null);
  const [similar, setSimilar] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [favoriteId, setFavoriteId] = useState<string | null>(null);

  // Modal State
  const [modal, setModal] = useState<"contact" | "offer" | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const userEmail = localStorage.getItem("campuscart_user_email") || "student@campus.edu";
        const [productRes, favRes] = await Promise.all([
          fetch(`/api/products/${encodeURIComponent(id)}`),
          fetch(`/api/favorites?user_email=${encodeURIComponent(userEmail)}`).catch(() => null),
        ]);

        if (!productRes.ok) {
          const errData = await productRes.json().catch(() => ({}));
          if (active) setError(errData.message || "Item not found.");
          return;
        }

        const data = await productRes.json();
        if (!active) return;

        setItem(data);
        setSimilar(Array.isArray(data.similar) ? data.similar : []);

        if (favRes && favRes.ok) {
          const favList = await favRes.json();
          if (active && Array.isArray(favList)) {
            const match = favList.find((f: { id: string; product_id: string }) => f.product_id === id);
            setFavoriteId(match ? match.id : null);
          }
        }
      } catch {
        if (active) setError("Failed to load product details.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function toggleFav() {
    const userEmail = localStorage.getItem("campuscart_user_email") || "student@campus.edu";
    try {
      if (favoriteId) {
        const res = await fetch(`/api/favorites/${favoriteId}`, { method: "DELETE" });
        if (res.ok) {
          setFavoriteId(null);
          window.dispatchEvent(new Event("favorites-updated"));
        }
      } else {
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_id: id, user_email: userEmail }),
        });
        const data = await res.json().catch(() => ({}));
        if ((res.ok || res.status === 409) && data.favorite?.id) {
          setFavoriteId(data.favorite.id);
          window.dispatchEvent(new Event("favorites-updated"));
        }
      }
    } catch {
      setStatusMessage("Error updating favorite.");
    }
  }

  async function handleSendEnquiry(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;
    setSubmitting(true);
    setFeedback("");
    setFeedbackError(false);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: item.id,
          buyer_name: name,
          buyer_email: email,
          message: msg,
          offer_price: modal === "offer" ? offerPrice : null,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setFeedback(data.message || "Message sent to seller!");
        setMsg("");
        setOfferPrice("");
      } else {
        setFeedbackError(true);
        setFeedback(data.message || "Failed to send. Please try again.");
      }
    } catch {
      setFeedbackError(true);
      setFeedback("Error submitting enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(status: "Available" | "Reserved" | "Sold") {
    if (!item) return;
    setStatusMessage("");
    try {
      const res = await fetch(`/api/products/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok && data.product) {
        setItem((prev) => (prev ? { ...prev, ...data.product } : data.product));
        setStatusMessage(`Marked as ${status}.`);
      } else {
        setStatusMessage(data.message || "Failed to update status.");
      }
    } catch {
      setStatusMessage("Connection error while updating status.");
    }
  }

  async function deleteListing() {
    if (!confirm("Delete this listing?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/marketplace");
    else setStatusMessage("Failed to delete listing.");
  }

  if (loading) return <div className="p-10 text-center">Loading product details...</div>;
  if (!item) return <div className="p-10 text-center text-gray-600">{error || "Item not found."}</div>;

  const isFav = Boolean(favoriteId);
  const sellerName = item.seller_name || "Campus Student";
  const sellerEmail = item.seller_email || "student@campus.edu";

  return (
    <main className="min-h-screen bg-[#faf9f5]">
      <Navbar />

      <section className="mx-auto max-w-5xl px-4 py-8">
        <Link href="/marketplace" className="text-xs font-semibold text-[#355c40] hover:underline">
          ← Back to Marketplace
        </Link>

        <div className="mt-4 grid gap-8 rounded-3xl border border-[#e9eee6] bg-white p-6 md:grid-cols-2">
          {/* Left: Image & Management */}
          <div>
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#e9eee6]">
              {item.image_url ? (
                <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-6xl">🛍️</div>
              )}
              <span className="absolute top-3 left-3 rounded bg-[#355c40] px-2.5 py-1 text-xs font-bold text-white shadow">
                {item.status || "Available"}
              </span>
              <button
                type="button"
                onClick={toggleFav}
                className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow text-lg"
              >
                {isFav ? "❤️" : "🤍"}
              </button>
            </div>

            {/* Quick Status Bar */}
            <div className="mt-4 rounded-xl border border-gray-200 bg-[#faf9f5] p-3 text-xs">
              <span className="font-bold text-gray-700">Change Status: </span>
              <div className="mt-2 flex flex-wrap gap-2">
                <button onClick={() => updateStatus("Available")} className="rounded bg-white border px-2 py-1">Available</button>
                <button onClick={() => updateStatus("Reserved")} className="rounded bg-white border px-2 py-1">Reserved</button>
                <button onClick={() => updateStatus("Sold")} className="rounded bg-white border px-2 py-1">Sold</button>
                <Link href={`/marketplace/${item.id}/edit`} className="rounded bg-gray-200 px-2 py-1">Edit</Link>
                <button onClick={deleteListing} className="rounded bg-red-100 text-red-600 px-2 py-1">Delete</button>
              </div>
              {statusMessage && <p className="mt-2 font-semibold text-[#355c40]">{statusMessage}</p>}
            </div>
          </div>

          {/* Right: Info & Actions */}
          <div className="flex flex-col">
            <span className="text-xs font-bold text-[#355c40]">{item.category} • Condition: {item.condition}</span>
            <h1 className="mt-2 text-2xl font-extrabold text-[#284a32]">{item.title}</h1>

            <p className="mt-3 text-3xl font-extrabold text-[#355c40]">
              {item.listing_type === "Free" ? "FREE" : item.listing_type === "Exchange" ? "EXCHANGE" : `₹${item.price}`}
            </p>

            <div className="mt-4 border-t border-gray-100 pt-4">
              <h2 className="text-xs font-bold text-gray-500 uppercase">Description</h2>
              <p className="mt-1 text-sm text-gray-700 whitespace-pre-line leading-relaxed">{item.description}</p>
            </div>

            {/* Seller Info */}
            <div className="mt-6 rounded-2xl bg-[#faf9f5] p-4 border border-[#e9eee6]">
              <p className="text-xs font-bold text-gray-500">SELLER</p>
              <p className="text-sm font-bold text-[#284a32]">{sellerName}</p>
              <p className="text-xs text-gray-600">✉️ {sellerEmail}</p>
              <Link href={`/seller/${encodeURIComponent(sellerEmail)}`} className="mt-2 inline-block text-xs font-bold text-[#355c40] underline">
                View Seller Profile →
              </Link>
            </div>

            {/* Contact / Offer Buttons */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => { setModal("contact"); setFeedback(""); setFeedbackError(false); }}
                className="flex-1 rounded-xl bg-[#355c40] py-3 text-center text-sm font-bold text-white hover:bg-[#284a32]"
              >
                💬 Contact Seller
              </button>
              <button
                onClick={() => { setModal("offer"); setFeedback(""); setFeedbackError(false); }}
                className="flex-1 rounded-xl border border-[#355c40] bg-white py-3 text-center text-sm font-bold text-[#355c40] hover:bg-[#e9eee6]"
              >
                🏷️ Make an Offer
              </button>
            </div>
          </div>
        </div>

        {/* Modal */}
        {modal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex justify-between items-center pb-3 border-b">
                <h3 className="font-bold text-[#284a32]">{modal === "offer" ? "Make an Offer" : "Contact Seller"}</h3>
                <button onClick={() => setModal(null)}>✕</button>
              </div>

              <form onSubmit={handleSendEnquiry} className="mt-4 space-y-3">
                {modal === "offer" && (
                  <div>
                    <label className="text-xs font-bold">Offer Amount (₹)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(e.target.value)}
                      placeholder={`Listed at ₹${item.price}`}
                      className="w-full rounded-xl border p-2 text-sm outline-none"
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs font-bold">Your Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border p-2 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">Your Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border p-2 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">Message</label>
                  <textarea
                    required
                    rows={3}
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    placeholder="Where and when can we meet on campus?"
                    className="w-full rounded-xl border p-2 text-sm outline-none"
                  />
                </div>

                {feedback && (
                  <p className={`text-xs font-bold text-center ${feedbackError ? "text-red-600" : "text-[#355c40]"}`}>
                    {feedback}
                  </p>
                )}

                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => setModal(null)} className="flex-1 rounded-xl border py-2 text-xs">
                    Close
                  </button>
                  <button type="submit" disabled={submitting} className="flex-1 rounded-xl bg-[#355c40] py-2 text-xs font-bold text-white">
                    {submitting ? "Sending..." : "Submit"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Similar Items */}
        {similar.length > 0 && (
          <div className="mt-12">
            <h2 className="text-lg font-bold text-[#284a32]">Similar Items in {item.category}</h2>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {similar.map((s) => (
                <Link key={s.id} href={`/marketplace/${s.id}`} className="rounded-xl border bg-white p-3 hover:shadow transition">
                  <div className="h-32 w-full bg-[#e9eee6] rounded-lg overflow-hidden">
                    {s.image_url ? <img src={s.image_url} alt={s.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center">🛍️</div>}
                  </div>
                  <p className="mt-2 text-xs font-bold text-[#284a32] truncate">{s.title}</p>
                  <p className="text-xs font-extrabold text-[#355c40]">
                    {s.listing_type === "Free" ? "FREE" : s.listing_type === "Exchange" ? "EXCHANGE" : `₹${s.price}`}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
