"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const [favCount, setFavCount] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function update() {
      try {
        const userEmail = localStorage.getItem("campuscart_user_email") || "student@campus.edu";
        const res = await fetch(`/api/favorites?user_email=${encodeURIComponent(userEmail)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (active) setFavCount(Array.isArray(data) ? data.length : 0);
      } catch {
        if (active) setFavCount(0);
      }
    }

    update();
    window.addEventListener("favorites-updated", update);
    return () => {
      active = false;
      window.removeEventListener("favorites-updated", update);
    };
  }, []);

  const links = [
    { label: "Home", href: "/" },
    { label: "Marketplace", href: "/marketplace" },
    { label: "Sell Item", href: "/sell" },
    { label: "Favorites", href: "/favorites", badge: favCount || null },
    { label: "Dashboard", href: "/dashboard" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#e9eee6] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#355c40] text-lg text-white">
              🛒
            </span>
            <span className="text-2xl font-bold tracking-tight text-[#355c40]">
              CampusCart<span className="text-[#284a32]">.</span>
            </span>
          </div>
          <span className="text-[11px] font-medium text-gray-500">
            Your Campus. Your Marketplace.
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-2 md:flex">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  active ? "bg-[#e9eee6] text-[#284a32]" : "text-gray-600 hover:text-[#355c40]"
                }`}
              >
                <span>{link.label}</span>
                {link.badge && (
                  <span className="rounded-full bg-[#355c40] px-1.5 py-0.5 text-[11px] font-bold text-white">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
          <Link
            href="/sell"
            className="ml-2 rounded-lg bg-[#355c40] px-4 py-2 text-sm font-semibold text-white hover:bg-[#284a32]"
          >
            + Post Listing
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 md:hidden"
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#e9eee6] bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between py-2 text-sm font-semibold text-gray-700"
              >
                <span>{link.label}</span>
                {link.badge && (
                  <span className="rounded-full bg-[#355c40] px-2 py-0.5 text-xs text-white">
                    {link.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
