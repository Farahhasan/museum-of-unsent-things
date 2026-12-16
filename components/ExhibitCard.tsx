"use client";

import type { Exhibit } from "@/lib/types";
import Link from "next/link";
import { categoryLabel, formatDate, formatExhibitNumber, readingTime } from "@/lib/taxonomy";
import { exhibitHref } from "./ReaderProvider";

const excerpt = (text: string, n = 170) => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > n ? flat.slice(0, n).replace(/\s+\S*$/, "") + "…" : flat;
};

export function DemoBadge({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[0.66rem] uppercase tracking-[0.16em] ${dark ? "text-[#c9b48f]" : "text-brown-soft"} ${className}`}
      title="Written by the museum to demonstrate how exhibits are displayed. Not a real visitor submission."
    >
      <span aria-hidden className={`h-1 w-1 rounded-full ${dark ? "bg-[#c9b48f]" : "bg-rose-deep"}`} />
      Fictional demonstration
    </span>
  );
}

function Plaque({ exhibit, dark = false }: { exhibit: Exhibit; dark?: boolean }) {
  return (
    <div className={`mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[0.65rem] uppercase tracking-[0.2em] ${dark ? "text-[#a89a85]" : "text-brown-soft"}`}>
      <span>{categoryLabel(exhibit.category)} · {readingTime(exhibit.body)}</span>
      <span>{formatDate(exhibit.dateAdded)}</span>
    </div>
  );
}

/** The visual body of an exhibit, varying by its presentation. */
export function ExhibitArt({ exhibit, compact = false }: { exhibit: Exhibit; compact?: boolean }) {
  const no = formatExhibitNumber(exhibit.number);
  switch (exhibit.presentation) {
    case "glass":
      return (
        <div className="exhibit ex-glass mb-4">
          <div className="paper -rotate-1 px-6 py-7">
            <p className="font-hand text-2xl leading-snug text-ink/85">{excerpt(exhibit.body, compact ? 110 : 150)}</p>
          </div>
          <div aria-hidden className="plinth" />
        </div>
      );
    case "envelope":
      return (
        <div className="exhibit ex-envelope aspect-[1.55] w-full">
          <div className="flap" />
          <div className="absolute inset-x-0 top-[44%] z-10 flex justify-center">
            <div className="wax-seal" aria-hidden>u</div>
          </div>
          <div className="absolute bottom-5 left-6 right-6 z-10">
            <p className="font-hand text-xl text-brown/80 truncate">{exhibit.title}</p>
            <div className="mt-1 h-px w-2/3 bg-brown/20" />
          </div>
          <span className="absolute right-4 top-3 z-10 font-mono text-[0.6rem] tracking-wider text-brown/60">{no}</span>
        </div>
      );
    case "folded":
      return (
        <div className="exhibit ex-folded rotate-[0.6deg] px-7 py-8">
          <p className="font-serif text-[1.15rem] leading-relaxed text-ink/80 italic">“{excerpt(exhibit.body, compact ? 120 : 160)}”</p>
        </div>
      );
    case "framed":
      return (
        <div className="exhibit ex-framed">
          <div className="mat text-center">
            <p className="display text-[1.55rem] italic leading-snug text-umber">“{excerpt(exhibit.body, compact ? 90 : 120)}”</p>
            <div className="mx-auto mt-4 h-px w-10 bg-brown/30" />
          </div>
        </div>
      );
    case "card":
      return (
        <div className="exhibit ex-card relative px-6 pb-6 pt-3">
          <div className="flex h-9 items-center justify-between font-mono text-[0.68rem] uppercase tracking-wider text-brown">
            <span>{no}</span>
            <span className="punch" aria-hidden />
            <span>{categoryLabel(exhibit.category)}</span>
          </div>
          <p className="mt-3 font-mono text-[0.82rem] leading-[1.45rem] text-ink/80">{excerpt(exhibit.body, compact ? 120 : 170)}</p>
        </div>
      );
    case "sealed":
    default:
      return (
        <div className="exhibit ex-sealed grid aspect-[1.3] place-items-center px-6 text-center">
          <div className="glow" aria-hidden />
          <div className="relative">
            <p className="text-[0.6rem] uppercase tracking-[0.35em] text-[#c9a46a]">Sealed message</p>
            <p className="mt-3 font-serif text-2xl italic">{exhibit.title}</p>
            <p aria-hidden className="redacted mt-3 text-sm text-[#d8ccb8]/70">{excerpt(exhibit.body, 60)}</p>
            <p className="mt-4 text-[0.65rem] uppercase tracking-[0.25em] text-[#a89a85]">Open to read</p>
          </div>
        </div>
      );
  }
}

/** A clickable exhibit for the gallery wall. */
export default function ExhibitCard({
  exhibit,
  compact = false,
  dark = false,
  className = "",
  style,
}: {
  exhibit: Exhibit;
  compact?: boolean;
  dark?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <article className={`group ${className}`} style={style}>
      <Link
        href={exhibitHref(exhibit)}
        className="exhibit-trigger block w-full text-left"
        aria-label={`Exhibit ${formatExhibitNumber(exhibit.number)}: ${exhibit.title}. ${categoryLabel(exhibit.category)}, ${readingTime(exhibit.body)}. Read this story.`}
      >
        <ExhibitArt exhibit={exhibit} compact={compact} />
        <div className="mt-5">
          <p className={`font-mono text-[0.65rem] tracking-[0.18em] ${dark ? "text-[#c9a46a]" : "text-rose-deep"}`}>{formatExhibitNumber(exhibit.number)}</p>
          <h3 className={`display mt-1 text-[1.6rem] ${dark ? "text-[#f0e7d8]" : "text-umber"} group-hover:italic`}>{exhibit.title}</h3>
        </div>
      </Link>
      <Plaque exhibit={exhibit} dark={dark} />
      {exhibit.isDemo && <DemoBadge className="mt-2" dark={dark} />}
    </article>
  );
}
