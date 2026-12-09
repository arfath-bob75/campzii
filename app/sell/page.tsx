"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import CampziiLogo from "@/app/components/CampziiLogo";
type User = {
  id: number;
  name: string;
  email: string;
  campus: string;
};

export default function SellPage() {
  const [user, setUser] = useState<User | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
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
    async function checkUser() {
      try {
        const response = await fetch("/api/auth/me");
        const data = await response.json();

        if (!response.ok) {
          window.location.href = "/";
          return;
        }

        setUser(data.user);
      } catch (error) {
        console.error("Auth check error:", error);
        window.location.href = "/";
      } finally {
        setLoading(false);
      }
    }

    checkUser();
  }, []);

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setImage(null);
      setImagePreview("");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Only JPG, PNG and WEBP images are allowed.");
      setSuccess(false);
      setImage(null);
      setImagePreview("");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5 MB.");
      setSuccess(false);
      setImage(null);
      setImagePreview("");
      return;
    }

    setMessage("");
    setImage(file);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  }

  function resetForm() {
    setName("");
    setDescription("");
    setPrice("");
    setCategory("");
    setCondition("");
    setImage(null);
    setImagePreview("");

    const fileInput = document.getElementById(
      "image"
    ) as HTMLInputElement | null;
    if (fileInput) {
      fileInput.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setSuccess(false);
    setSubmitting(true);

    try {
      // Step 1: Create product
      const response = await fetch("/api/products", {
        method: "POST",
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
        setMessage(data.message || "Failed to list product");
        return;
      }

      const productId = data.product.id;

      // Step 2: Upload image if selected
      if (image) {
        const formData = new FormData();
        formData.append("image", image);

        const imageResponse = await fetch(
          `/api/products/${productId}/images`,
          {
            method: "POST",
            body: formData,
          }
        );

        const imageData = await imageResponse.json();

        if (!imageResponse.ok) {
          setMessage(
            `Product was listed, but image upload failed: ${imageData.message || "Unknown error"
            }`
          );
          setSuccess(true);
          resetForm();
          return;
        }
      }

      setSuccess(true);
      setMessage("Product listed successfully! Your item is now live on campus.");
      resetForm();
    } catch (error) {
      console.error("Sell item error:", error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center campus-grid-bg">
        <p className="text-sm font-mono text-[var(--muted)]">
          Loading sell studio...
        </p>
      </main>
    );
  }

  if (!user) {
    return null;
  }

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
          <div className="flex items-center gap-3">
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
        <div className="mb-8 animate-fade-in">
          <span
            className="inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold"
            style={{
              background: "var(--primary-light)",
              color: "var(--primary)",
            }}
          >
            NEW LISTING • {user.campus.toUpperCase()}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold mt-2">Sell an Item</h1>
          <p className="mt-1.5 text-sm sm:text-base">
            List your item for fellow students at {user.campus}. Clear photos
            and honest condition notes get faster replies.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Form */}
          <section
            className="lg:col-span-7 rounded-3xl p-6 sm:p-8 border animate-fade-in"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-md)",
            }}
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
                >
                  Product Name
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Example: Engineering Textbook or Scientific Calculator"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  placeholder="Share edition details, accessories included, or preferred campus pickup spot..."
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="price"
                    className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
                  >
                    Price (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] font-semibold">
                      ₹
                    </span>
                    <input
                      id="price"
                      type="number"
                      min="1"
                      placeholder="250"
                      value={price}
                      onChange={(event) => setPrice(event.target.value)}
                      required
                      className="pl-8"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="category"
                    className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
                  >
                    Category
                  </label>
                  <select
                    id="category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Books">Books</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Bags">Bags</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Sports">Sports</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="condition"
                    className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
                  >
                    Condition
                  </label>
                  <select
                    id="condition"
                    value={condition}
                    onChange={(event) => setCondition(event.target.value)}
                    required
                  >
                    <option value="">Select condition</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Used">Used</option>
                  </select>
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label
                  htmlFor="image"
                  className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
                >
                  Product Photo
                </label>
                <input
                  id="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="text-sm file:mr-4 file:rounded-lg file:border-0 file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:bg-[var(--primary-light)] file:text-[var(--primary)] hover:file:opacity-90"
                />
                <p className="mt-1.5 text-xs text-[var(--muted)]">
                  JPG, PNG, or WEBP • Maximum 5 MB.
                </p>
              </div>

              {message && (
                <div
                  role="status"
                  className="rounded-xl px-4 py-3 text-sm font-medium border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  style={
                    success
                      ? {
                        background: "rgba(22, 163, 74, 0.10)",
                        color: "var(--success)",
                        borderColor: "rgba(22, 163, 74, 0.25)",
                      }
                      : {
                        background: "rgba(220, 38, 38, 0.10)",
                        color: "var(--danger)",
                        borderColor: "rgba(220, 38, 38, 0.25)",
                      }
                  }
                >
                  <span>{message}</span>
                  {success && (
                    <Link
                      href="/my-listings"
                      className="underline font-semibold shrink-0"
                    >
                      View My Listings →
                    </Link>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn w-full py-3.5 text-sm sm:text-base"
              >
                {submitting ? "Listing Item..." : "Publish Campus Listing"}
              </button>
            </form>
          </section>

          {/* Right: Live Card Preview */}
          <aside className="lg:col-span-5 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider font-semibold text-[var(--muted)]">
                Live Feed Card Preview
              </span>
              <span className="text-xs font-mono text-[var(--primary)]">
                {user.campus}
              </span>
            </div>

            <article className="card p-0 overflow-hidden">
              <div className="relative h-56 bg-[var(--surface-secondary)] flex items-center justify-center overflow-hidden">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Product preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-[var(--muted)]">
                    <span className="text-3xl opacity-60">📦</span>
                    <span className="text-xs font-mono">
                      Photo preview appears here
                    </span>
                  </div>
                )}

                {condition && (
                  <span
                    className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md border"
                    style={{
                      background:
                        "color-mix(in srgb, var(--surface) 88%, transparent)",
                      borderColor: "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    {condition}
                  </span>
                )}
              </div>

              <div className="p-5">
                <span
                  className="inline-block text-xs font-mono font-semibold uppercase tracking-wider"
                  style={{ color: "var(--primary)" }}
                >
                  {category || "CATEGORY"}
                </span>

                <h3 className="mt-1 text-lg font-bold line-clamp-2">
                  {name.trim() || "Your Item Title"}
                </h3>

                <p className="mt-1.5 text-xs line-clamp-2">
                  {description.trim() ||
                    "Your description and campus pickup details will appear here."}
                </p>

                <p className="mt-3 text-xl font-bold text-[var(--foreground)]">
                  ₹{price ? Number(price).toLocaleString("en-IN") : "0"}
                </p>

                <div
                  className="mt-4 pt-3.5 border-t flex items-center justify-between text-xs text-[var(--muted)]"
                  style={{ borderColor: "var(--border)" }}
                >
                  <span>Seller: {user.name}</span>
                  <span className="font-mono">{user.campus}</span>
                </div>
              </div>
            </article>
          </aside>
        </div>
      </div>
    </main>
  );
}