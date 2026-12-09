"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface Listing {
  id: string;
  title: string;
  price: number;
  category: string;
  status?: string;
  listing_type?: string;
  image_url?: string;
}

interface Enquiry {
  id: string;
  message: string;
  offer_price?: number | null;
  status: string;
  buyer_name: string;
  buyer_email: string;
  products?: { id: string; title: string; price: number };
}

export default function Dashboard() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [tab, setTab] = useState<"listings" | "offers">("listings");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [listRes, enqRes] = await Promise.all([
        fetch("/api/products?status=all"),
        fetch("/api/enquiries"),
      ]);
      const [listData, enqData] = await Promise.all([listRes.json(), enqRes.json()]);

      if (!listRes.ok) throw new Error(listData.message || "Failed to load listings");
      if (!enqRes.ok) throw new Error(enqData.message || "Failed to load enquiries");

      setListings(Array.isArray(listData) ? listData : []);
      setEnquiries(Array.isArray(enqData) ? enqData : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function updateListingStatus(id: string, status: string) {
    setFeedback("");
    setError("");
    const res = await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setFeedback(`Listing marked as ${status}.`);
      await loadDashboard();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.message || "Failed to update listing status.");
    }
  }

  async function deleteListing(id: string) {
    if (!confirm("Delete this listing?")) return;
    setFeedback("");
    setError("");
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback("Listing deleted.");
      await loadDashboard();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.message || "Failed to delete listing.");
    }
  }

  async function updateEnquiryStatus(id: string, status: string) {
    setFeedback("");
    setError("");
    const res = await fetch(`/api/enquiries/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setFeedback(`Enquiry ${status.toLowerCase()}.`);
      await loadDashboard();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.message || "Failed to update enquiry.");
    }
  }

  const activeCount = listings.filter((l) => l.status === "Available").length;
  const reservedCount = listings.filter((l) => l.status === "Reserved").length;
  const soldCount = listings.filter((l) => l.status === "Sold").length;
  const pendingOffers = enquiries.filter((e) => e.offer_price !== null && e.offer_price !== undefined && e.status === "Pending").length;

  return (
    <main className="min-h-screen bg-[#faf9f5]">
      <Navbar />

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex justify-between items-center border-b pb-4">
          <h1 className="text-3xl font-extrabold text-[#284a32]">Seller Dashboard</h1>
          <Link href="/sell" className="rounded-xl bg-[#355c40] px-4 py-2 text-xs font-bold text-white">
            + Post Listing
          </Link>
        </div>

        {/* Stats Row */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div className="rounded-2xl border bg-white p-4 text-center">
            <span className="text-2xl font-extrabold text-[#355c40]">{activeCount}</span>
            <p className="text-xs text-gray-500">Active Listings</p>
          </div>
          <div className="rounded-2xl border bg-white p-4 text-center">
            <span className="text-2xl font-extrabold text-amber-600">{reservedCount}</span>
            <p className="text-xs text-gray-500">Reserved</p>
          </div>
          <div className="rounded-2xl border bg-white p-4 text-center">
            <span className="text-2xl font-extrabold text-gray-700">{soldCount}</span>
            <p className="text-xs text-gray-500">Sold Items</p>
          </div>
          <div className="rounded-2xl border bg-white p-4 text-center">
            <span className="text-2xl font-extrabold text-[#355c40]">{enquiries.length}</span>
            <p className="text-xs text-gray-500">Total Enquiries</p>
          </div>
          <div className="rounded-2xl border bg-white p-4 text-center">
            <span className="text-2xl font-extrabold text-amber-600">{pendingOffers}</span>
            <p className="text-xs text-gray-500">Pending Offers</p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}
        {feedback && (
          <div className="mt-4 rounded-xl border border-[#e9eee6] bg-[#e9eee6] p-3 text-xs font-semibold text-[#284a32]">
            {feedback}
          </div>
        )}

        {/* Tab Buttons */}
        <div className="mt-6 flex gap-2 border-b pb-2">
          <button
            onClick={() => setTab("listings")}
            className={`rounded-xl px-4 py-1.5 text-xs font-bold ${tab === "listings" ? "bg-[#355c40] text-white" : "bg-white border"}`}
          >
            My Listings ({listings.length})
          </button>
          <button
            onClick={() => setTab("offers")}
            className={`rounded-xl px-4 py-1.5 text-xs font-bold ${tab === "offers" ? "bg-[#355c40] text-white" : "bg-white border"}`}
          >
            Enquiries & Offers ({enquiries.length})
          </button>
        </div>

        {/* Tab Content */}
        {loading ? (
          <p className="mt-6 text-center text-sm text-gray-500">Loading dashboard...</p>
        ) : tab === "listings" ? (
          listings.length === 0 ? (
            <div className="mt-4 rounded-2xl border bg-white p-8 text-center text-sm text-gray-500">
              No listings yet. <Link href="/sell" className="font-bold text-[#355c40] underline">Post your first item</Link>.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {listings.map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border bg-white p-4">
                  <div>
                    <span className="text-xs font-bold text-[#355c40]">{item.status || "Available"}</span>
                    <Link href={`/marketplace/${item.id}`}>
                      <h3 className="font-bold text-sm text-[#284a32] hover:underline">{item.title}</h3>
                    </Link>
                    <p className="text-xs font-extrabold text-gray-700">
                      {item.listing_type === "Free" ? "FREE" : item.listing_type === "Exchange" ? "EXCHANGE" : `₹${item.price}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <select
                      value={item.status || "Available"}
                      onChange={(e) => updateListingStatus(item.id, e.target.value)}
                      className="border rounded-lg p-1.5"
                    >
                      <option value="Available">Available</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Sold">Sold</option>
                    </select>
                    <Link href={`/marketplace/${item.id}/edit`} className="border rounded-lg px-3 py-1.5 hover:bg-gray-50">
                      Edit
                    </Link>
                    <button onClick={() => deleteListing(item.id)} className="border border-red-200 text-red-600 rounded-lg px-3 py-1.5 hover:bg-red-50">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : enquiries.length === 0 ? (
          <div className="mt-4 rounded-2xl border bg-white p-8 text-center text-sm text-gray-500">
            No enquiries or offers received yet.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {enquiries.map((enq) => (
              <div key={enq.id} className="rounded-2xl border bg-white p-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#355c40]">
                    {enq.offer_price !== null && enq.offer_price !== undefined
                      ? `🏷️ Offer (₹${enq.offer_price})`
                      : "💬 Enquiry"}{" "}
                    for: {enq.products?.title || "Product"}
                  </span>
                  <span className="font-bold">{enq.status}</span>
                </div>
                <p className="mt-2 text-xs text-gray-700 bg-[#faf9f5] p-2.5 rounded-lg border">&ldquo;{enq.message}&rdquo;</p>
                <div className="mt-3 flex justify-between items-center text-xs text-gray-500">
                  <span>From: {enq.buyer_name} ({enq.buyer_email})</span>
                  {enq.status === "Pending" && (
                    <div className="flex gap-2">
                      <button onClick={() => updateEnquiryStatus(enq.id, "Accepted")} className="rounded bg-[#355c40] px-3 py-1 font-bold text-white">
                        Accept
                      </button>
                      <button onClick={() => updateEnquiryStatus(enq.id, "Rejected")} className="rounded border border-red-200 px-3 py-1 font-bold text-red-600">
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}