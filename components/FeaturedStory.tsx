"use client";

import Link from "next/link";
import { listExhibits } from "@/lib/museum";
import { categoryLabel, collectionBySlug, formatExhibitNumber, readingTime } from "@/lib/taxonomy";
import { useAsync } from "@/lib/useAsync";
import { DemoBadge, ExhibitArt } from "./ExhibitCard";
import { exhibitHref } from "./ReaderProvider";
import { ArchiveLoader } from "./States";

/** One exhibit, chosen afresh each week, given a whole wall to itself. */
export default function FeaturedStory() {
  const { data, loading } = useAsync(() => listExhibits(), []);
  if (loading) return <ArchiveLoader label="Choosing this week’s exhibit…" />;
  if (!data?.length) return null;

  // Prefer real visitor pieces over demonstrations when there are any.
  const real = data.filter((e) => !e.isDemo);
  const pool = real.length ? real : data;
  const week = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
  const e = pool[week % pool.length];
  const flat = e.body.replace(/\s+/g, " ").trim();
  const opening = flat.length > 320 ? flat.slice(0, 320).replace(/\s+\S*$/, "") + "…" : flat;

  return (
    <div className="grid items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-20">
      <Link href={exhibitHref(e)} className="exhibit-trigger block" aria-hidden tabIndex={-1}>
        <ExhibitArt exhibit={e} />
      </Link>
      <div>
        <p className="eyebrow">Exhibit of the week · {formatExhibitNumber(e.number)}</p>
        <h3 className="display mt-4 text-5xl text-umber md:text-6xl">{e.title}</h3>
        <p className="mt-3 text-[0.7rem] uppercase tracking-[0.2em] text-brown-soft">
          {categoryLabel(e.category)} · {collectionBySlug(e.collection)?.title} · {readingTime(e.body)}
        </p>
        <p className="mt-8 font-serif text-2xl italic leading-relaxed text-brown">“{opening}”</p>
        {e.isDemo && <DemoBadge className="mt-5" />}
        <div className="mt-10">
          <Link href={exhibitHref(e)} className="btn btn-primary">Read this story</Link>
        </div>
      </div>
    </div>
  );
}
