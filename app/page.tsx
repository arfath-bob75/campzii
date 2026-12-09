"use client";

import { FormEvent, useEffect, useState } from "react";

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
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

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setSuccess(false);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed");
        return;
      }

      setSuccess(true);
      setMessage("Login successful! Redirecting to campus feed...");

      setTimeout(() => {
        window.location.href = "/home";
      }, 500);
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen flex flex-col justify-between campus-grid-bg overflow-hidden">
      {/* Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl overflow-hidden bg-white border border-[var(--border)] flex items-center justify-center shadow-sm p-1">
            <img
              src="/images/campzii-logo.webp"
              alt="Campzii Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight block leading-none">
              Campzii
            </span>
            <span className="text-xs font-mono text-[var(--muted)]">
              CAMPUS EXCHANGE
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="btn btn-secondary text-sm px-3.5 py-2"
        >
          {darkMode ? (
            <>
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
              <span>Light</span>
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
              </svg>
              <span>Dark</span>
            </>
          )}
        </button>
      </header>

      {/* Main Split Content */}
      <section className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Showcase Column */}
        <div className="lg:col-span-7 space-y-6 animate-fade-in">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-medium border"
            style={{
              background: "var(--primary-light)",
              color: "var(--primary)",
              borderColor: "color-mix(in srgb, var(--primary) 28%, transparent)",
            }}
          >
            <span className="h-2 w-2 rounded-full bg-[var(--success)]" />
            PEERS ONLY • ZERO SHIPPING HASSLE
          </div>

          <h1 className="max-w-xl">
            Buy, sell, and swap gear right on{" "}
            <span style={{ color: "var(--primary)" }}>your campus.</span>
          </h1>

          <p className="max-w-lg text-base sm:text-lg">
            Pass along semester textbooks, lab kits, monitors, and dorm setup
            essentials directly to fellow students—or trade items you no longer
            need.
          </p>

          {/* Preview Bento Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 max-w-xl">
            <div className="card p-4">
              <span className="text-xs font-mono uppercase tracking-wider text-[var(--primary)] font-semibold">
                01 • Buy
              </span>
              <p className="mt-1.5 text-sm font-semibold text-[var(--foreground)]">
                Student-priced finds
              </p>
              <p className="mt-1 text-xs">
                Books, calculators, and tech from seniors finishing semesters.
              </p>
            </div>

            <div className="card p-4">
              <span className="text-xs font-mono uppercase tracking-wider text-[var(--primary)] font-semibold">
                02 • Sell
              </span>
              <p className="mt-1.5 text-sm font-semibold text-[var(--foreground)]">
                List in seconds
              </p>
              <p className="mt-1 text-xs">
                Upload photos, set a fair price, and manage listings in one spot.
              </p>
            </div>

            <div className="card p-4">
              <span className="text-xs font-mono uppercase tracking-wider text-[var(--primary)] font-semibold">
                03 • Exchange
              </span>
              <p className="mt-1.5 text-sm font-semibold text-[var(--foreground)]">
                Direct campus swaps
              </p>
              <p className="mt-1 text-xs">
                Message classmates directly and meet up between classes.
              </p>
            </div>
          </div>
        </div>

        {/* Right Login Card */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto lg:ml-auto animate-fade-in">
          <div
            className="rounded-3xl p-7 sm:p-8 border"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-lg)",
            }}
          >
            <div className="mb-6">
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--primary)] font-semibold mb-1">
                Welcome Back
              </p>
              <h2 className="text-2xl font-bold">Student Login</h2>
              <p className="mt-1 text-sm">
                Sign in to browse listings, post items, or chat with peers.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
                >
                  College Email
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@college.edu"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-[var(--foreground)]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>

              {message && (
                <div
                  role="status"
                  className="rounded-xl px-4 py-3 text-sm font-medium border"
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
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn w-full py-3 text-sm sm:text-base mt-1"
              >
                {loading ? "Logging in..." : "Login to Campzii"}
              </button>
            </form>

            <div
              className="mt-6 pt-5 border-t text-center text-sm text-[var(--muted)]"
              style={{ borderColor: "var(--border)" }}
            >
              <span>New to Campzii? </span>
              <a
                href="/register"
                className="font-semibold underline-offset-4 hover:underline"
                style={{ color: "var(--primary)" }}
              >
                Create a student account
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-5 sm:px-8 pb-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--muted)]">
        <span>Campzii • Buy. Sell. Exchange. On your campus.</span>
        <span className="font-mono"> Arfath Campus Marketplace</span>
      </footer>
    </main>
  );
}