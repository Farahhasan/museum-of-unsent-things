import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-beige/70 bg-cream/60">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
        <div>
          <p className="display text-3xl text-umber">The Museum of Unsent Things</p>
          <p className="mt-4 max-w-sm font-serif text-lg italic text-brown-soft">
            Some things are never meant to be sent. Some things simply deserve a place to exist.
          </p>
        </div>
        <nav aria-label="Rooms of the museum">
          <p className="eyebrow mb-4">Rooms</p>
          <ul className="space-y-2 text-sm text-brown">
            <li><Link className="link-underline" href="/museum">The Gallery</Link></li>
            <li><Link className="link-underline" href="/listening-room">The Listening Room</Link></li>
            <li><Link className="link-underline" href="/letter">The Letter That Never Arrived</Link></li>
            <li><Link className="link-underline" href="/collections">Collections</Link></li>
          </ul>
        </nav>
        <nav aria-label="Your things">
          <p className="eyebrow mb-4">Yours</p>
          <ul className="space-y-2 text-sm text-brown">
            <li><Link className="link-underline" href="/leave">Leave something behind</Link></li>
            <li><Link className="link-underline" href="/reading-list">Your reading list</Link></li>
            <li><Link className="link-underline" href="/private">Kept private</Link></li>
            <li><Link className="link-underline" href="/about#privacy">Privacy &amp; care</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-beige/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-5 pt-6 text-center text-xs text-brown-soft md:flex-row md:justify-between md:px-10 md:text-left">
          <p className="font-serif text-[0.95rem] italic">
            An independent little corner of the internet, created with care by Farah Hasan ·{" "}
            <bdi lang="ar" dir="rtl" className="arabic not-italic">فرح حسن</bdi>.
          </p>
          <Link href="/about#contact" className="link-underline uppercase tracking-[0.18em] text-[0.66rem] text-brown">Contact the Creator</Link>
        </div>
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-brown-soft md:flex-row md:justify-between md:px-10">
          <p>Exhibits marked “Fictional demonstration” were written by the museum to show how pieces are displayed.</p>
          <p>
            If you are struggling, please reach out to someone you trust or a local crisis line. <Link href="/about#care" className="underline">Support</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
