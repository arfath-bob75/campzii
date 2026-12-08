"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number | string;
  category: string;
  condition: string;
  status: string;
};

function EditProductPageContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const productId = params?.id;

  const [product, setProduct] = useState<Product | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  useEffect(() => {
    if (!productId) {
      return;
    }

    let cancelled = false;

    async function loadProduct() {
      try {
        const response = await fetch(`/api/products/${productId}`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (cancelled) {
          return;
        }

        if (!response.ok) {
          setError(data.message || "Failed to load listing");
          setLoading(false);
          return;
        }

        const loadedProduct = data.product;

        setProduct(loadedProduct);
        setName(loadedProduct.name);
        setDescription(loadedProduct.description || "");
        setPrice(String(loadedProduct.price));
        setCategory(loadedProduct.category);
        setCondition(loadedProduct.condition);

        setLoading(false);
      } catch (err) {
        if (cancelled) {
          return;
        }
        console.error("Load product error:", err);
        setError("Something went wrong. Please try again.");
        setLoading(false);
      }
    }

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!productId) {
      return;
    }

    setError("");
    setSaving(true);

    try {
      const response = await fetch(`/api/products/${productId}/edit`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          category,
          condition,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to update listing");
        setSaving(false);
        return;
      }

      alert("Listing updated successfully");
      router.push("/my-listings");
    } catch (err) {
      console.error("Update product error:", err);
      setError("Something went wrong. Please try again.");
      setSaving(false);
    }
  }

  function renderNavbar() {
    return (
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          background: "color-mix(in srgb, var(--surface) 88%, transparent)",
          borderColor: "var(--border)",
        }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/home" className="flex items-center gap-2.5">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center text-white font-bold text-base shadow-sm"
              style={{ background: "var(--primary)" }}
            >
              C
            </div>
            <span className="text-xl font-bold tracking-tight text-[var(--foreground)]">
              Campzii
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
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

            <Link
              href="/my-listings"
              className="btn btn-secondary text-sm px-3.5 py-2"
            >
              ← My Listings
            </Link>
          </nav>
        </div>
      </header>
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center campus-grid-bg">
        <p className="text-sm font-mono text-[var(--muted)]">
          Loading listing details...
        </p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen flex flex-col">
        {renderNavbar()}
        <div className="max-w-2xl w-full mx-auto px-4 sm:px-6 py-16 flex-1">
          <div className="card p-8 text-center">
            <h1 className="text-2xl font-bold">Listing not found</h1>
            <p className="mt-2 text-sm">
              {error || "This listing could not be found."}
            </p>
            <Link href="/my-listings" className="btn mt-6 text-sm">
              Back to My Listings
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (product.status !== "available") {
    return (
      <main className="min-h-screen flex flex-col">
        {renderNavbar()}
        <div className="max-w-2xl w-full mx-auto px-4 sm:px-6 py-16 flex-1">
          <div className="card p-8 text-center">
            <h1 className="text-2xl font-bold">This listing is sold</h1>
            <p className="mt-2 text-sm">
              Sold listings are locked and cannot be edited.
            </p>
            <Link href="/my-listings" className="btn mt-6 text-sm">
              Back to My Listings
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col">
      {renderNavbar()}

      <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 animate-fade-in">
        <div className="mb-8">
          <span
            className="inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold"
            style={{
              background: "var(--primary-light)",
              color: "var(--primary)",
            }}
          >
            EDIT LISTING #{product.id}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold mt-2">Edit Listing</h1>
          <p className="mt-1.5 text-sm sm:text-base">
            Update the title, price, category, condition, or description of your
            item.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border p-6 sm:p-8 space-y-5"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl px-4 py-3 text-sm font-medium border"
              style={{
                background: "rgba(220, 38, 38, 0.10)",
                color: "var(--danger)",
                borderColor: "rgba(220, 38, 38, 0.25)",
              }}
            >
              {error}
            </div>
          )}

          {/* Product Name */}
          <div>
            <label
              htmlFor="edit-name"
              className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
            >
              Product Name
            </label>
            <input
              id="edit-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              required
              placeholder="Example: Engineering Mathematics Book"
            />
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="edit-description"
                className="block text-sm font-medium text-[var(--foreground)]"
              >
                Description
              </label>
              <span className="text-xs font-mono text-[var(--muted)]">
                {description.length}/2000
              </span>
            </div>
            <textarea
              id="edit-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={5}
              className="resize-none"
              placeholder="Describe your item..."
            />
          </div>

          {/* Price, Category, Condition */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="edit-price"
                className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
              >
                Price (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] font-semibold">
                  ₹
                </span>
                <input
                  id="edit-price"
                  type="number"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  min="1"
                  step="0.01"
                  required
                  className="pl-8"
                  placeholder="450"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-category"
                className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
              >
                Category
              </label>
              <select
                id="edit-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                required
              >
                <option value="">Select category</option>
                <option value="Books">Books</option>
                <option value="Electronics">Electronics</option>
                <option value="Furniture">Furniture</option>
                <option value="Clothing">Clothing</option>
                <option value="Stationery">Stationery</option>
                <option value="Sports">Sports</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-condition"
                className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
              >
                Condition
              </label>
              <select
                id="edit-condition"
                value={condition}
                onChange={(event) => setCondition(event.target.value)}
                required
              >
                <option value="">Select condition</option>
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Poor">Poor</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={saving}
              className="btn flex-1 py-3 text-sm sm:text-base"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>

            <Link
              href="/my-listings"
              className="btn btn-secondary flex-1 py-3 text-sm sm:text-base text-center"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center campus-grid-bg">
          <p className="text-sm font-mono text-[var(--muted)]">
            Loading listing details...
          </p>
        </main>
      }
    >
      <EditProductPageContent />
    </Suspense>
  );
}