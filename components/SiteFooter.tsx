import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="mt-24 bg-forest text-ivory">
      <div aria-hidden className="h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
        <div>
          <p className="display text-3xl text-ivory">The Museum of Unsent Things</p>
          <p className="mt-4 max-w-sm font-serif text-lg italic text-gold">An idea imagined and created by Farah.</p>
          <Link href="/a-word" className="mt-8 inline-block text-[0.68rem] uppercase tracking-[0.22em] text-ivory/85 underline decoration-gold/50 underline-offset-[6px] hover:text-ivory">
            A word before you leave
          </Link>
        </div>
        <nav aria-label="Rooms of the museum">
          <p className="eyebrow mb-4 !text-gold">Rooms</p>
          <ul className="space-y-2 text-sm text-ivory/85">
            <li><Link className="link-underline" href="/museum">The Gallery</Link></li>
            <li><Link className="link-underline" href="/explore">Explore Stories</Link></li>
            <li><Link className="link-underline" href="/collections">Collections</Link></li>
            <li><Link className="link-underline" href="/listening-room">The Listening Room</Link></li>
            <li><Link className="link-underline" href="/letter">The Letter That Never Arrived</Link></li>
          </ul>
        </nav>
        <nav aria-label="Your things">
          <p className="eyebrow mb-4 !text-gold">Yours</p>
          <ul className="space-y-2 text-sm text-ivory/85">
            <li><Link className="link-underline" href="/leave">Leave something behind</Link></li>
            <li><Link className="link-underline" href="/confessions">The confessions wing</Link></li>
            <li><Link className="link-underline" href="/reading-list">Your reading list</Link></li>
            <li><Link className="link-underline" href="/private">Kept private</Link></li>
            <li><Link className="link-underline" href="/about#privacy">Privacy &amp; care</Link></li>
            <li><Link className="link-underline" href="/about#contact">Contact the creator</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-ivory/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-ivory/75 md:flex-row md:justify-between md:px-10">
          <p>Exhibits marked “Fictional demonstration” were written by the museum to show how pieces are displayed.</p>
          <p>
            If you are struggling, please reach out to someone you trust or a local crisis line.{" "}
            <Link href="/about#care" className="underline text-ivory/90">Support</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
