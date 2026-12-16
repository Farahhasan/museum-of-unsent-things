"use client";

import type { Exhibit } from "@/lib/types";
import Link from "next/link";
import { formatLabel, formatOf, splitSalutation } from "@/lib/formats";
import { formatDate, formatExhibitNumber, readingTime } from "@/lib/taxonomy";
import { exhibitHref } from "./ReaderProvider";

export const excerpt = (text: string, n = 170) => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > n ? flat.slice(0, n).replace(/\s+\S*$/, "") + "…" : flat;
};

export function DemoBadge({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[0.66rem] uppercase tracking-[0.16em] ${dark ? "text-[#d8c7a6]" : "text-brown-soft"} ${className}`}
      title="Written by the museum to demonstrate how exhibits are displayed. Not a real visitor submission."
    >
      <span aria-hidden className={`h-1 w-1 rounded-full ${dark ? "bg-[#d6b98c]" : "bg-rose-deep"}`} />
      Fictional demonstration
    </span>
  );
}

/**
 * The exhibit as an object on the wall: its shape depends on the kind of writing.
 * Only the visitor's own words are shown — no recipients, dates or signatures are added.
 */
export function ExhibitArt({ exhibit, compact = false, variant }: { exhibit: Exhibit; compact?: boolean; variant?: "envelope" }) {
  const no = formatExhibitNumber(exhibit.number);
  const n = compact ? 0.72 : 1;
  const fmt = formatOf(exhibit);

  if (variant === "envelope") {
    return (
      <div className="exhibit ex-envelope aspect-[1.55] w-full">
        <div className="flap" />
        <div className="absolute inset-x-0 top-[44%] z-10 flex justify-center">
          <div className="wax-seal" aria-hidden>u</div>
        </div>
        <div className="absolute bottom-5 left-6 right-6 z-10">
          <p className="truncate font-hand text-xl text-brown/80">{exhibit.title}</p>
          <div className="mt-1 h-px w-2/3 bg-brown/20" />
        </div>
        <span className="absolute right-4 top-3 z-10 inv-label !text-[0.6rem]">{no}</span>
      </div>
    );
  }

  switch (fmt) {
    case "letter": {
      const { salutation, rest } = splitSalutation(exhibit.body);
      return (
        <div className="card relative pb-4">
          <div className="fmt-letter">
            <p className="inv-label text-right">{no}</p>
            {salutation && <p className="letter-salutation mt-1 !text-[1.6rem]">{salutation}</p>}
            <p className="mt-2 font-text text-[1.06rem] leading-[1.7] text-ink/85">{excerpt(rest, 170 * n)}</p>
          </div>
          <div aria-hidden className="letter-envelope" />
        </div>
      );
    }
    case "note":
      return (
        <div className="card note-wrap mx-auto max-w-[20rem] rotate-[-1.2deg]">
          <span aria-hidden className="tape" />
          <div className="fmt-note">
            <p className="inv-label">{no}</p>
            <p className="mt-4 font-hand text-[1.55rem] leading-[1.3] text-ink/85">{excerpt(exhibit.body, 120 * n)}</p>
          </div>
        </div>
      );
    case "diary":
      return (
        <div className="card">
          <div className="fmt-diary">
            <p className="font-hand text-[1.35rem] leading-[1.6rem] text-brown">{exhibit.title}</p>
            <div className="diary-lines mt-[1.6rem] font-text text-[1.02rem] text-ink/85">
              <p>{excerpt(exhibit.body, 190 * n)}</p>
            </div>
          </div>
        </div>
      );
    case "memory":
      return (
        <div className="card">
          <div className="fmt-memory">
            <div className="memory-print">
              <span aria-hidden className="corner tl" />
              <span aria-hidden className="corner tr" />
              <span aria-hidden className="corner bl" />
              <span aria-hidden className="corner br" />
              <p className="font-text text-[1.06rem] italic leading-[1.7] text-ink/80">{excerpt(exhibit.body, 150 * n)}</p>
            </div>
            <p className="mt-4 inv-label">Memory · {no}</p>
          </div>
        </div>
      );
    case "confession":
      return (
        <div className="card">
          <div className="fmt-confession">
            <div className="flex items-start justify-between gap-3">
              <p className="inv-label pt-1">{no}</p>
              <span className="stamp" aria-hidden>Unsent</span>
            </div>
            <p className="typewritten mt-4 text-[0.88rem] leading-[1.75]">{excerpt(exhibit.body, 160 * n)}</p>
          </div>
        </div>
      );
    case "archival":
    default:
      return (
        <div className="card">
          <div className="fmt-archival">
            <div className="flex h-9 items-center justify-between inv-label">
              <span>{no}</span>
              <span className="punch" aria-hidden />
              <span>Archive card</span>
            </div>
            <p className="typewritten mt-3 text-[0.84rem] leading-[1.6rem]">{excerpt(exhibit.body, 170 * n)}</p>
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
  variant,
}: {
  exhibit: Exhibit;
  compact?: boolean;
  dark?: boolean;
  className?: string;
  style?: React.CSSProperties;
  variant?: "envelope";
}) {
  const kind = formatLabel(formatOf(exhibit));
  return (
    <article className={`group ${className}`} style={style}>
      <Link
        href={exhibitHref(exhibit)}
        className="exhibit-trigger block w-full text-left"
        aria-label={`${formatExhibitNumber(exhibit.number)}: ${exhibit.title}. ${kind}, ${readingTime(exhibit.body)}. Read this exhibit.`}
      >
        <ExhibitArt exhibit={exhibit} compact={compact} variant={variant} />
        <div className="mt-6">
          <h3 className={`display text-[1.6rem] leading-tight ${dark ? "text-[#f0e7d8]" : "text-umber"} group-hover:italic`}>{exhibit.title}</h3>
        </div>
      </Link>
      <div className={`mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[0.65rem] uppercase tracking-[0.18em] ${dark ? "text-[#cdbfa8]" : "text-brown-soft"}`}>
        <span>{kind} · {readingTime(exhibit.body)}</span>
        <span>{formatDate(exhibit.dateAdded)}</span>
      </div>
      {exhibit.isDemo && <DemoBadge className="mt-2" dark={dark} />}
    </article>
  );
}
