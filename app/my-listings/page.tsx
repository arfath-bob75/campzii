"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CampziiLogo from "@/app/components/CampziiLogo";
type Product = {
  id: number;
  seller_id: number;
  name: string;
  description: string | null;
  price: number | string;
  category: string;
  condition: string;
  campus: string;
  status: string;
  created_at: string;
  image_url: string | null;
};

export default function MyListingsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("campzii-theme");
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = savedTheme ? savedTheme === "dark" : prefersDark;
    setDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  function toggleTheme() {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    window.localStorage.setItem("campzii-theme", nextDark ? "dark" : "light");
  }

  async function handleDelete(productId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this listing?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/products/${productId}/delete`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete listing");
        return;
      }

      setProducts((currentProducts) =>
        currentProducts.filter((product) => product.id !== productId)
      );
    } catch (err) {
      console.error("Delete listing error:", err);
      alert("Something went wrong. Please try again.");
    }
  }

  async function handleMarkAsSold(productId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to mark this item as sold?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/products/${productId}/sold`, {
        method: "PUT",
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to mark item as sold");
        return;
      }

      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product.id === productId ? { ...product, status: "sold" } : product
        )
      );
    } catch (err) {
      console.error("Mark as sold error:", err);
      alert("Something went wrong. Please try again.");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const response = await fetch("/api/products/my", {
          cache: "no-store",
        });

        const data = await response.json();

        if (cancelled) {
          return;
        }

        if (!response.ok) {
          if (response.status === 401) {
            window.location.href = "/";
            return;
          }

          setError(data.message || "Failed to load your listings");
          setLoading(false);
          return;
        }

        setProducts(data.products || []);
        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          console.error("My listings error:", err);
          setError("Something went wrong. Please try again.");
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center campus-grid-bg">
        <p className="text-sm font-mono text-[var(--muted)]">
          Loading your listings...
        </p>
      </main>
    );
  }

  const availableCount = products.filter(
    (product) => product.status === "available"
  ).length;

  const soldCount = products.filter(
    (product) => product.status === "sold"
  ).length;

  return (
    <main className="min-h-screen flex flex-col">
      {/* Sticky Navbar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          background: "color-mix(in srgb, var(--surface) 88%, transparent)",
          borderColor: "var(--border)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/home" className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl overflow-hidden bg-white border border-[var(--border)] flex items-center justify-center shadow-sm p-1 shrink-0">
              <img
                src="/images/campzii-logo.webp"
                alt="Campzii Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-xl font-bold tracking-tight text-[var(--foreground)]">
              Campzii
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/chat"
              className="px-3 py-2 rounded-xl text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-secondary)] transition"
            >
              Chats
            </Link>

            <Link
              href="/sell"
              className="px-3 py-2 rounded-xl text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-secondary)] transition"
            >
              Sell Item
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="btn btn-secondary p-2"
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
                </svg>
              )}
            </button>

            <Link href="/home" className="btn btn-secondary text-sm px-3.5 py-2">
              ← Feed
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 animate-fade-in">
          <div>
            <span
              className="inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold"
              style={{
                background: "var(--primary-light)",
                color: "var(--primary)",
              }}
            >
              SELLER DASHBOARD
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold mt-2">
              My Listings
            </h1>
            <p className="mt-1 text-sm sm:text-base">
              Manage, edit, mark as sold, or remove items you&apos;ve posted on
              Campzii.
            </p>
          </div>

          <Link href="/sell" className="btn px-5 py-3 text-sm shrink-0">
            + Sell New Item
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div
            className="rounded-xl px-4 py-3 mb-6 text-sm font-medium border"
            style={{
              background: "rgba(220, 38, 38, 0.10)",
              color: "var(--danger)",
              borderColor: "rgba(220, 38, 38, 0.25)",
            }}
          >
            {error}
          </div>
        )}

        {/* Listing Summary */}
        {products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="card p-5">
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                Total Listings
              </p>
              <p className="mt-1.5 text-2xl font-bold text-[var(--foreground)]">
                {products.length}
              </p>
            </div>

            <div className="card p-5">
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                Available
              </p>
              <p
                className="mt-1.5 text-2xl font-bold"
                style={{ color: "var(--success)" }}
              >
                {availableCount}
              </p>
            </div>

            <div className="card p-5">
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                Sold
              </p>
              <p className="mt-1.5 text-2xl font-bold text-[var(--muted)]">
                {soldCount}
              </p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {products.length === 0 && !error ? (
          <div className="card p-12 text-center max-w-lg mx-auto my-8">
            <div
              className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-2xl"
              style={{
                background: "var(--primary-light)",
                color: "var(--primary)",
              }}
            >
              📦
            </div>

            <h2 className="mt-4 text-xl font-bold">
              You haven&apos;t listed anything yet
            </h2>

            <p className="mt-1.5 text-sm">
              Sell your first item to fellow students on your campus.
            </p>

            <Link href="/sell" className="btn mt-6 text-sm">
              Sell an Item
            </Link>
          </div>
        ) : (
          /* Listings Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const isAvailable = product.status === "available";

              return (
                <article
                  key={product.id}
                  className="card p-0 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Image */}
                    <div className="h-48 bg-[var(--surface-secondary)] overflow-hidden">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-xs font-mono text-[var(--muted)]">
                            No Image
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-mono font-semibold uppercase tracking-wider"
                          style={{ color: "var(--primary)" }}
                        >
                          {product.category}
                        </span>

                        {isAvailable ? (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                            style={{
                              background: "rgba(22, 163, 74, 0.12)",
                              color: "var(--success)",
                            }}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
                            Available
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                            style={{
                              background: "var(--surface-secondary)",
                              color: "var(--muted)",
                            }}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--muted)]" />
                            Sold
                          </span>
                        )}
                      </div>

                      <h2 className="mt-2 text-lg font-bold line-clamp-2">
                        {product.name}
                      </h2>

                      <p className="mt-2 text-xl font-bold text-[var(--foreground)]">
                        ₹{product.price}
                      </p>

                      <p className="mt-1 text-xs text-[var(--muted)]">
                        Condition: {product.condition}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div
                    className="px-5 pb-5 pt-3 border-t space-y-2"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <div className="grid grid-cols-2 gap-2">
                      {isAvailable ? (
                        <Link
                          href={`/product/${product.id}`}
                          className="btn text-xs sm:text-sm py-2.5 text-center"
                        >
                          View
                        </Link>
                      ) : (
                        <div
                          className="rounded-xl py-2.5 text-xs sm:text-sm font-medium text-center border"
                          style={{
                            background: "var(--surface-secondary)",
                            borderColor: "var(--border)",
                            color: "var(--muted)",
                          }}
                        >
                          Sold
                        </div>
                      )}

                      {isAvailable ? (
                        <Link
                          href={`/product/${product.id}/edit`}
                          className="btn btn-secondary text-xs sm:text-sm py-2.5 text-center"
                        >
                          Edit
                        </Link>
                      ) : (
                        <div
                          className="rounded-xl py-2.5 text-xs sm:text-sm font-medium text-center border opacity-60"
                          style={{
                            background: "var(--surface-secondary)",
                            borderColor: "var(--border)",
                            color: "var(--muted)",
                          }}
                        >
                          Locked
                        </div>
                      )}
                    </div>

                    {isAvailable && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsSold(product.id)}
                        className="w-full rounded-xl py-2.5 text-xs sm:text-sm font-semibold border transition"
                        style={{
                          background: "rgba(22, 163, 74, 0.08)",
                          color: "var(--success)",
                          borderColor: "rgba(22, 163, 74, 0.25)",
                        }}
                      >
                        Mark as Sold
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(product.id)}
                      className="w-full rounded-xl py-2.5 text-xs sm:text-sm font-semibold border transition"
                      style={{
                        background: "rgba(220, 38, 38, 0.08)",
                        color: "var(--danger)",
                        borderColor: "rgba(220, 38, 38, 0.25)",
                      }}
                    >
                      Delete Listing
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}