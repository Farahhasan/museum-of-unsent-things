"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { DemoBadge } from "@/components/ExhibitCard";
import { ExhibitBody } from "@/components/ReaderProvider";
import SaveButton from "@/components/SaveButton";
import Narrator from "@/components/Narrator";
import { ArchiveLoader, EmptyState, ErrorState } from "@/components/States";
import { randomExhibit } from "@/lib/museum";
import { categoryLabel, collectionBySlug, formatDate, formatExhibitNumber, readingTime } from "@/lib/taxonomy";
import type { Exhibit } from "@/lib/types";

/** One story at a time. No comments, no messaging, nothing else on the walls. */
export default function ListeningRoom() {
  const [exhibit, setExhibit] = useState<Exhibit | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error" | "turning">("loading");
  const [error, setError] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const seen = useRef<number | undefined>(undefined);

  const next = useCallback(async (focus = false) => {
    setState((s) => (s === "ready" ? "turning" : "loading"));
    try {
      const [e] = await Promise.all([randomExhibit({ excludeNumber: seen.current }), new Promise((r) => setTimeout(r, 500))]);
      if (!e) return setState("empty");
      seen.current = e.number;
      setExhibit(e);
      setState("ready");
      if (focus) requestAnimationFrame(() => headingRef.current?.focus());
    } catch (x) {
      setError(x instanceof Error ? x.message : "Something went wrong.");
      setState("error");
    }
  }, []);

  useEffect(() => {
    next();
  }, [next]);

  const collection = exhibit ? collectionBySlug(exhibit.collection) : null;

  return (
    <div className="relative min-h-[85vh] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,240,215,.9),transparent_60%)]">
      <div className="mx-auto max-w-2xl px-5 pb-10 pt-16 md:pt-24">
        <p className="eyebrow text-center">Wing II · The Listening Room</p>
        <p className="mt-3 text-center font-serif text-lg italic text-brown-soft">One chair. One story. Read it, or let it be read to you.</p>

        <div aria-live="polite" className="mt-14">
          {state === "loading" && <ArchiveLoader label="Choosing a story for you…" />}
          {state === "error" && <ErrorState message={error} onRetry={() => next()} />}
          {state === "empty" && (
            <EmptyState title="The room is silent for now." action={{ href: "/leave", label: "Leave something behind" }}>
              There are no stories on display yet.
            </EmptyState>
          )}
          {(state === "ready" || state === "turning") && exhibit && (
            <article key={exhibit.id} className={`transition-all duration-500 ${state === "turning" ? "translate-y-2 opacity-0 blur-[2px]" : "opacity-100"}`} aria-labelledby="lr-title">
              <header className="text-center ink-reveal">
                <p className="font-mono text-xs tracking-[0.25em] text-rose-deep">{formatExhibitNumber(exhibit.number)}</p>
                <h1 id="lr-title" ref={headingRef} tabIndex={-1} className="display mt-4 text-5xl text-umber md:text-6xl">{exhibit.title}</h1>
                <p className="eyebrow mt-5">{categoryLabel(exhibit.category)} · {readingTime(exhibit.body)} · {formatDate(exhibit.dateAdded)}</p>
                {exhibit.isDemo && <DemoBadge className="mt-3 justify-center" />}
              </header>
              <div className="rule-ornament mx-auto my-12 max-w-[8rem]" aria-hidden><span className="font-serif text-brown-soft">❦</span></div>
              <ExhibitBody text={exhibit.body} className="font-serif text-[1.4rem] leading-[1.85] text-ink/90 animate-fade-up [animation-delay:.3s] md:text-[1.55rem]" />
              <div className="mt-14">
                <Narrator title={exhibit.title} text={exhibit.body} />
              </div>
            </article>
          )}
        </div>

        {(state === "ready" || state === "turning") && exhibit && (
          <div className="mt-20 flex flex-col items-center gap-4 border-t border-beige/70 pt-10 sm:flex-row sm:flex-wrap sm:justify-center">
            <button type="button" className="btn btn-primary" onClick={() => next(true)} disabled={state === "turning"}>
              Read another story
            </button>
            {collection && (
              <Link href={`/collections/${collection.slug}`} className="btn btn-ghost">
                Explore its collection
              </Link>
            )}
            <SaveButton exhibit={exhibit} />
          </div>
        )}
      </div>
    </div>
  );
}
