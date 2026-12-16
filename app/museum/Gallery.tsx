"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import ClosingNote from "@/components/ClosingNote";
import ExhibitCard from "@/components/ExhibitCard";
import DiscoverButton from "@/components/DiscoverButton";
import { exhibitHref } from "@/components/ReaderProvider";
import { ArchiveLoader, EmptyState, ErrorState } from "@/components/States";
import { FORMATS, formatOf } from "@/lib/formats";
import { listExhibits } from "@/lib/museum";
import { COLLECTIONS } from "@/lib/taxonomy";
import type { CollectionSlug, ExhibitFormat } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

/** The gallery is for looking: browse the wall by the form a piece takes, or by room. */
export default function Gallery() {
  const router = useRouter();
  const roomId = useId();
  const [format, setFormat] = useState<ExhibitFormat | "">("");
  const [collection, setCollection] = useState<CollectionSlug | "">("");
  const { data: all, loading, error, reload } = useAsync(() => listExhibits({ collection }), [collection]);
  const data = all?.filter((e) => !format || formatOf(e) === format);
  const filtered = Boolean(format || collection);
  const present = new Set((all ?? []).map(formatOf));

  // Old deep links (/museum?exhibit=12) now go to the exhibit's own page.
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("exhibit"));
    if (n) router.replace(exhibitHref({ number: n }));
  }, [router]);

  const clear = () => {
    setFormat("");
    setCollection("");
  };

  return (
    <section aria-label="Exhibits" className="mx-auto max-w-7xl px-5 pb-10 md:px-10">
      <div className="flex flex-col gap-5 border-y border-gold/60 py-5 lg:flex-row lg:items-end lg:justify-between">
        <div role="group" aria-label="Show only one kind of exhibit" className="-mx-1 flex flex-wrap gap-1">
          {[{ value: "" as const, plural: "Everything" }, ...FORMATS.filter((f) => present.has(f.value) || f.value === format)].map((f) => (
            <button
              key={f.value || "all"}
              type="button"
              aria-pressed={format === f.value}
              onClick={() => setFormat(f.value)}
              className={`shrink-0 rounded-full px-4 py-2 text-[0.68rem] uppercase tracking-[0.16em] transition-colors duration-300 ${
                format === f.value ? "bg-forest text-ivory" : "text-brown hover:bg-ivory"
              }`}
            >
              {f.plural}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="min-w-[14rem]">
            <label htmlFor={roomId} className="eyebrow">Room</label>
            <select id={roomId} className="field !py-1.5 !text-lg" value={collection} onChange={(e) => setCollection(e.target.value as CollectionSlug | "")}>
              <option value="">Every room</option>
              {COLLECTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.roomNumber} · {c.title}</option>)}
            </select>
          </div>
          <DiscoverButton />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4">
        <p role="status" aria-live="polite" className="font-serif text-lg italic text-brown-soft">
          {loading ? "Hanging the exhibits…" : data ? `${data.length} ${data.length === 1 ? "exhibit" : "exhibits"} on the wall` : ""}
        </p>
        <p className="text-sm text-brown-soft">
          {filtered && (
            <button type="button" onClick={clear} className="mr-5 text-[0.7rem] uppercase tracking-[0.2em] text-rose-deep underline-offset-4 hover:underline">
              Show everything
            </button>
          )}
          Looking for something specific? <Link href="/explore" className="underline underline-offset-4">Search the catalogue</Link>
        </p>
      </div>

      {loading ? (
        <ArchiveLoader label="Hanging the exhibits…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        filtered ? (
          <EmptyState title="Nothing of this kind here yet.">
            <>
              Try another room, or{" "}
              <button type="button" onClick={clear} className="underline underline-offset-4">show everything</button>.
            </>
          </EmptyState>
        ) : (
          <EmptyState title="This wall is still bare." action={{ href: "/leave", label: "Leave something behind" }}>
            Nothing has been hung in the gallery yet. Perhaps the first piece is yours.
          </EmptyState>
        )
      ) : (
        <>
          <div className="mt-12 columns-1 gap-12 sm:columns-2 lg:columns-3 [column-fill:_balance]">
            {data.map((e, i) => (
              <ExhibitCard key={e.id} exhibit={e} className="mb-16 break-inside-avoid animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }} />
            ))}
          </div>
          {!filtered && <ClosingNote className="mt-16" />}
        </>
      )}
    </section>
  );
}
