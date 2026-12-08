import Link from "next/link";

export default function NotFound() {
    return (
        <main className="min-h-screen flex flex-col campus-grid-bg">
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

                    <Link href="/home" className="btn btn-secondary text-sm px-3.5 py-2">
                        ← Campus Feed
                    </Link>
                </div>
            </header>

            <div className="max-w-xl w-full mx-auto px-4 sm:px-6 py-20 flex-1 flex items-center justify-center">
                <div className="card p-8 sm:p-10 text-center w-full animate-fade-in">
                    <span
                        className="inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold"
                        style={{
                            background: "var(--primary-light)",
                            color: "var(--primary)",
                        }}
                    >
                        404 • PAGE NOT FOUND
                    </span>

                    <h1 className="mt-4 text-3xl sm:text-4xl font-bold">
                        Lost on campus?
                    </h1>

                    <p className="mt-2.5 text-sm sm:text-base">
                        This listing or page may have been sold, removed, or moved to a
                        new spot.
                    </p>

                    <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
                        <Link href="/home" className="btn text-sm px-5 py-3">
                            Browse Campus Feed
                        </Link>
                        <Link
                            href="/my-listings"
                            className="btn btn-secondary text-sm px-5 py-3"
                        >
                            My Listings
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );
}