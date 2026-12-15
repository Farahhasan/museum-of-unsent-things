"use client";

import { useEffect, useState } from "react";
import ExhibitCard from "@/components/ExhibitCard";
import DiscoverButton from "@/components/DiscoverButton";
import { useReader } from "@/components/ReaderProvider";
import { ArchiveLoader, EmptyState, ErrorState } from "@/components/States";
import { getExhibit, listExhibits } from "@/lib/museum";
import { CATEGORIES, categoryLabel } from "@/lib/taxonomy";
import type { CategorySlug } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

export default function Gallery() {
  const [category, setCategory] = useState<CategorySlug | "">("");
  const { data, loading, error, reload } = useAsync(() => listExhibits({ category }), [category]);
  const { open } = useReader();

  // Deep links: /museum?exhibit=12 opens that exhibit's reading view.
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("exhibit"));
    if (n) getExhibit(n).then((e) => e && open(e));
  }, [open]);

  return (
    <section aria-label="Exhibits" className="mx-auto max-w-7xl px-5 pb-10 md:px-10">
      <div className="sticky top-[69px] z-30 -mx-5 border-y border-beige/60 bg-ivory/90 px-5 py-4 backdrop-blur-md md:-mx-10 md:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter by category" className="-mx-1 flex gap-1 overflow-x-auto pb-1 lg:pb-0">
            {[{ slug: "" as const, label: "All exhibits" }, ...CATEGORIES.map((c) => ({ slug: c.slug, label: categoryLabel(c.slug) }))].map((c) => (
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
          <DiscoverButton />
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {loading ? "Loading exhibits" : data ? `${data.length} exhibits shown` : ""}
      </p>

      {loading ? (
        <ArchiveLoader />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState title="This wall is still bare." action={{ href: "/leave", label: "Leave something behind" }}>
          Nothing has been hung in this part of the gallery yet. Perhaps the first piece is yours.
        </EmptyState>
      ) : (
        <div className="mt-16 columns-1 gap-12 sm:columns-2 lg:columns-3 [column-fill:_balance]">
          {data.map((e, i) => (
            <ExhibitCard
              key={e.id}
              exhibit={e}
              className="mb-16 break-inside-avoid animate-fade-up"
              style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
