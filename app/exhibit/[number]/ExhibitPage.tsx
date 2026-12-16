"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DemoBadge } from "@/components/ExhibitCard";
import Narrator from "@/components/Narrator";
import { ExhibitBody, exhibitHref } from "@/components/ReaderProvider";
import SaveButton from "@/components/SaveButton";
import { ArchiveLoader, EmptyState, ErrorState } from "@/components/States";
import { getExhibit, getNeighbours, randomExhibit } from "@/lib/museum";
import { categoryLabel, collectionBySlug, formatDate, formatExhibitNumber, readingTime } from "@/lib/taxonomy";
import { useAsync } from "@/lib/useAsync";

export default function ExhibitPage({ number }: { number: number }) {
  const router = useRouter();
  const { data, loading, error, reload } = useAsync(async () => {
    const exhibit = Number.isFinite(number) ? await getExhibit(number) : null;
    const around = exhibit ? await getNeighbours(number) : null;
    return { exhibit, around };
  }, [number]);
  const [surprising, setSurprising] = useState(false);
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
  const handwritten = exhibit.presentation === "glass" || exhibit.presentation === "envelope";
  const bodyClass = handwritten
    ? "font-hand text-[1.6rem] leading-[1.55] md:text-[1.75rem]"
    : exhibit.presentation === "card"
      ? "font-mono text-[0.98rem] leading-[1.95]"
      : "font-serif text-[1.35rem] leading-[1.8] md:text-[1.45rem]";

  async function surprise() {
    setSurprising(true);
    const e = await randomExhibit({ excludeNumber: exhibit!.number });
    setSurprising(false);
    if (e) router.push(exhibitHref(e));
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied("Link copied.");
    } catch {
      setCopied("Copy the address from your browser’s address bar.");
    }
  }

  return (
    <div className="bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,240,215,.85),transparent_55%)]">
      <div className="mx-auto max-w-3xl px-5 pb-6 pt-10 md:pt-14">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em] text-brown-soft">
          <Link href="/museum" className="link-underline">The Gallery</Link>
          <span aria-hidden>·</span>
          {collection && <Link href={`/collections/${collection.slug}`} className="link-underline">{collection.title}</Link>}
          <span aria-hidden>·</span>
          <span aria-current="page">{formatExhibitNumber(exhibit.number)}</span>
        </nav>

        <article aria-labelledby="exhibit-title" className="paper-aged reader-sheet relative mt-8 px-6 py-12 shadow-[0_40px_80px_-50px_rgba(46,34,27,.6)] sm:px-14 sm:py-16">
          <div aria-hidden className="pointer-events-none absolute inset-3 border border-brown/15" />
          <header className="ink-reveal relative text-center">
            <p className="font-mono text-xs tracking-[0.25em] text-rose-deep">{formatExhibitNumber(exhibit.number)}</p>
            <p className="eyebrow mt-3">{categoryLabel(exhibit.category)} · {readingTime(exhibit.body)}</p>
            <h1 id="exhibit-title" className="display mt-4 text-4xl text-umber sm:text-6xl">{exhibit.title}</h1>
            <div className="rule-ornament mx-auto mt-6 max-w-[10rem]" aria-hidden><span className="font-serif text-brown-soft">❦</span></div>
          </header>

          <ExhibitBody text={exhibit.body} className={`relative mt-10 text-ink/90 animate-fade-up [animation-delay:.45s] ${bodyClass}`} />

          <footer className="relative mt-12 border-t border-brown/15 pt-6 text-xs text-brown-soft">
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div><dt className="eyebrow !text-[0.62rem]">Added</dt><dd className="mt-1">{formatDate(exhibit.dateAdded)}</dd></div>
              <div><dt className="eyebrow !text-[0.62rem]">Collection</dt><dd className="mt-1">{collection?.title ?? "—"}</dd></div>
              <div><dt className="eyebrow !text-[0.62rem]">Author</dt><dd className="mt-1">{exhibit.isDemo ? "The museum (fictional)" : "Anonymous"}</dd></div>
              <div><dt className="eyebrow !text-[0.62rem]">In the archive</dt><dd className="mt-1">{position} of {total}</dd></div>
            </dl>
            {exhibit.isDemo && <DemoBadge className="mt-5" />}
          </footer>
        </article>

        <div className="mt-8">
          <Narrator title={exhibit.title} text={exhibit.body} />
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <SaveButton exhibit={exhibit} />
          <button type="button" className="btn btn-ghost !px-5 !py-3" onClick={surprise} disabled={surprising}>
            ✧ {surprising ? "Searching the shelves…" : "Surprise me"}
          </button>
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
                  className={`group block border border-beige/80 bg-ivory/70 p-6 transition duration-500 hover:border-brown/40 hover:bg-cream ${isNext ? "md:text-right" : ""}`}
                >
                  <span className="eyebrow">{isNext ? "Next exhibit →" : "← Previous exhibit"}</span>
                  <span className="mt-2 block font-mono text-[0.68rem] tracking-[0.18em] text-rose-deep">
                    {formatExhibitNumber(e.number)} · {categoryLabel(e.category)}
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
