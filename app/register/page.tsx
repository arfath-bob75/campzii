"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CampziiLogo from "@/app/components/CampziiLogo";
export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [campus, setCampus] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setSuccess(false);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          campus,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setMessage(data.message || "Account created successfully! You can now log in.");
        setName("");
        setEmail("");
        setPassword("");
        setCampus("");
      } else {
        setMessage(data.error || data.message || "Registration failed.");
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen flex flex-col justify-between campus-grid-bg overflow-hidden px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Header */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between mb-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl overflow-hidden bg-white border border-[var(--border)] flex items-center justify-center shadow-sm p-1 shrink-0">
            <img
              src="/images/campzii-logo.webp"
              alt="Campzii Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight block leading-none text-[var(--foreground)]">
              Campzii
            </span>
            <span className="text-xs font-mono text-[var(--muted)]">
              CAMPUS EXCHANGE
            </span>
          </div>
        </Link>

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

      {/* Split Card */}
      <section className="w-full max-w-6xl mx-auto my-auto animate-fade-in">
        <div
          className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-lg)",
          }}
        >
          {/* Left Branding Panel */}
          <div
            className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 text-white relative overflow-hidden"
            style={{
              background:
                "linear-gradient(145deg, var(--primary), #7c4dff 55%, #c4459b)",
            }}
          >
            <div className="space-y-5 relative z-10">
              <span className="inline-block text-xs font-mono uppercase tracking-widest px-3 py-1 rounded-full bg-white/15">
                YOUR CAMPUS. YOUR COMMUNITY.
              </span>

              <h1 className="text-white text-4xl xl:text-5xl font-bold leading-tight">
                College life,{" "}
                <span className="underline decoration-amber-300/80 underline-offset-4">
                  connected.
                </span>
              </h1>

              <p className="text-white/85 text-base max-w-md">
                Buy, sell, exchange, and discover things around your campus.
                Everything your college community needs, all in one place.
              </p>

              <div className="space-y-3 pt-3 text-sm text-white/95">
                <div className="flex items-center gap-3">
                  <span className="h-6 w-6 rounded-lg bg-white/15 flex items-center justify-center text-xs font-mono">
                    ✦
                  </span>
                  <span>Discover your campus community</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="h-6 w-6 rounded-lg bg-white/15 flex items-center justify-center text-xs font-mono">
                    ✦
                  </span>
                  <span>Buy, sell, and swap items with ease</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="h-6 w-6 rounded-lg bg-white/15 flex items-center justify-center text-xs font-mono">
                    ✦
                  </span>
                  <span>Make campus life simpler between classes</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-white/75 relative z-10 pt-8">
              Made for students, powered by campus community.
            </p>
          </div>

          {/* Right Registration Form */}
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center">
            <div className="w-full max-w-md mx-auto">
              <div className="mb-6">
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold"
                  style={{
                    background: "var(--primary-light)",
                    color: "var(--primary)",
                  }}
                >
                  ✨ LET&apos;S GET STARTED
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold mt-3">
                  Create your account
                </h2>
                <p className="mt-1 text-sm">
                  Join your campus marketplace in under a minute.
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
                  >
                    Full name
                  </label>
                  <input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
                  >
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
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
                    placeholder="Create a password (min. 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>

                <div>
                  <label
                    htmlFor="campus"
                    className="block text-sm font-medium mb-1.5 text-[var(--foreground)]"
                  >
                    College / Campus
                  </label>
                  <input
                    id="campus"
                    type="text"
                    placeholder="Enter your college or campus name"
                    value={campus}
                    onChange={(e) => setCampus(e.target.value)}
                    required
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
                  className="btn w-full py-3 text-sm sm:text-base mt-1"
                  disabled={loading}
                >
                  <span>{loading ? "Creating account..." : "Create account"}</span>
                  {!loading && <span aria-hidden="true">→</span>}
                </button>
              </form>

              <div
                className="mt-6 pt-5 border-t text-center text-sm text-[var(--muted)]"
                style={{ borderColor: "var(--border)" }}
              >
                <span>Already have an account? </span>
                <Link
                  href="/"
                  className="font-semibold underline-offset-4 hover:underline"
                  style={{ color: "var(--primary)" }}
                >
                  Log in
                </Link>
              </div>

              <p className="text-center text-xs text-[var(--muted)] mt-4">
                By creating an account, you agree to use Campzii responsibly
                and respectfully on campus.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="w-full max-w-6xl mx-auto pt-6 text-center sm:text-left text-xs text-[var(--muted)]">
        Campzii • Buy. Sell. Exchange. On your campus.
      </footer>
    </main>
  );
}