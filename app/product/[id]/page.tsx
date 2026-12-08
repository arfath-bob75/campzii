import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import ContactSellerButton from "@/app/components/ContactSellerButton";

type Product = {
  id: number;
  seller_id: number;
  name: string;
  description: string | null;
  price: string;
  category: string;
  condition: string;
  campus: string;
  status: string;
  created_at: string;
  seller_name: string;
  seller_email: string;
};

type ProductImage = {
  id: number;
  product_id: number;
  image_url: string;
  created_at: string;
};

async function getProduct(
  id: string,
  cookieHeader: string
): Promise<Product | null> {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    const response = await fetch(`${baseUrl}/api/products/${id}`, {
      cache: "no-store",
      headers: {
        Cookie: cookieHeader,
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.product || null;
  } catch (error) {
    console.error("Product fetch error:", error);
    return null;
  }
}

async function getProductImages(
  id: string,
  cookieHeader: string
): Promise<ProductImage[]> {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    const response = await fetch(`${baseUrl}/api/products/${id}/images`, {
      cache: "no-store",
      headers: {
        Cookie: cookieHeader,
      },
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return data.images || [];
  } catch (error) {
    console.error("Product images fetch error:", error);
    return [];
  }
}

function ProductNavbar() {
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        background: "color-mix(in srgb, var(--surface) 88%, transparent)",
        borderColor: "var(--border)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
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

          <Link href="/home" className="btn btn-secondary text-sm px-3.5 py-2">
            ← Back to Feed
          </Link>
        </nav>
      </div>
    </header>
  );
}

async function ProductDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const cookieStore = await cookies();

  const cookieHeader = cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join("; ");

  const product = await getProduct(id, cookieHeader);

  if (!product) {
    notFound();
  }

  const images = await getProductImages(id, cookieHeader);
  const mainImage = images.length > 0 ? images[0].image_url : null;
  const isAvailable = product.status === "available";

  return (
    <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-mono text-[var(--muted)] mb-6">
        <Link href="/home" className="hover:text-[var(--primary)]">
          Campus Feed
        </Link>
        <span>/</span>
        <span className="text-[var(--primary)] font-semibold uppercase">
          {product.category}
        </span>
        <span>/</span>
        <span className="truncate max-w-[200px] sm:max-w-xs">
          {product.name}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
        {/* Left: Product Image & Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className="rounded-3xl border overflow-hidden relative"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-md)",
            }}
          >
            <div className="h-[360px] sm:h-[460px] bg-[var(--surface-secondary)] flex items-center justify-center relative">
              {mainImage ? (
                <img
                  src={mainImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-[var(--muted)]">
                  <span className="text-4xl opacity-50">📦</span>
                  <span className="text-xs font-mono">No image uploaded</span>
                </div>
              )}

              <span
                className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur-md border"
                style={
                  isAvailable
                    ? {
                      background:
                        "color-mix(in srgb, var(--surface) 88%, transparent)",
                      color: "var(--success)",
                      borderColor: "rgba(22, 163, 74, 0.3)",
                    }
                    : {
                      background:
                        "color-mix(in srgb, var(--surface) 88%, transparent)",
                      color: "var(--muted)",
                      borderColor: "var(--border)",
                    }
                }
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    background: isAvailable
                      ? "var(--success)"
                      : "var(--muted)",
                  }}
                />
                {isAvailable ? "Available on Campus" : "Sold"}
              </span>
            </div>
          </div>

          {/* Additional Images */}
          {images.length > 1 && (
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] mb-2.5">
                More Photos ({images.length - 1})
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {images.slice(1).map((image) => (
                  <div
                    key={image.id}
                    className="h-24 sm:h-28 rounded-2xl border overflow-hidden bg-[var(--surface)]"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <img
                      src={image.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Product Information & Seller */}
        <div
          className="lg:col-span-6 rounded-3xl border p-6 sm:p-8 space-y-6"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <div>
            <span
              className="inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold uppercase tracking-wider"
              style={{
                background: "var(--primary-light)",
                color: "var(--primary)",
              }}
            >
              {product.category}
            </span>

            <h1 className="mt-3 text-2xl sm:text-4xl font-bold leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-bold text-[var(--foreground)]">
                ₹{product.price}
              </span>
              <span className="text-xs font-mono text-[var(--muted)]">
                • Direct campus meetup
              </span>
            </div>
          </div>

          {/* Condition & Campus Tiles */}
          <div className="grid grid-cols-2 gap-3.5">
            <div
              className="rounded-2xl p-4 border"
              style={{
                background: "var(--surface-secondary)",
                borderColor: "var(--border)",
              }}
            >
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                Condition
              </p>
              <p className="mt-1 font-bold text-sm sm:text-base text-[var(--foreground)]">
                {product.condition}
              </p>
            </div>

            <div
              className="rounded-2xl p-4 border"
              style={{
                background: "var(--surface-secondary)",
                borderColor: "var(--border)",
              }}
            >
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                Campus
              </p>
              <p className="mt-1 font-bold text-sm sm:text-base text-[var(--foreground)]">
                {product.campus}
              </p>
            </div>
          </div>

          {/* Description */}
          <div
            className="pt-5 border-t"
            style={{ borderColor: "var(--border)" }}
          >
            <h2 className="text-sm font-mono uppercase tracking-wider text-[var(--muted)]">
              Description
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[var(--foreground)] whitespace-pre-line leading-relaxed">
              {product.description || "No description provided by seller."}
            </p>
          </div>

          {/* Seller Card */}
          <div
            className="pt-5 border-t"
            style={{ borderColor: "var(--border)" }}
          >
            <h2 className="text-sm font-mono uppercase tracking-wider text-[var(--muted)] mb-3">
              Listed By
            </h2>

            <div
              className="rounded-2xl p-4 border flex items-center gap-3.5"
              style={{
                background: "var(--surface-secondary)",
                borderColor: "var(--border)",
              }}
            >
              <div
                className="h-11 w-11 rounded-full flex items-center justify-center text-base font-bold shrink-0"
                style={{
                  background: "var(--primary)",
                  color: "#ffffff",
                }}
              >
                {product.seller_name?.[0]?.toUpperCase() || "S"}
              </div>

              <div className="min-w-0">
                <p className="font-bold text-sm sm:text-base text-[var(--foreground)] truncate">
                  {product.seller_name}
                </p>
                <p className="text-xs text-[var(--muted)] truncate">
                  {product.seller_email}
                </p>
              </div>
            </div>
          </div>

          {/* Contact Seller Action */}
          <div className="pt-1">
            <ContactSellerButton productId={product.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-screen flex flex-col">
      <ProductNavbar />
      <Suspense
        fallback={
          <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-16 flex-1 flex items-center justify-center">
            <p className="text-sm font-mono text-[var(--muted)]">
              Loading listing details...
            </p>
          </div>
        }
      >
        <ProductDetailsContent params={params} />
      </Suspense>
    </main>
  );
}