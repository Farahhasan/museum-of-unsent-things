import Link from "next/link";

/**
 * A gentle closing message, shown where a visit naturally ends (the end of the gallery wall and the
 * last room). It is just text on the page: no pop-up, no animation, no extra page to walk through.
 */
export default function ClosingNote({ dark = false, className = "", showLink = true }: { dark?: boolean; className?: string; showLink?: boolean }) {
  return (
    <aside aria-labelledby="closing-h" className={`mx-auto max-w-xl text-center ${className}`}>
      <div aria-hidden className={`mx-auto h-px w-24 ${dark ? "bg-[#d6b98c]/50" : "bg-gold"}`} />
      <h2 id="closing-h" className={`display mt-10 text-[clamp(1.6rem,3.6vw,2.2rem)] italic leading-snug ${dark ? "text-[#efe4d2]" : "text-umber"}`}>
        You have reached the end of this little museum.
      </h2>
      <div className={`mt-6 space-y-4 font-text text-lg leading-relaxed ${dark ? "text-[#d9ccb8]" : "text-brown"}`}>
        <p>Perhaps you found something familiar. Perhaps you found something you didn’t know you were looking for.</p>
        <p>Whatever it was, you can leave it here for a while.</p>
        <p className="italic">Take care of yourself on the way out.</p>
      </div>
      {showLink && <Link
        href="/a-word"
        className={`mt-8 inline-block text-[0.7rem] uppercase tracking-[0.22em] underline decoration-1 underline-offset-[6px] ${dark ? "text-[#e9dcc8] decoration-[#d6b98c]/60" : "text-rose-deep decoration-rose-deep/40"}`}
      >
        Leave a word before you go
      </Link>}
    </aside>
  );
}
