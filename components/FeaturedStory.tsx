"use client";

import Link from "next/link";
import { listExhibits } from "@/lib/museum";
import { formatLabel, formatOf } from "@/lib/formats";
import { collectionBySlug, formatExhibitNumber, readingTime } from "@/lib/taxonomy";
import type { Exhibit } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { DemoBadge, ExhibitArt } from "./ExhibitCard";
import { exhibitHref } from "./ReaderProvider";
import { ArchiveLoader } from "./States";

/** The exhibit given a wall to itself this week. Real visitor pieces are preferred over demonstrations. */
export function weeklyPick(list: Exhibit[]): Exhibit | null {
  if (!list.length) return null;
  const real = list.filter((e) => !e.isDemo);
  const pool = [...(real.length ? real : list)].sort((a, b) => a.number - b.number);
  const week = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
  return pool[week % pool.length];
}

export default function FeaturedStory() {
  const { data, loading } = useAsync(() => listExhibits(), []);
  if (loading) return <ArchiveLoader label="Choosing this week’s exhibit…" />;
  const e = weeklyPick(data ?? []);
  if (!e) return null;
  const flat = e.body.replace(/\s+/g, " ").trim();
  const opening = flat.length > 260 ? flat.slice(0, 260).replace(/\s+\S*$/, "") + "…" : flat;

  return (
    <div className="grid items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-20">
      <Link href={exhibitHref(e)} className="exhibit-trigger block" aria-hidden tabIndex={-1}>
        <ExhibitArt exhibit={e} />
      </Link>
      <div>
        <p className="eyebrow">Exhibit of the week</p>
        <h3 className="display mt-4 text-[clamp(2.5rem,6vw,4rem)] leading-[1.02] text-umber">{e.title}</h3>
        <p className="mt-4 inv-label">
          {formatExhibitNumber(e.number)} · {formatLabel(formatOf(e))} · {collectionBySlug(e.collection)?.title} · {readingTime(e.body)}
        </p>
        <p className="mt-8 font-text text-[1.3rem] italic leading-relaxed text-brown">“{opening}”</p>
        {e.isDemo && <DemoBadge className="mt-5" />}
        <div className="mt-10">
          <Link href={exhibitHref(e)} className="btn btn-primary">Read this exhibit</Link>
        </div>
      </div>
    </div>
  );
}
