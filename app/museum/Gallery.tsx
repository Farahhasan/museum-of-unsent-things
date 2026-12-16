"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import ExhibitCard from "@/components/ExhibitCard";
import DiscoverButton from "@/components/DiscoverButton";
import { exhibitHref } from "@/components/ReaderProvider";
import { ArchiveLoader, EmptyState, ErrorState } from "@/components/States";
import { listExhibits } from "@/lib/museum";
import { CATEGORIES, COLLECTIONS, categoryLabel } from "@/lib/taxonomy";
import type { CategorySlug, CollectionSlug } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

function useDebounced<T>(value: T, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function Gallery() {
  const router = useRouter();
  const ids = { q: useId(), col: useId() };
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategorySlug | "">("");
  const [collection, setCollection] = useState<CollectionSlug | "">("");
  const dq = useDebounced(query);
  const { data, loading, error, reload } = useAsync(() => listExhibits({ query: dq, category, collection }), [dq, category, collection]);
  const filtered = Boolean(dq || category || collection);

  // Old deep links (/museum?exhibit=12) now go to the exhibit's own page.
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("exhibit"));
    if (n) router.replace(exhibitHref({ number: n }));
  }, [router]);

  const clear = () => {
    setQuery("");
    setCategory("");
    setCollection("");
  };

  return (
    <section aria-label="Exhibits" className="mx-auto max-w-7xl px-5 pb-10 md:px-10">
      <div className="z-30 -mx-5 border-y border-beige/60 bg-ivory/90 px-5 py-5 backdrop-blur-md md:-mx-10 md:px-10 lg:sticky lg:top-[69px]">
        <form role="search" aria-label="Gallery search and filters" onSubmit={(e) => e.preventDefault()} className="grid gap-4 md:grid-cols-[1fr_16rem_auto] md:items-end">
          <div>
            <label htmlFor={ids.q} className="eyebrow">Search the gallery</label>
            <input
              id={ids.q}
              type="search"
              className="field !py-2 !text-xl"
              placeholder="a word, a title, or an exhibit number…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor={ids.col} className="eyebrow">Collection</label>
            <select id={ids.col} className="field !py-2 !text-lg" value={collection} onChange={(e) => setCollection(e.target.value as CollectionSlug | "")}>
              <option value="">All collections</option>
              {COLLECTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
            </select>
          </div>
          <DiscoverButton />
        </form>

        <div role="group" aria-label="Filter by category" className="-mx-1 mt-4 flex gap-1 overflow-x-auto pb-1">
          {[{ slug: "" as const, label: "All categories" }, ...CATEGORIES.map((c) => ({ slug: c.slug, label: categoryLabel(c.slug) }))].map((c) => (
            <button
              key={c.slug || "all"}
              type="button"
              aria-pressed={category === c.slug}
              onClick={() => setCategory(c.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-[0.68rem] uppercase tracking-[0.16em] transition-colors duration-300 ${
                category === c.slug ? "bg-umber text-ivory" : "text-brown hover:bg-cream"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-baseline justify-between gap-4">
        <p role="status" aria-live="polite" className="font-serif text-lg italic text-brown-soft">
          {loading ? "Searching the shelves…" : data ? `${data.length} ${data.length === 1 ? "exhibit" : "exhibits"} on display${filtered ? " for this search" : ""}` : ""}
        </p>
        {filtered && (
          <button type="button" onClick={clear} className="text-[0.7rem] uppercase tracking-[0.2em] text-rose-deep underline-offset-4 hover:underline">
            Clear search
          </button>
        )}
      </div>

      {loading ? (
        <ArchiveLoader label="Searching the shelves…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        filtered ? (
          <EmptyState title="Nothing on these walls matches.">
            <>
              Try a softer word, another category, or{" "}
              <button type="button" onClick={clear} className="underline underline-offset-4">clear the search</button>.
            </>
          </EmptyState>
        ) : (
          <EmptyState title="This wall is still bare." action={{ href: "/leave", label: "Leave something behind" }}>
            Nothing has been hung in the gallery yet. Perhaps the first piece is yours.
          </EmptyState>
        )
      ) : (
        <div className="mt-12 columns-1 gap-12 sm:columns-2 lg:columns-3 [column-fill:_balance]">
          {data.map((e, i) => (
            <ExhibitCard key={e.id} exhibit={e} className="mb-16 break-inside-avoid animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }} />
          ))}
        </div>
      )}
    </section>
  );
}
