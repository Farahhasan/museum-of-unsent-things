"use client";

import Link from "next/link";
import ClosingNote from "@/components/ClosingNote";
import ExhibitCard, { DemoBadge } from "@/components/ExhibitCard";
import { exhibitHref } from "@/components/ReaderProvider";
import { ArchiveLoader, EmptyState, ErrorState } from "@/components/States";
import { listExhibits } from "@/lib/museum";
import { COLLECTIONS, categoryLabel, collectionBySlug, formatDate, formatExhibitNumber, readingTime } from "@/lib/taxonomy";
import type { CollectionSlug, Exhibit } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

const excerpt = (t: string, n: number) => {
  const f = t.replace(/\s+/g, " ").trim();
  return f.length > n ? f.slice(0, n).replace(/\s+\S*$/, "") + "…" : f;
};

export default function CollectionRoom({ slug }: { slug: CollectionSlug }) {
  const c = collectionBySlug(slug)!;
  const { data, loading, error, reload } = useAsync(() => listExhibits({ collection: slug }), [slug]);
  const dark = Boolean(c.theme.dark);
  const idx = COLLECTIONS.findIndex((x) => x.slug === slug);
  const next = COLLECTIONS[(idx + 1) % COLLECTIONS.length];

  return (
    <div className={`relative -mb-24 pb-24 ${c.layout === "constellation" ? "star-field" : ""}`} style={{ background: c.theme.bg, color: c.theme.ink }}>
      {!dark && <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: "var(--paper-noise)" }} />}
      <header className="relative mx-auto max-w-3xl px-5 pb-16 pt-20 text-center md:pt-28 ink-reveal">
        <Link href="/collections" className="text-[0.65rem] uppercase tracking-[0.3em]" style={{ color: c.theme.muted }}>
          ← All collections
        </Link>
        <p className="mt-10"><span className="room-stamp" style={{ color: c.theme.accent }}>{c.roomNumber.replace("Room ", "Room\u00a0")}<br />of VIII</span></p>
        <h1 className="display mt-3 text-5xl md:text-7xl">{c.title}</h1>
        <p className="mt-6 font-serif text-xl italic leading-relaxed md:text-2xl" style={{ color: c.theme.muted }}>{c.description}</p>
        <p className="mx-auto mt-8 max-w-md border-t pt-6 text-sm" style={{ borderColor: `${c.theme.accent}44`, color: c.theme.muted }}>
          <span className="eyebrow mr-2" style={{ color: c.theme.accent }}>Curator’s note</span>
          {c.curatorNote}
        </p>
      </header>

      <div className="relative mx-auto max-w-7xl px-5 md:px-10">
        {loading ? (
          <ArchiveLoader dark={dark} label="Lighting the room…" />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !data?.length ? (
          <EmptyState dark={dark} title="This room is waiting for its first piece." action={{ href: "/leave", label: "Leave something behind" }}>
            Every collection began with a single exhibit.
          </EmptyState>
        ) : (
          <Layout layout={c.layout} exhibits={data} accent={c.theme.accent} muted={c.theme.muted} dark={dark} />
        )}
      </div>

      {idx === COLLECTIONS.length - 1 && <ClosingNote dark={dark} className="relative mt-28 px-5" />}

      <nav aria-label="Next room" className="relative mx-auto mt-28 max-w-7xl border-t px-5 pt-10 md:px-10" style={{ borderColor: `${c.theme.accent}33` }}>
        <Link href={`/collections/${next.slug}`} className="group flex flex-col items-end text-right">
          <span className="eyebrow" style={{ color: c.theme.muted }}>{idx === COLLECTIONS.length - 1 ? `Back to the beginning · ${next.roomNumber}` : `Continue to ${next.roomNumber}`}</span>
          <span className="display mt-2 text-4xl transition group-hover:italic">{next.title} →</span>
        </Link>
      </nav>
    </div>
  );
}

function Layout({ layout, exhibits, accent, muted, dark }: { layout: string; exhibits: Exhibit[]; accent: string; muted: string; dark: boolean }) {

  switch (layout) {
    /* Salon hang: varied presentations, close together, gently offset */
    case "salon":
      return (
        <div className="columns-1 gap-10 sm:columns-2 lg:columns-3">
          {exhibits.map((e, i) => (
            <ExhibitCard key={e.id} exhibit={e} className={`mb-14 break-inside-avoid animate-fade-up ${i % 3 === 1 ? "lg:mt-10" : ""}`} style={{ animationDelay: `${i * 80}ms` }} />
          ))}
        </div>
      );

    /* Writing table: every piece is an envelope, scattered at angles */
    case "scatter":
      return (
        <div className="grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {exhibits.map((e, i) => (
            <div key={e.id} className="animate-fade-up" style={{ transform: `rotate(${[-3, 2, -1.5, 3, -2.5, 1][i % 6]}deg) translateY(${[0, 24, 8, 30, 0, 16][i % 6]}px)`, animationDelay: `${i * 90}ms` }}>
              <ExhibitCard exhibit={e} variant="envelope" />
            </div>
          ))}
        </div>
      );

    /* Darkened room: each dream is a small lamp */
    case "constellation":
      return (
        <ul className="grid gap-x-10 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
          {exhibits.map((e, i) => (
            <li key={e.id} className={`animate-fade-up ${i % 2 ? "lg:mt-24" : ""}`} style={{ animationDelay: `${i * 120}ms` }}>
              <Link href={exhibitHref(e)} className="group block w-full text-center" aria-label={`${formatExhibitNumber(e.number)}: ${e.title}. Read this story.`}>
                <span aria-hidden className="relative mx-auto block h-24 w-24">
                  <span className="absolute inset-0 rounded-full transition-all duration-1000 group-hover:scale-125" style={{ background: `radial-gradient(circle, ${accent}88, transparent 65%)` }} />
                  <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "#fff3dc", boxShadow: `0 0 18px 6px ${accent}` }} />
                </span>
                <span className="mt-6 block font-mono text-[0.65rem] tracking-[0.2em]" style={{ color: accent }}>{formatExhibitNumber(e.number)}</span>
                <span className="display mt-2 block text-3xl group-hover:italic">{e.title}</span>
                <span className="mx-auto mt-4 block max-w-xs font-serif text-lg italic leading-relaxed" style={{ color: muted }}>{excerpt(e.body, 110)}</span>
              </Link>
              <div className="mt-4 flex justify-center">{e.isDemo && <DemoBadge dark />}</div>
            </li>
          ))}
        </ul>
      );

    /* Archive drawer: index cards stacked in a wooden drawer */
    case "catalogue":
      return (
        <div className="mx-auto max-w-3xl rounded-sm p-4 shadow-[inset_0_2px_12px_rgba(0,0,0,.35)] md:p-8" style={{ background: "linear-gradient(#6b4f3b, #4f3a2c)" }}>
          <p className="mb-6 text-center font-mono text-[0.65rem] uppercase tracking-[0.3em] text-[#e9dcc5]/80">Drawer T — Gratitude, uncollected</p>
          <ol className="space-y-[-1.2rem]">
            {exhibits.map((e, i) => (
              <li key={e.id} className="relative transition-transform duration-500 hover:-translate-y-6 focus-within:-translate-y-6 animate-fade-up" style={{ zIndex: i + 1, animationDelay: `${i * 90}ms` }}>
                <Link href={exhibitHref(e)} className="ex-card block w-full px-6 pb-10 pt-3 text-left" aria-label={`${formatExhibitNumber(e.number)}: ${e.title}. Read this story.`}>
                  <span className="flex h-9 items-center justify-between font-mono text-[0.68rem] uppercase tracking-wider text-brown">
                    <span>{formatExhibitNumber(e.number)}</span>
                    <span>{formatDate(e.dateAdded)}</span>
                  </span>
                  <span className="display mt-3 block text-2xl text-umber">{e.title}</span>
                  <span className="mt-1 block font-mono text-[0.8rem] leading-[1.45rem] text-ink/75">{excerpt(e.body, 140)}</span>
                  {e.isDemo && <DemoBadge className="mt-3" />}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      );

    /* Corridor of time */
    case "timeline":
      return (
        <ol className="relative mx-auto max-w-5xl">
          <span aria-hidden className="absolute bottom-0 left-4 top-0 w-px md:left-1/2" style={{ background: `linear-gradient(transparent, ${accent}, transparent)` }} />
          {exhibits.map((e, i) => (
            <li key={e.id} className={`relative mb-20 pl-14 md:w-1/2 md:pl-0 animate-fade-up ${i % 2 ? "md:ml-auto md:pl-16" : "md:pr-16 md:text-right"}`} style={{ animationDelay: `${i * 100}ms` }}>
              <span aria-hidden className={`absolute top-3 h-3 w-3 rounded-full left-[0.7rem] ${i % 2 ? "md:-left-1.5" : "md:left-auto md:-right-1.5"}`} style={{ background: accent, boxShadow: `0 0 0 6px ${accent}22` }} />
              <p className="font-serif text-sm italic" style={{ color: accent }}>{formatDate(e.dateAdded)}</p>
              <Link href={exhibitHref(e)} className="group mt-2 block w-full text-inherit" style={{ textAlign: "inherit" }}>
                <span className="display block text-3xl group-hover:italic">{e.title}</span>
                <span className="mt-3 block font-serif text-lg leading-relaxed" style={{ color: muted }}>{excerpt(e.body, 160)}</span>
                <span className="mt-3 block font-mono text-[0.65rem] tracking-[0.18em]" style={{ color: accent }}>{formatExhibitNumber(e.number)} · {categoryLabel(e.category)}</span>
              </Link>
              {e.isDemo && <DemoBadge className="mt-2" />}
            </li>
          ))}
        </ol>
      );

    /* The Forgotten Drawer: papers lying in an open wooden drawer, each with a paper tag */
    case "drawer":
      return (
        <div className="mx-auto max-w-6xl">
          <div className="rounded-sm p-5 shadow-[inset_0_10px_30px_rgba(0,0,0,.45)] md:p-10" style={{ background: "linear-gradient(180deg,#6e513c,#4d3829)", boxShadow: "inset 0 10px 30px rgba(0,0,0,.45), 0 0 0 1px rgba(214,185,140,.25)" }}>
            <div aria-hidden className="mx-auto -mt-2 mb-8 h-3 w-24 rounded-full bg-gradient-to-b from-[#c9a46a] to-[#7d5a3c] shadow md:mb-10" />
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {exhibits.map((e, i) => (
                <li key={e.id} className="animate-fade-up" style={{ animationDelay: `${i * 90}ms`, transform: `rotate(${[-2.5, 1.8, -1, 2.6, -1.8, 1.2][i % 6]}deg)` }}>
                  <Link href={exhibitHref(e)} className="group relative block bg-[#f6eedc] p-6 pt-8 shadow-[0_14px_24px_-14px_rgba(0,0,0,.7)] transition-transform duration-500 hover:-translate-y-1.5 hover:rotate-0" style={{ backgroundImage: "var(--paper-noise)" }} aria-label={`${formatExhibitNumber(e.number)}: ${e.title}. Read this story.`}>
                    <span aria-hidden className="absolute -top-3 left-6 rotate-[-4deg] bg-[#efe2c4] px-3 py-1 font-mono text-[0.62rem] tracking-[0.18em] text-[#6f5f4c] shadow-sm">{formatExhibitNumber(e.number)}</span>
                    <span className="display block text-2xl text-umber group-hover:italic">{e.title}</span>
                    <span className="mt-3 block font-hand text-xl leading-snug text-ink/75">{excerpt(e.body, 120)}</span>
                    <span className="mt-4 block text-[0.62rem] uppercase tracking-[0.18em] text-brown-soft">{categoryLabel(e.category)} · {readingTime(e.body)}</span>
                  </Link>
                  {e.isDemo && <DemoBadge className="mt-3 !text-[#e9dcc5]" />}
                </li>
              ))}
            </ul>
          </div>
        </div>
      );

    /* The Things We Almost Forgot: pages that are fading, and come back into focus when you approach */
    case "fading":
      return (
        <ul className="mx-auto grid max-w-6xl gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {exhibits.map((e, i) => (
            <li key={e.id} className="animate-fade-up" style={{ animationDelay: `${i * 110}ms` }}>
              <Link href={exhibitHref(e)} className="group block" aria-label={`${formatExhibitNumber(e.number)}: ${e.title}. Read this story.`}>
                <span className="block bg-[#fbf8f2] p-7 shadow-[0_20px_40px_-30px_rgba(59,51,48,.6)] transition-all duration-1000 [filter:sepia(.5)_contrast(.85)] opacity-70 group-hover:opacity-100 group-hover:[filter:none] group-focus-visible:opacity-100 group-focus-visible:[filter:none] [@media(hover:none)]:opacity-95 [@media(hover:none)]:[filter:sepia(.25)]" style={{ backgroundImage: "var(--paper-noise)" }}>
                  <span className="block font-serif text-lg italic leading-relaxed text-ink/80 [mask-image:linear-gradient(to_bottom,#000_45%,transparent)] transition-all duration-1000 group-hover:[mask-image:none] group-focus-visible:[mask-image:none] [@media(hover:none)]:[mask-image:linear-gradient(to_bottom,#000_75%,transparent)]">
                    {excerpt(e.body, 170)}
                  </span>
                </span>
                <span className="mt-5 block font-mono text-[0.65rem] tracking-[0.18em]" style={{ color: accent }}>{formatExhibitNumber(e.number)} · {readingTime(e.body)}</span>
                <span className="display mt-1 block text-3xl group-hover:italic">{e.title}</span>
              </Link>
              {e.isDemo && <DemoBadge className="mt-2" />}
            </li>
          ))}
        </ul>
      );

    /* Time capsules */
    default:
      return (
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-14 md:gap-x-12">
          {exhibits.map((e, i) => (
            <li key={e.id} className="w-[44%] max-w-[12rem] animate-fade-up sm:w-[12rem]" style={{ animationDelay: `${i * 90}ms` }}>
              <Link href={exhibitHref(e)} className="group block w-full text-center" aria-label={`Time capsule ${formatExhibitNumber(e.number)}: ${e.title}. Read this story.`}>
                <span className="capsule relative mx-auto flex h-64 w-full max-w-[11rem] flex-col items-center justify-end overflow-hidden px-4 pb-6 transition-transform duration-700 group-hover:-translate-y-2">
                  <span aria-hidden className="absolute inset-x-0 top-0 h-1/2" style={{ background: `radial-gradient(circle at 50% 30%, ${accent}33, transparent 70%)` }} />
                  <span aria-hidden className="brass absolute inset-x-0 top-[58%] h-1.5" />
                  <span className="relative font-mono text-[0.62rem] tracking-[0.2em]" style={{ color: accent }}>{formatExhibitNumber(e.number)}</span>
                  <span className="display relative mt-2 text-xl leading-tight">{e.title}</span>
                </span>
                <span className="mt-4 block text-[0.62rem] uppercase tracking-[0.2em]" style={{ color: muted }}>Sealed {formatDate(e.dateAdded)}</span>
              </Link>
              <div className="mt-2 flex justify-center">{e.isDemo && <DemoBadge dark={dark} />}</div>
            </li>
          ))}
        </ul>
      );
  }
}
