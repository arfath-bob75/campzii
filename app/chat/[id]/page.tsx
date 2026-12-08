"use client";

import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Conversation = {
  id: number;
  product_id: number;
  buyer_id: number;
  seller_id: number;
  status: string;
  created_at: string;
  product_name: string;
  product_price: string;
  product_status: string;
  buyer_name: string;
  seller_name: string;
};

type Message = {
  id: number;
  conversation_id: number;
  sender_id: number;
  message: string;
  created_at: string;
  sender_name: string;
};

const BUYER_QUICK_CHIPS = [
  "Hi! Is this still available?",
  "Can we meet at the Main Library?",
  "Is the price slightly negotiable?",
  "Available on campus today after 4 PM?",
];

const SELLER_QUICK_CHIPS = [
  "Yes, it's still available!",
  "Let's meet near the Main Canteen.",
  "Works for me—what time suits you?",
  "I can bring it to campus tomorrow.",
];

function ChatPageContent() {
  const params = useParams<{ id: string }>();
  const conversationId = params?.id;

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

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

  async function loadConversation() {
    if (!conversationId) return;

    try {
      const response = await fetch(`/api/conversations/${conversationId}`);
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = "/";
          return;
        }

        setError(data.message || "Failed to load conversation");
        return;
      }

      setConversation(data.conversation);
      setCurrentUserId(data.currentUserId);
    } catch (err) {
      console.error("Conversation loading error:", err);
      setError("Something went wrong while loading the chat.");
    }
  }

  async function loadMessages() {
    if (!conversationId) return;

    try {
      const response = await fetch(
        `/api/messages?conversationId=${conversationId}`
      );
      const data = await response.json();

      if (!response.ok) {
        return;
      }

      setMessages(data.messages || []);
    } catch (err) {
      console.error("Messages loading error:", err);
    }
  }

  useEffect(() => {
    if (!conversationId) return;

    let cancelled = false;

    async function loadChat() {
      await loadConversation();
      await loadMessages();

      if (!cancelled) {
        setLoading(false);
      }
    }

    loadChat();

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) return;

    const interval = setInterval(() => {
      loadMessages();
    }, 3000);

    return () => {
      clearInterval(interval);
    };
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function handleSendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!message.trim() || sending || !conversationId) {
      return;
    }

    setSending(true);

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversationId: Number(conversationId),
          message: message.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to send message");
        await loadConversation();
        return;
      }

      setMessage("");
      await loadMessages();
    } catch (err) {
      console.error("Send message error:", err);
      alert("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  function handleChipSelect(chipText: string) {
    setMessage(chipText);
    inputRef.current?.focus();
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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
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

            <Link href="/chat" className="btn btn-secondary text-sm px-3.5 py-2">
              ← Chats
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
          Loading conversation...
        </p>
      </main>
    );
  }

  if (error || !conversation) {
    return (
      <main className="min-h-screen flex flex-col">
        {renderNavbar()}
        <div className="max-w-2xl w-full mx-auto px-4 sm:px-6 py-16 flex-1">
          <div className="card p-8 text-center">
            <h1 className="text-xl font-bold">Unable to open chat</h1>
            <p className="mt-2 text-sm">
              {error || "Conversation not found."}
            </p>
            <Link href="/chat" className="btn mt-6 text-sm">
              Back to Chats
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isSold = conversation.product_status !== "available";
  const isBuyer = currentUserId === conversation.buyer_id;
  const otherPerson = isBuyer
    ? conversation.seller_name
    : conversation.buyer_name;
  const quickChips = isBuyer ? BUYER_QUICK_CHIPS : SELLER_QUICK_CHIPS;

  return (
    <main className="min-h-screen flex flex-col">
      {renderNavbar()}

      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 flex flex-col animate-fade-in">
        {/* Product Header Card */}
        <div
          className="rounded-2xl border p-4 sm:p-5 mb-4"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                Listing Thread
              </p>
              <h1 className="mt-0.5 text-lg sm:text-xl font-bold">
                {conversation.product_name}
              </h1>
              <p className="mt-0.5 text-base font-bold text-[var(--primary)]">
                ₹{conversation.product_price}
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center">
              {isSold ? (
                <span
                  className="rounded-full px-3 py-1 text-xs font-semibold border"
                  style={{
                    background: "var(--surface-secondary)",
                    borderColor: "var(--border)",
                    color: "var(--muted)",
                  }}
                >
                  Sold
                </span>
              ) : (
                <span
                  className="rounded-full px-3 py-1 text-xs font-semibold"
                  style={{
                    background: "rgba(22, 163, 74, 0.12)",
                    color: "var(--success)",
                  }}
                >
                  Available
                </span>
              )}

              <Link
                href={`/product/${conversation.product_id}`}
                className="btn btn-secondary text-xs sm:text-sm px-3.5 py-2"
              >
                View Listing →
              </Link>
            </div>
          </div>
        </div>

        {/* Sold Notice */}
        {isSold && (
          <div
            className="rounded-2xl border px-5 py-4 mb-4"
            style={{
              background: "var(--surface-secondary)",
              borderColor: "var(--border)",
            }}
          >
            <p className="font-semibold text-sm text-[var(--foreground)]">
              This item has been marked as sold.
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
              New messages are disabled for this thread, though your earlier
              messages remain visible.
            </p>
          </div>
        )}

        {/* Chat Container */}
        <div
          className="rounded-3xl border flex-1 flex flex-col min-h-[480px] overflow-hidden"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          {/* Peer Bar */}
          <div
            className="px-5 py-3.5 border-b flex items-center justify-between gap-3"
            style={{
              background: "var(--surface-secondary)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
                style={{ background: "var(--primary)" }}
              >
                {otherPerson?.[0]?.toUpperCase() || "S"}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-[var(--foreground)]">
                    {otherPerson}
                  </p>
                  <span
                    className="text-[11px] font-mono px-2 py-0.5 rounded-full"
                    style={{
                      background: "var(--primary-light)",
                      color: "var(--primary)",
                    }}
                  >
                    ✓ Campus Peer
                  </span>
                </div>
                <p className="text-xs font-mono text-[var(--muted)]">
                  {isBuyer ? "Seller" : "Buyer"} • Live updates every 3s
                </p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 relative"
            style={{
              backgroundImage: `
                radial-gradient(circle at 88% 12%, color-mix(in srgb, var(--primary) 11%, transparent), transparent 42%),
                radial-gradient(circle at 14% 88%, color-mix(in srgb, var(--primary) 7%, transparent), transparent 38%),
                radial-gradient(color-mix(in srgb, var(--foreground) 9%, transparent) 1px, transparent 1px)
              `,
              backgroundSize: "100% 100%, 100% 100%, 20px 20px",
            }}
          >
            {messages.length === 0 ? (
              <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-4 relative z-10">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  No messages yet
                </p>
                <p className="text-xs text-[var(--muted)] mt-1">
                  Tap a quick campus prompt below or write a message about{" "}
                  {conversation.product_name}.
                </p>
              </div>
            ) : (
              messages.map((item) => {
                const isMine = item.sender_id === currentUserId;

                return (
                  <div
                    key={item.id}
                    className={`flex relative z-10 ${isMine ? "justify-end" : "justify-start"
                      }`}
                  >
                    <div
                      className="max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-3 border shadow-xs"
                      style={
                        isMine
                          ? {
                            background: "var(--primary)",
                            color: "#ffffff",
                            borderColor: "var(--primary)",
                          }
                          : {
                            background:
                              "color-mix(in srgb, var(--surface-secondary) 92%, var(--surface))",
                            color: "var(--foreground)",
                            borderColor: "var(--border)",
                          }
                      }
                    >
                      {!isMine && (
                        <p
                          className="text-[11px] font-semibold mb-1"
                          style={{ color: "var(--muted)" }}
                        >
                          {item.sender_name}
                        </p>
                      )}

                      <p
                        className="text-sm font-medium whitespace-pre-wrap break-words leading-relaxed"
                        style={{
                          color: isMine ? "#ffffff" : "var(--foreground)",
                        }}
                      >
                        {item.message}
                      </p>

                      <p
                        className="mt-1.5 text-[11px] font-mono"
                        style={{
                          color: isMine
                            ? "rgba(255, 255, 255, 0.85)"
                            : "var(--muted)",
                        }}
                      >
                        {new Date(item.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Meetup Prompts & Input */}
          {!isSold ? (
            <div
              className="border-t"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="px-3.5 sm:px-4 pt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)] shrink-0">
                  Quick:
                </span>
                {quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleChipSelect(chip)}
                    className="text-xs px-3 py-1.5 rounded-full border shrink-0 transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
                    style={{
                      background: "var(--surface-secondary)",
                      borderColor: "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-3.5 sm:p-4 flex gap-2.5 sm:gap-3"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Write a message on campus..."
                  disabled={sending}
                  className="flex-1"
                />

                <button
                  type="submit"
                  disabled={sending || !message.trim()}
                  className="btn px-5 py-3 text-sm shrink-0"
                >
                  {sending ? "Sending..." : "Send"}
                </button>
              </form>
            </div>
          ) : (
            <div
              className="border-t px-5 py-4 text-center"
              style={{
                background: "var(--surface-secondary)",
                borderColor: "var(--border)",
              }}
            >
              <p className="text-xs sm:text-sm text-[var(--muted)]">
                Messaging is disabled because this item has been sold.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center campus-grid-bg">
          <p className="text-sm font-mono text-[var(--muted)]">
            Loading conversation...
          </p>
        </main>
      }
    >
      <ChatPageContent />
    </Suspense>
  );
}