import Link from "next/link";
import HeroAtmosphere from "@/components/HeroAtmosphere";
import IntroCurtain from "@/components/IntroCurtain";
import FeaturedExhibits from "@/components/FeaturedExhibits";
import FeaturedStory from "@/components/FeaturedStory";
import HomeRooms from "@/components/HomeRooms";
import UnexpectedExhibit from "@/components/UnexpectedExhibit";

export default function Home() {
  return (
    <>
      <IntroCurtain />

      {/* Hero */}
      <section aria-labelledby="hero-title" className="relative flex min-h-[calc(100svh-69px)] items-center justify-center overflow-hidden">
        <HeroAtmosphere />
        <div className="relative z-10 mx-auto max-w-5xl px-5 py-20 text-center">
          <p className="eyebrow animate-fade-in [animation-delay:.3s]">Est. for everything that stayed</p>
          <h1 id="hero-title" className="display mt-8 text-umber">
            <span className="block text-[clamp(2.8rem,9vw,7.5rem)] tracking-[0.04em] animate-fade-up [animation-delay:.5s]">THE MUSEUM</span>
            <span className="mt-2 block text-[clamp(1.4rem,4vw,3rem)] italic tracking-[0.06em] text-brown animate-fade-up [animation-delay:.8s]">
              of Unsent Things
            </span>
          </h1>
          <div className="rule-ornament mx-auto mt-10 max-w-xs animate-fade-in [animation-delay:1.1s]" aria-hidden>
            <span className="font-serif text-xl text-terracotta">❦</span>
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
      </section>

      {/* Short introduction */}
      <section id="archive" aria-labelledby="statement" className="mx-auto max-w-4xl px-5 py-24 text-center md:py-28">
        <h2 id="statement" className="display text-[clamp(1.8rem,4vw,3rem)] leading-tight text-umber">
          An archive of words that stayed, memories that remained, and stories waiting to be heard.
        </h2>
        <p className="mx-auto mt-6 max-w-xl font-text text-lg leading-relaxed text-brown-soft">
          Every exhibit was left here by someone, without a name. Read slowly.
        </p>
      </section>

      {/* Exhibit of the week */}
      <section aria-labelledby="featured-story" className="border-y border-gold/50 bg-ivory/60 py-24 md:py-28">
        <div className="mx-auto max-w-6xl px-5 md:px-10">
          <h2 id="featured-story" className="sr-only">Exhibit of the week</h2>
          <FeaturedStory />
        </div>
      </section>

      {/* A few exhibits */}
      <section aria-labelledby="featured" className="mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-28">
        <div className="flex flex-col items-baseline justify-between gap-4 md:flex-row">
          <div>
            <p className="eyebrow">Recently placed on display</p>
            <h2 id="featured" className="display mt-3 text-5xl text-umber">From the gallery</h2>
          </div>
          <Link href="/museum" className="link-underline text-[0.72rem] uppercase tracking-[0.22em] text-rose-deep">Walk the whole gallery →</Link>
        </div>
        <FeaturedExhibits />
      </section>

      {/* Three ways to explore */}
      <section aria-labelledby="wings" className="mx-auto max-w-7xl px-5 pb-24 md:px-10">
        <h2 id="wings" className="eyebrow text-center">Three ways to explore</h2>
        <div className="mt-10 grid gap-px bg-gold/60 md:grid-cols-3">
          {[
            { href: "/museum", n: "I", title: "The Gallery", text: "Letters, notes, diary pages and memories, each kept in its own form." },
            { href: "/listening-room", n: "II", title: "The Listening Room", text: "A single story at a time, read in quiet — or read aloud to you." },
            { href: "/letter", n: "III", title: "The Letter That Never Arrived", text: "A sealed envelope waits on a table. Break the seal to see what is inside." },
          ].map((w) => (
            <Link key={w.href} href={w.href} className="group bg-parchment p-10 transition-colors duration-700 hover:bg-ivory md:p-12">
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

      {/* An Exhibit You Weren't Looking For */}
      <section aria-labelledby="unexpected-h" className="bg-sage-tint py-24 md:py-28">
        <div className="mx-auto max-w-6xl px-5 md:px-10">
          <UnexpectedExhibit />
        </div>
      </section>

      {/* Permanent collections */}
      <section aria-labelledby="collections-h" className="bg-forest py-24 text-ivory md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-10">
          <p className="eyebrow !text-gold">The permanent collections</p>
          <h2 id="collections-h" className="display mt-3 max-w-3xl text-[clamp(2.2rem,5vw,3.4rem)] leading-tight">
            Eight rooms, each holding a different kind of unsent story.
          </h2>
          <HomeRooms />
        </div>
      </section>

      {/* Invitation */}
      <section className="mx-auto max-w-3xl px-5 py-28 text-center">
        <blockquote className="display text-[clamp(1.8rem,4vw,2.8rem)] italic leading-snug text-umber">
          “Some things are never meant to be sent. Some things simply deserve a place to exist.”
        </blockquote>
        <Link href="/leave" className="btn btn-primary mt-12">Leave Something Behind</Link>
      </section>
    </>
  );
}
