import Link from "next/link";

type CampziiLogoProps = {
    href?: string;
    subtitle?: string;
    size?: "sm" | "md";
};

export default function CampziiLogo({
    href = "/home",
    subtitle,
    size = "sm",
}: CampziiLogoProps) {
    const boxSize = size === "md" ? "h-11 w-11" : "h-9 w-9";

    const content = (
        <div className="flex items-center gap-2.5">
            <div
                className={`${boxSize} rounded-xl overflow-hidden bg-white border border-[var(--border)] flex items-center justify-center shadow-sm p-1 shrink-0`}
            >
                <img
                    src="/images/campzii.logo.webp"
                    alt="Campzii Logo"
                    className="h-full w-full object-contain"
                />
            </div>

            <div>
                <span className="text-xl font-bold tracking-tight block leading-none text-[var(--foreground)]">
                    Campzii
                </span>
                {subtitle && (
                    <span className="text-xs font-mono text-[var(--muted)] block mt-0.5">
                        {subtitle}
                    </span>
                )}
            </div>
        </div>
    );

    if (!href) return content;

    return <Link href={href}>{content}</Link>;
}