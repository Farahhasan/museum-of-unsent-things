import Link from "next/link";
import HeroAtmosphere from "@/components/HeroAtmosphere";
import IntroCurtain from "@/components/IntroCurtain";
import FeaturedExhibits from "@/components/FeaturedExhibits";
import FeaturedStory from "@/components/FeaturedStory";
import { COLLECTIONS } from "@/lib/taxonomy";

export default function Home() {
  return (
    <>
      <IntroCurtain />

      {/* Hero */}
      <section aria-labelledby="hero-title" className="relative -mt-[73px] flex min-h-[100svh] items-center justify-center overflow-hidden pt-[73px]">
        <HeroAtmosphere />
        <div className="relative z-10 mx-auto max-w-5xl px-5 text-center">
          <p className="eyebrow animate-fade-in [animation-delay:.3s]">Est. for everything that stayed</p>
          <h1 id="hero-title" className="display mt-8 text-umber">
            <span className="block text-[clamp(2.8rem,9vw,7.5rem)] tracking-[0.04em] animate-fade-up [animation-delay:.5s]">THE MUSEUM</span>
            <span className="mt-2 block text-[clamp(1.4rem,4vw,3rem)] italic tracking-[0.06em] text-brown animate-fade-up [animation-delay:.8s]">
              of Unsent Things
            </span>
          </h1>
          <div className="rule-ornament mx-auto mt-10 max-w-xs animate-fade-in [animation-delay:1.1s]" aria-hidden>
            <span className="font-serif text-xl text-brown-soft">❦</span>
          </div>
          <p className="mx-auto mt-8 max-w-2xl font-serif text-[clamp(1.25rem,2.4vw,1.75rem)] italic leading-relaxed text-brown animate-fade-up [animation-delay:1.2s]">
            “Not every feeling finds its way into words.
            <br className="hidden sm:block" /> Not every word finds its way to someone.”
          </p>
          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row animate-fade-up [animation-delay:1.5s]">
            <Link href="/museum" className="btn btn-primary min-w-[15rem]">Enter the Museum</Link>
            <Link href="/leave" className="btn btn-ghost min-w-[15rem]">Leave Something Behind</Link>
          </div>
        </div>
        <a href="#archive" className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-[0.6rem] uppercase tracking-[0.35em] text-brown-soft animate-fade-in [animation-delay:2s]">
          <span className="block">Descend</span>
          <span aria-hidden className="mx-auto mt-2 block h-10 w-px bg-gradient-to-b from-brown-soft to-transparent" />
        </a>
      </section>

      {/* Statement + how it works */}
      <section id="archive" aria-labelledby="statement" className="mx-auto max-w-6xl px-5 py-28 md:py-36">
        <div className="mx-auto max-w-4xl text-center">
          <p id="statement" className="display text-[clamp(1.8rem,4vw,3.2rem)] leading-tight text-umber">
            An archive of words that stayed, memories that remained, and stories waiting to be heard.
          </p>
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-brown-soft">
            Most of us carry a letter we never posted, a thank-you that came too late, or a sentence we rehearsed for years. This museum gives those things somewhere to rest — anonymously, carefully, and only ever with permission.
          </p>
        </div>
        <ol className="mt-20 grid gap-px bg-beige/70 md:grid-cols-3">
          {[
            { n: "i.", t: "Wander", d: "Read the exhibits — letters, apologies, small thank-yous — left by strangers. No names. No comments. Just the words." },
            { n: "ii.", t: "Leave something", d: "Write the thing you never sent. Keep it private on your own device, or offer it to the museum." },
            { n: "iii.", t: "Let it rest", d: "Every public piece is read by a curator first. If it is placed on display, it appears with no name attached." },
          ].map((step) => (
            <li key={step.t} className="bg-ivory p-9 text-center md:p-11">
              <span className="font-serif text-xl italic text-rose-deep">{step.n}</span>
              <h3 className="display mt-2 text-3xl text-umber">{step.t}</h3>
              <p className="mt-3 leading-relaxed text-brown-soft">{step.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Featured story */}
      <section aria-labelledby="featured-story" className="border-y border-beige/70 bg-cream/50 py-24 md:py-32">
        <div className="mx-auto max-w-6xl px-5 md:px-10">
          <h2 id="featured-story" className="sr-only">Featured story</h2>
          <FeaturedStory />
        </div>
      </section>

      {/* Wings */}
      <section aria-labelledby="wings" className="mx-auto max-w-7xl px-5 pt-28 md:px-10">
        <h2 id="wings" className="eyebrow text-center">Three ways to wander</h2>
        <div className="mt-12 grid gap-px bg-beige/70 md:grid-cols-3">
          {[
            { href: "/museum", n: "I", title: "The Gallery", text: "Walk among the exhibits — letters in glass cases, envelopes under wax, cards drawn from the archive." },
            { href: "/listening-room", n: "II", title: "The Listening Room", text: "A quiet room with one chair and one story at a time. Nothing else on the walls." },
            { href: "/letter", n: "III", title: "The Letter That Never Arrived", text: "A sealed envelope waits on a table. Break the seal to discover who it was meant for." },
          ].map((w) => (
            <Link key={w.href} href={w.href} className="group bg-ivory p-10 transition-colors duration-700 hover:bg-cream md:p-12">
              <span className="font-serif text-sm italic text-rose-deep">Wing {w.n}</span>
              <h3 className="display mt-4 text-3xl text-umber group-hover:italic">{w.title}</h3>
              <p className="mt-4 leading-relaxed text-brown-soft">{w.text}</p>
              <span className="mt-8 inline-block text-[0.7rem] uppercase tracking-[0.25em] text-brown transition-transform duration-500 group-hover:translate-x-2">
                Enter →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section aria-labelledby="featured" className="mx-auto max-w-7xl px-5 py-28 md:px-10">
        <div className="flex flex-col items-baseline justify-between gap-4 md:flex-row">
          <div>
            <p className="eyebrow">Recently placed on display</p>
            <h2 id="featured" className="display mt-3 text-5xl text-umber">From the gallery</h2>
          </div>
          <Link href="/museum" className="link-underline text-[0.72rem] uppercase tracking-[0.22em] text-brown">View every exhibit →</Link>
        </div>
        <FeaturedExhibits />
      </section>

      {/* Collections */}
      <section aria-labelledby="collections-h" className="bg-umber py-28 text-ivory">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <p className="eyebrow !text-[#c9a46a]">The permanent collections</p>
          <h2 id="collections-h" className="display mt-3 text-5xl">Eight rooms, curated with care</h2>
          <ul className="mt-14 divide-y divide-ivory/15 border-y border-ivory/15">
            {COLLECTIONS.map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} className="group grid items-baseline gap-2 py-7 md:grid-cols-[8rem_1fr_1fr_auto] md:gap-8">
                  <span className="font-serif text-sm italic text-[#c9a46a]">{c.roomNumber}</span>
                  <span className="display text-3xl transition-all duration-500 group-hover:translate-x-2 group-hover:italic">{c.title}</span>
                  <span className="text-sm text-ivory/60">{c.subtitle}</span>
                  <span aria-hidden className="hidden text-ivory/50 transition group-hover:text-ivory md:block">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Philosophy & invitation */}
      <section className="mx-auto max-w-3xl px-5 py-32 text-center">
        <p className="font-hand text-3xl text-rose-deep">a note at the entrance</p>
        <blockquote className="display mt-6 text-[clamp(1.8rem,4vw,3rem)] italic leading-snug text-umber">
          “Some things are never meant to be sent. Some things simply deserve a place to exist.”
        </blockquote>
        <p className="mx-auto mt-10 max-w-lg leading-relaxed text-brown-soft">
          If there is something you have carried for a long time, you can leave it here — to be shown, if you wish, or simply kept.
        </p>
        <Link href="/leave" className="btn btn-primary mt-10">Leave Something Behind</Link>
      </section>
    </>
  );
}
