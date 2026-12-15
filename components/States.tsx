import Link from "next/link";

/** The museum's loading animation: a line of ink writing itself, then fading. */
export function ArchiveLoader({ label = "Opening the archive…", dark = false }: { label?: string; dark?: boolean }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center justify-center gap-5 py-24">
      <svg className="quill-line" width="220" height="60" viewBox="0 0 220 60" aria-hidden>
        <path
          d="M6 38 C 26 8, 40 52, 58 30 S 86 10, 98 34 S 126 48, 140 26 S 170 14, 184 32 S 204 40, 214 22"
          fill="none"
          stroke={dark ? "#c9a46a" : "#6e5442"}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <p className={`font-serif text-lg italic ${dark ? "text-[#d8ccb8]" : "text-brown-soft"}`}>{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  children,
  action,
  dark = false,
}: {
  title: string;
  children?: React.ReactNode;
  action?: { href: string; label: string };
  dark?: boolean;
}) {
  return (
    <div className="mx-auto max-w-md py-20 text-center animate-fade-up">
      <svg width="88" height="64" viewBox="0 0 88 64" className="mx-auto" aria-hidden>
        <rect x="4" y="10" width="80" height="50" fill="none" stroke={dark ? "#a89a85" : "#b8a487"} strokeWidth="1" />
        <path d="M4 10 L44 40 L84 10" fill="none" stroke={dark ? "#a89a85" : "#b8a487"} strokeWidth="1" />
        <circle cx="44" cy="6" r="2" fill={dark ? "#c9a46a" : "#a8676a"} />
      </svg>
      <h3 className={`display mt-6 text-3xl ${dark ? "text-[#f0e7d8]" : "text-umber"}`}>{title}</h3>
      {children && <div className={`mt-3 font-serif text-lg italic ${dark ? "text-[#a89a85]" : "text-brown-soft"}`}>{children}</div>}
      {action && (
        <Link href={action.href} className={`btn ${dark ? "btn-light" : "btn-ghost"} mt-8`}>
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-md py-20 text-center">
      <p className="display text-3xl text-umber">The archive is quiet for a moment.</p>
      <p className="mt-3 text-brown-soft">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-ghost mt-8">
          Try again
        </button>
      )}
    </div>
  );
}

export function PageIntro({ eyebrow, title, children, align = "center" }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode; align?: "center" | "left" }) {
  return (
    <header className={`mx-auto max-w-3xl px-5 pt-16 pb-12 md:pt-24 ${align === "center" ? "text-center" : ""} ink-reveal`}>
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display mt-5 text-5xl text-umber md:text-7xl">{title}</h1>
      {children && <div className="mt-6 font-serif text-xl italic leading-relaxed text-brown-soft md:text-2xl">{children}</div>}
    </header>
  );
}
