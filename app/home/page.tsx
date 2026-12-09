"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CampziiLogo from "@/app/components/CampziiLogo";
type User = {
  id: number;
  name: string;
  email: string;
  campus: string;
};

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
  seller_name: string;
  image_url: string | null;
};

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">("newest");

  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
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

  async function loadProducts() {
    try {
      setProductsLoading(true);

      const response = await fetch("/api/products", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = "/";
          return;
        }

        setError(data.message || "Failed to load products");
        return;
      }

      setProducts(data.products || []);
    } catch (err) {
      console.error("Products loading error:", err);
      setError("Something went wrong while loading products.");
    } finally {
      setProductsLoading(false);
    }
  }

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          window.location.href = "/";
          return;
        }

        setUser(data.user);
        await loadProducts();
      } catch (err) {
        console.error("User loading error:", err);
        window.location.href = "/";
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      window.location.href = "/";
    } catch (err) {
      console.error("Logout error:", err);
    }
  }

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(products.map((product) => product.category).filter(Boolean))
    );
    return ["All", ...uniqueCategories];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    const matches = products.filter((product) => {
      const matchesSearch =
        !searchTerm ||
        product.name.toLowerCase().includes(searchTerm) ||
        product.description?.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        product.seller_name?.toLowerCase().includes(searchTerm);

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sortBy === "price-asc") {
      return [...matches].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...matches].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return matches;
  }, [products, search, category, sortBy]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center campus-grid-bg">
        <div className="flex flex-col items-center gap-3">
          <div
            className="h-11 w-11 rounded-2xl flex items-center justify-center text-white font-bold text-xl animate-pulse"
            style={{ background: "var(--primary)" }}
          >
            C
          </div>
          <p className="text-sm font-mono text-[var(--muted)]">
            Loading Campzii feed...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen flex flex-col">
      {/* Sticky Top Navbar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          background: "color-mix(in srgb, var(--surface) 88%, transparent)",
          borderColor: "var(--border)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/home" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl overflow-hidden bg-white border border-[var(--border)] flex items-center justify-center shadow-sm p-1 shrink-0">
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

            <span
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border"
              style={{
                background: "var(--surface-secondary)",
                borderColor: "var(--border)",
                color: "var(--muted)",
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
              {user.campus}
            </span>
          </div>

          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/chat"
              className="px-3 py-2 rounded-xl text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-secondary)] transition"
            >
              Chats
            </Link>

            <Link
              href="/my-listings"
              className="px-3 py-2 rounded-xl text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-secondary)] transition"
            >
              My Listings
            </Link>

            <Link href="/sell" className="btn text-sm px-4 py-2">
              <span aria-hidden="true">+</span>
              <span>Sell Item</span>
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

            <button
              type="button"
              onClick={handleLogout}
              className="px-2.5 py-2 rounded-xl text-sm font-medium text-[var(--muted)] hover:text-[var(--danger)] transition"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        {/* Hero Banner */}
        <section
          className="rounded-3xl p-6 sm:p-8 mb-8 border relative overflow-hidden campus-grid-bg animate-fade-in"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold"
                style={{
                  background: "var(--primary-light)",
                  color: "var(--primary)",
                }}
              >
                CAMPUS FEED • {user.campus.toUpperCase()}
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold">
                Hey {user.name}, find what you need on campus.
              </h1>

              <p className="text-sm sm:text-base">
                Browse textbooks, lab kits, electronics, and dorm essentials
                listed directly by students at {user.campus}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/sell" className="btn px-5 py-3 text-sm">
                Post a Listing →
              </Link>
              <Link href="/my-listings" className="btn btn-secondary px-5 py-3 text-sm">
                Manage My Items
              </Link>
            </div>
          </div>
        </section>

        {/* Search, Sort & Category Pills */}
        <section
          className="rounded-2xl p-4 sm:p-5 mb-8 border space-y-4"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-[1fr_210px] gap-3">
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>
              <input
                id="search"
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search textbooks, calculators, monitors, bags..."
                className="pl-10"
              />
            </div>

            <select
              aria-label="Sort listings"
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as "newest" | "price-asc" | "price-desc")
              }
            >
              <option value="newest">Sort: Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {/* Clickable Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap border transition"
                  style={
                    active
                      ? {
                        background: "var(--primary)",
                        color: "#ffffff",
                        borderColor: "var(--primary)",
                      }
                      : {
                        background: "var(--surface-secondary)",
                        color: "var(--foreground)",
                        borderColor: "var(--border)",
                      }
                  }
                >
                  {item}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section Header */}
        <div
          id="buy-items"
          className="flex flex-wrap items-end justify-between gap-2 mb-5"
        >
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">
              {category === "All" ? "Available on Campus" : category}
            </h2>
            <p className="text-sm">
              Connect directly with student sellers to buy or exchange.
            </p>
          </div>

          <span
            className="px-3 py-1 rounded-full text-xs font-mono font-semibold border"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--muted)",
            }}
          >
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "LISTING" : "LISTINGS"}
          </span>
        </div>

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

        {/* Products Grid */}
        {productsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="card p-0 overflow-hidden animate-pulse">
                <div className="h-52 bg-[var(--surface-secondary)]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 rounded bg-[var(--surface-secondary)]" />
                  <div className="h-5 w-3/4 rounded bg-[var(--surface-secondary)]" />
                  <div className="h-6 w-24 rounded bg-[var(--surface-secondary)]" />
                  <div className="h-10 w-full rounded-xl bg-[var(--surface-secondary)] mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="card p-12 text-center max-w-lg mx-auto my-8">
            <div
              className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-2xl"
              style={{
                background: "var(--primary-light)",
                color: "var(--primary)",
              }}
            >
              ⌕
            </div>

            <h3 className="mt-4 text-xl font-bold">No listings found</h3>

            <p className="mt-1.5 text-sm">
              {search || category !== "All"
                ? "Try clearing your search term or switching categories."
                : "No items have been posted on your campus yet. Be the first!"}
            </p>

            {search || category !== "All" ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
                className="btn mt-5 text-sm"
              >
                Reset Filters
              </button>
            ) : (
              <Link href="/sell" className="btn mt-5 text-sm">
                Sell the First Item
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="card p-0 overflow-hidden flex flex-col group"
              >
                {/* Product Image */}
                <Link
                  href={`/product/${product.id}`}
                  className="relative h-52 bg-[var(--surface-secondary)] overflow-hidden block"
                >
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-[var(--muted)]">
                      <span className="text-2xl opacity-50">📦</span>
                      <span className="text-xs font-mono">No photo</span>
                    </div>
                  )}

                  {/* Condition Badge */}
                  {product.condition && (
                    <span
                      className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md border"
                      style={{
                        background:
                          "color-mix(in srgb, var(--surface) 88%, transparent)",
                        borderColor: "var(--border)",
                        color: "var(--foreground)",
                      }}
                    >
                      {product.condition}
                    </span>
                  )}
                </Link>

                {/* Product Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span
                      className="inline-block text-xs font-mono font-semibold uppercase tracking-wider"
                      style={{ color: "var(--primary)" }}
                    >
                      {product.category}
                    </span>

                    <Link href={`/product/${product.id}`}>
                      <h3 className="mt-1 text-base font-bold line-clamp-2 group-hover:text-[var(--primary)] transition-colors">
                        {product.name}
                      </h3>
                    </Link>

                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="text-xl font-bold text-[var(--foreground)]">
                        ₹{product.price}
                      </span>
                    </div>
                  </div>

                  <div
                    className="mt-4 pt-3.5 border-t flex items-center justify-between gap-2"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                        style={{
                          background: "var(--primary-light)",
                          color: "var(--primary)",
                        }}
                      >
                        {product.seller_name?.[0]?.toUpperCase() || "S"}
                      </div>
                      <span className="text-xs text-[var(--muted)] truncate">
                        {product.seller_name}
                      </span>
                    </div>

                    <Link
                      href={`/product/${product.id}`}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg transition shrink-0"
                      style={{
                        background: "var(--primary-light)",
                        color: "var(--primary)",
                      }}
                    >
                      View →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}