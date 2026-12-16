"use client";

import Link from "next/link";
import { useState } from "react";
import DiscoverButton from "@/components/DiscoverButton";
import { DemoBadge } from "@/components/ExhibitCard";
import ExhibitDocument from "@/components/ExhibitDocument";
import Narrator from "@/components/Narrator";
import { exhibitHref } from "@/components/ReaderProvider";
import SaveButton from "@/components/SaveButton";
import { ArchiveLoader, EmptyState, ErrorState } from "@/components/States";
import { formatLabel, formatOf } from "@/lib/formats";
import { getExhibit, getNeighbours } from "@/lib/museum";
import { collectionBySlug, formatDate, formatExhibitNumber, readingTime } from "@/lib/taxonomy";
import { useAsync } from "@/lib/useAsync";

export default function ExhibitPage({ number }: { number: number }) {
  const { data, loading, error, reload } = useAsync(async () => {
    const exhibit = Number.isFinite(number) ? await getExhibit(number) : null;
    const around = exhibit ? await getNeighbours(number) : null;
    return { exhibit, around };
  }, [number]);
  const [copied, setCopied] = useState("");

  if (loading) return <ArchiveLoader label="Bringing the exhibit out of storage…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const exhibit = data?.exhibit;
  if (!exhibit)
    return (
      <div className="px-5 pt-10">
        <EmptyState title="This exhibit isn’t on display." action={{ href: "/museum", label: "Return to the gallery" }}>
          It may have been moved, or the number may be mistyped.
        </EmptyState>
      </div>
    );

  const { prev, next, position, total } = data!.around!;
  const collection = collectionBySlug(exhibit.collection);
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied("Link copied.");
    } catch {
      setCopied("Copy the address from your browser’s address bar.");
    }
  }

  return (
    <div className="bg-[radial-gradient(ellipse_at_50%_0%,rgba(250,238,215,.8),transparent_55%)]">
      <div className="mx-auto max-w-3xl px-5 pb-6 pt-10 md:pt-14">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em] text-brown-soft">
          <Link href="/museum" className="link-underline">The Gallery</Link>
          <span aria-hidden>·</span>
          {collection && <Link href={`/collections/${collection.slug}`} className="link-underline">{collection.title}</Link>}
          <span aria-hidden>·</span>
          <span aria-current="page">{formatExhibitNumber(exhibit.number)}</span>
        </nav>

        <div className="mt-8">
          <ExhibitDocument exhibit={exhibit} headingId="exhibit-title" />
        </div>

        {/* The museum label beside the exhibit */}
        <aside aria-label="Exhibit label" className="relative mx-auto mt-10 max-w-xl border border-gold/70 bg-ivory/80 px-6 py-5 text-xs text-brown-soft">
          {collection && (
            <span aria-hidden className="room-stamp absolute -right-3 -top-6 hidden bg-parchment sm:inline-grid" style={{ color: collection.theme.dark ? "#7a5a26" : collection.theme.accent }}>
              {collection.roomNumber.replace("Room ", "Room\u00a0")}
            </span>
          )}
          <p className="inv-label">{formatExhibitNumber(exhibit.number)} · {formatLabel(formatOf(exhibit))} · {readingTime(exhibit.body)}</p>
          <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div><dt className="eyebrow !text-[0.6rem]">Added</dt><dd className="mt-1">{formatDate(exhibit.dateAdded)}</dd></div>
            <div><dt className="eyebrow !text-[0.6rem]">Room</dt><dd className="mt-1">{collection ? <Link href={`/collections/${collection.slug}`} className="underline decoration-gold underline-offset-2">{collection.title}</Link> : "—"}</dd></div>
            <div><dt className="eyebrow !text-[0.6rem]">Author</dt><dd className="mt-1">{exhibit.isDemo ? "The museum (fictional)" : "Anonymous"}</dd></div>
            <div><dt className="eyebrow !text-[0.6rem]">In the archive</dt><dd className="mt-1">{position} of {total}</dd></div>
          </dl>
          {exhibit.isDemo && <DemoBadge className="mt-4" />}
        </aside>

        <div className="mt-8">
          <Narrator title={exhibit.title} text={exhibit.body} />
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <SaveButton exhibit={exhibit} />
          <DiscoverButton current={exhibit.number} />
          <button type="button" className="btn btn-ghost !px-5 !py-3" onClick={copyLink}>Copy link</button>
          <span role="status" aria-live="polite" className="self-center text-sm text-brown-soft">{copied}</span>
        </div>
      </div>

      {(prev || next) && (
        <nav aria-label="More exhibits" className="mx-auto mt-10 grid max-w-5xl gap-6 px-5 md:grid-cols-2">
          {[
            { e: prev, next: false },
            { e: next, next: true },
          ].map(
            ({ e, next: isNext }) =>
              e && (
                <Link
                  key={isNext ? "next" : "prev"}
                  href={exhibitHref(e)}
                  rel={isNext ? "next" : "prev"}
                  className={`group block border border-gold/70 bg-ivory/70 p-6 transition duration-500 hover:border-brown/40 hover:bg-cream ${isNext ? "md:text-right" : ""}`}
                >
                  <span className="eyebrow">{isNext ? "Next exhibit →" : "← Previous exhibit"}</span>
                  <span className="mt-2 block inv-label">
                    {formatExhibitNumber(e.number)} · {formatLabel(formatOf(e))}
                  </span>
                  <span className="display mt-1 block text-2xl text-umber group-hover:italic">{e.title}</span>
                </Link>
              ),
          )}
        </nav>
      )}
    </div>
  );
}
