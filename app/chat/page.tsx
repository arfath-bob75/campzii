"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Conversation = {
  id: number;
  product_id: number;
  buyer_id: number;
  seller_id: number;
  status: string;
  created_at: string;
  product_name: string;
  product_price: string;
  buyer_name: string;
  seller_name: string;
  last_message: string | null;
  last_message_at: string | null;
};

type User = {
  id: number;
  name: string;
  email: string;
  campus: string;
};

export default function ChatListPage() {
  const [user, setUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);

  const [roleFilter, setRoleFilter] = useState<"all" | "buying" | "selling">("all");
  const [search, setSearch] = useState("");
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

  useEffect(() => {
    async function loadData() {
      try {
        const userResponse = await fetch("/api/auth/me");
        const userData = await userResponse.json();

        if (!userResponse.ok) {
          window.location.href = "/";
          return;
        }

        setUser(userData.user);

        const conversationResponse = await fetch("/api/conversations");
        const conversationData = await conversationResponse.json();

        if (!conversationResponse.ok) {
          setError(
            conversationData.message || "Failed to load conversations"
          );
          return;
        }

        setConversations(conversationData.conversations || []);
      } catch (err) {
        console.error("Conversation list error:", err);
        setError("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredConversations = useMemo(() => {
    const term = search.trim().toLowerCase();

    return conversations.filter((conversation) => {
      const isBuyer = conversation.buyer_id === user?.id;

      if (roleFilter === "buying" && !isBuyer) return false;
      if (roleFilter === "selling" && isBuyer) return false;

      if (!term) return true;

      const otherPerson = isBuyer
        ? conversation.seller_name
        : conversation.buyer_name;

      return (
        conversation.product_name.toLowerCase().includes(term) ||
        otherPerson.toLowerCase().includes(term) ||
        conversation.last_message?.toLowerCase().includes(term)
      );
    });
  }, [conversations, roleFilter, search, user?.id]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center campus-grid-bg">
        <p className="text-sm font-mono text-[var(--muted)]">
          Loading campus chats...
        </p>
      </main>
    );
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
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Logo and Campus */}
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/home" className="flex items-center gap-2.5 shrink-0">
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

            {user?.campus && (
              <span
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border truncate"
                style={{
                  background: "var(--surface-secondary)",
                  borderColor: "var(--border)",
                  color: "var(--muted)",
                }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
                {user.campus}
              </span>
            )}
          </div>

          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/my-listings"
              className="px-3 py-2 rounded-xl text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-secondary)] transition"
            >
              My Listings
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
      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 animate-fade-in">
        <div className="mb-8">
          <span
            className="inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold uppercase"
            style={{
              background: "var(--primary-light)",
              color: "var(--primary)",
            }}
          >
            {user?.campus} CAMPUS INBOX
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold mt-2">Your Chats</h1>
          <p className="mt-1.5 text-sm sm:text-base">
            Coordinate campus meetups, ask questions, and finalize buy or
            exchange deals.
          </p>
        </div>

        {error && (
          <div
            role="alert"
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

        {conversations.length === 0 && !error ? (
          <div className="card p-12 text-center max-w-lg mx-auto my-8">
            <div
              className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-2xl"
              style={{
                background: "var(--primary-light)",
                color: "var(--primary)",
              }}
            >
              💬
            </div>

            <h2 className="mt-4 text-xl font-bold">No conversations yet</h2>

            <p className="mt-1.5 text-sm">
              Open any listing on your campus feed and tap{" "}
              <span className="font-semibold text-[var(--foreground)]">
                Contact Seller on Campzii
              </span>{" "}
              to start chatting.
            </p>

            <Link href="/home" className="btn mt-6 text-sm">
              Browse Campus Items
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Search & Role Filter */}
            <div
              className="rounded-2xl p-4 border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex items-center gap-2">
                {(["all", "buying", "selling"] as const).map((tab) => {
                  const active = roleFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setRoleFilter(tab)}
                      className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium capitalize border transition"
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
                      {tab}
                    </button>
                  );
                })}
              </div>

              <div className="sm:w-64">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search item or student..."
                  className="py-2 text-sm"
                />
              </div>
            </div>

            {/* Conversation Cards */}
            {filteredConversations.length === 0 ? (
              <div className="card p-8 text-center">
                <p className="text-sm">
                  No chats match your current filter.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredConversations.map((conversation) => {
                  const isBuyer = conversation.buyer_id === user?.id;
                  const otherPerson = isBuyer
                    ? conversation.seller_name
                    : conversation.buyer_name;

                  return (
                    <Link
                      key={conversation.id}
                      href={`/chat/${conversation.id}`}
                      className="card p-5 block group"
                    >
                      <div className="flex items-start sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div
                            className="h-11 w-11 rounded-2xl flex items-center justify-center text-base font-bold shrink-0 mt-0.5"
                            style={{
                              background: "var(--primary-light)",
                              color: "var(--primary)",
                            }}
                          >
                            {otherPerson?.[0]?.toUpperCase() || "U"}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="font-bold text-base text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors truncate">
                                {conversation.product_name}
                              </h2>

                              <span
                                className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full"
                                style={{
                                  background: "var(--primary-light)",
                                  color: "var(--primary)",
                                }}
                              >
                                {isBuyer ? "Buying" : "Selling"}
                              </span>

                              <span
                                className="text-xs px-2.5 py-0.5 rounded-full border"
                                style={{
                                  background: "var(--surface-secondary)",
                                  borderColor: "var(--border)",
                                  color: "var(--muted)",
                                }}
                              >
                                {conversation.status}
                              </span>
                            </div>

                            <p className="text-xs text-[var(--muted)] mt-1">
                              {isBuyer
                                ? `Seller: ${otherPerson}` : `Buyer: ${otherPerson}`}
                            </p>

                            {conversation.last_message ? (
                              <p className="text-sm text-[var(--foreground)] mt-2 truncate">
                                {conversation.last_message}
                              </p>
                            ) : (
                              <p className="text-xs italic text-[var(--muted)] mt-2">
                                No messages yet — say hello!
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-bold text-base sm:text-lg text-[var(--foreground)]">
                            ₹{conversation.product_price}
                          </p>

                          {conversation.last_message_at && (
                            <p className="text-xs font-mono text-[var(--muted)] mt-1.5">
                              {new Date(
                                conversation.last_message_at
                              ).toLocaleDateString()}
                            </p>
                          )}

                          <span
                            className="inline-block mt-2 text-xs font-semibold"
                            style={{ color: "var(--primary)" }}
                          >
                            Open →
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}