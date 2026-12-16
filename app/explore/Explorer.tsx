"use client";

import { useEffect, useId, useState } from "react";
import DiscoverButton from "@/components/DiscoverButton";
import { DemoBadge } from "@/components/ExhibitCard";
import Link from "next/link";
import { exhibitHref } from "@/components/ReaderProvider";
import { ArchiveLoader, EmptyState, ErrorState } from "@/components/States";
import { formatLabel, formatOf } from "@/lib/formats";
import { listExhibits } from "@/lib/museum";
import { THEMES, themeMatches } from "@/lib/themes";
import { CATEGORIES, COLLECTIONS, categoryLabel, collectionBySlug, formatDate, formatExhibitNumber, readingTime } from "@/lib/taxonomy";
import type { CategorySlug, CollectionSlug, Exhibit } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

function useDebounced<T>(value: T, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q || q.length < 2) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-rose/30 px-0.5 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

function snippet(body: string, q: string) {
  const flat = body.replace(/\s+/g, " ");
  const i = q.length >= 2 ? flat.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return flat.slice(0, 180) + (flat.length > 180 ? "…" : "");
  const start = Math.max(0, i - 70);
  return (start > 0 ? "…" : "") + flat.slice(start, start + 200) + (start + 200 < flat.length ? "…" : "");
}

export default function Explorer() {
  const ids = { q: useId(), cat: useId(), col: useId(), no: useId() };
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategorySlug | "">("");
  const [collection, setCollection] = useState<CollectionSlug | "">("");
  const [number, setNumber] = useState("");
  const [theme, setTheme] = useState("");
  const dq = useDebounced(query);
  const dn = useDebounced(number);

  // Allow /explore?collection=… and ?category=… links
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const col = p.get("collection");
    const cat = p.get("category");
    const th = p.get("theme");
    if (th && THEMES.some((t) => t.slug === th)) setTheme(th);
    if (col && collectionBySlug(col)) setCollection(col as CollectionSlug);
    if (cat && CATEGORIES.some((c) => c.slug === cat)) setCategory(cat as CategorySlug);
  }, []);

  const parsedNumber = dn.trim() ? Number(dn.replace(/\D/g, "")) || null : null;
  const { data: found, loading, error, reload } = useAsync(
    () => listExhibits({ query: dq, category, collection, number: parsedNumber }),
    [dq, category, collection, parsedNumber],
  );
  const data = found?.filter((e) => !theme || themeMatches(theme, e));
  const { data: everything } = useAsync(() => listExhibits(), []);
  const hasFilters = Boolean(query || category || collection || number || theme);
  const clearAll = () => { setQuery(""); setCategory(""); setCollection(""); setNumber(""); setTheme(""); };

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-10">
      <form role="search" aria-label="Search the catalogue" onSubmit={(e) => e.preventDefault()} className="grid gap-8 border border-gold/70 bg-ivory p-6 shadow-[0_18px_40px_-30px_rgba(46,34,27,.5)] md:grid-cols-[2fr_1fr_1fr_0.7fr] md:p-10">
        <div>
          <label htmlFor={ids.q} className="eyebrow">Keywords</label>
          <input id={ids.q} type="search" className="field !text-xl" placeholder="kitchen light, sorry, summer…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div>
          <label htmlFor={ids.cat} className="eyebrow">Kind of writing</label>
          <select id={ids.cat} className="field !text-lg" value={category} onChange={(e) => setCategory(e.target.value as CategorySlug | "")}>
            <option value="">Any kind</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{categoryLabel(c.slug)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={ids.col} className="eyebrow">Room</label>
          <select id={ids.col} className="field !text-lg" value={collection} onChange={(e) => setCollection(e.target.value as CollectionSlug | "")}>
            <option value="">Every room</option>
            {COLLECTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={ids.no} className="eyebrow">Exhibit no.</label>
          <input id={ids.no} inputMode="numeric" className="field !text-lg font-mono" placeholder="014" value={number} onChange={(e) => setNumber(e.target.value)} />
        </div>
      </form>

      <div role="group" aria-label="Browse by theme" className="mt-6 flex flex-wrap items-center gap-2">
        <span className="eyebrow mr-2">Themes</span>
        {THEMES.map((t) => (
          <button
            key={t.slug}
            type="button"
            aria-pressed={theme === t.slug}
            onClick={() => setTheme(theme === t.slug ? "" : t.slug)}
            className={`rounded-full border px-4 py-1.5 font-serif text-[1.02rem] italic transition-colors duration-300 ${
              theme === t.slug ? "border-forest bg-forest text-ivory" : "border-gold/80 text-brown hover:bg-ivory"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p role="status" aria-live="polite" className="font-serif text-lg italic text-brown-soft">
          {loading ? "Searching the shelves…" : data ? `${data.length} ${data.length === 1 ? "exhibit" : "exhibits"} found` : ""}
          {hasFilters && !loading && (
            <button
              type="button"
              className="ml-4 not-italic text-[0.7rem] uppercase tracking-[0.2em] text-rose-deep underline-offset-4 hover:underline"
              onClick={clearAll}
            >
              Clear search
            </button>
          )}
        </p>
        <DiscoverButton />
      </div>

      {loading ? (
        <ArchiveLoader label="Searching the shelves…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState title="No exhibit by that description." action={{ href: "/museum", label: "Wander the gallery instead" }}>
          The archive is still growing. Try a softer word, or another room.
        </EmptyState>
      ) : (
        <ol className="mt-10 divide-y divide-beige/80 border-y border-beige/80">
          {data.map((e: Exhibit) => (
            <li key={e.id}>
              <Link href={exhibitHref(e)} className="group grid w-full gap-3 py-8 text-left md:grid-cols-[7rem_1fr_14rem] md:gap-8">
                <span className="font-mono text-sm text-rose-deep">{formatExhibitNumber(e.number)}</span>
                <span>
                  <span className="display block text-3xl text-umber group-hover:italic"><Highlight text={e.title} q={dq} /></span>
                  <span className="mt-2 block font-serif text-lg leading-relaxed text-brown-soft"><Highlight text={snippet(e.body, dq)} q={dq} /></span>
                </span>
                <span className="space-y-1 text-[0.68rem] uppercase tracking-[0.18em] text-brown-soft md:text-right">
                  <span className="block">{formatLabel(formatOf(e))} · {readingTime(e.body)}</span>
                  <span className="block">{collectionBySlug(e.collection)?.title}</span>
                  <span className="block">{formatDate(e.dateAdded)}</span>
                  {e.isDemo && <DemoBadge className="md:justify-end" />}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}

      {everything && everything.length > 0 && (
        <section aria-labelledby="by-number" className="mt-24">
          <p className="eyebrow">The inventory</p>
          <h2 id="by-number" className="display mt-3 text-4xl text-umber">Browse by exhibit number</h2>
          <ul className="mt-8 flex flex-wrap gap-2">
            {everything.map((e) => (
              <li key={e.id}>
                <Link
                  href={exhibitHref(e)}
                  title={e.title}
                  aria-label={`${formatExhibitNumber(e.number)}: ${e.title}`}
                  className="museum-tag !text-[0.7rem] transition-colors hover:!bg-ivory hover:!text-umber"
                >
                  {formatExhibitNumber(e.number)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
