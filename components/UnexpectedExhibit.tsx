"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { findUnexpected } from "@/lib/discovery";
import { formatLabel, formatOf } from "@/lib/formats";
import { collectionBySlug, formatExhibitNumber, readingTime } from "@/lib/taxonomy";
import type { Exhibit } from "@/lib/types";
import { DemoBadge, ExhibitArt } from "./ExhibitCard";
import { exhibitHref } from "./ReaderProvider";

/** "An Exhibit You Weren't Looking For" — one randomly chosen published exhibit, revealed in place. */
export default function UnexpectedExhibit() {
  const [found, setFound] = useState<Exhibit | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);

  async function find() {
    setBusy(true);
    setErr("");
    try {
      const [e] = await Promise.all([findUnexpected(found?.number), new Promise((r) => setTimeout(r, 450))]);
      if (!e) setErr("The archive is empty for now.");
      else {
        setFound(e);
        requestAnimationFrame(() => titleRef.current?.focus());
      }
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16">
      <div>
        <p className="eyebrow !text-sage-ink">From the back of the archive</p>
        <h2 id="unexpected-h" className="display mt-3 text-[clamp(2.2rem,5vw,3.4rem)] leading-tight text-umber">
          An Exhibit You Weren’t Looking For
        </h2>
        <p className="mt-4 max-w-md font-text text-lg leading-relaxed text-brown">
          Not chosen by date, room or popularity. Just one story, pulled from a drawer at random.
        </p>
        <button type="button" onClick={find} disabled={busy} aria-busy={busy} className="btn btn-forest mt-8 min-w-[15rem]">
          <span aria-hidden>✧</span> {busy ? "Opening a drawer…" : found ? "Find me another" : "Find me an exhibit"}
        </button>
        {err && <p role="alert" className="mt-3 text-sm text-rose-deep">{err}</p>}
      </div>

      <div aria-live="polite" className="min-h-[14rem]">
        {found ? (
          <div key={found.id} className="animate-fade-up">
            <Link href={exhibitHref(found)} className="exhibit-trigger block" tabIndex={-1} aria-hidden>
              <ExhibitArt exhibit={found} compact />
            </Link>
            <p className="mt-6 inv-label">
              {formatExhibitNumber(found.number)} · {formatLabel(formatOf(found))} · {collectionBySlug(found.collection)?.roomNumber}
            </p>
            <h3 ref={titleRef} tabIndex={-1} className="display mt-1 text-3xl text-umber focus:outline-none">{found.title}</h3>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href={exhibitHref(found)} className="link-underline text-[0.72rem] uppercase tracking-[0.2em] text-rose-deep">
                Read it · {readingTime(found.body)} →
              </Link>
              {found.isDemo && <DemoBadge />}
            </div>
          </div>
        ) : (
          <div aria-hidden className="grid h-full min-h-[14rem] place-items-center border border-dashed border-gold/80 bg-ivory/40">
            <div className="text-center">
              <svg width="92" height="56" viewBox="0 0 92 56" className="mx-auto">
                <rect x="4" y="16" width="84" height="36" fill="none" stroke="#b79a6c" strokeWidth="1.2" />
                <path d="M4 16 L14 4 H78 L88 16" fill="none" stroke="#b79a6c" strokeWidth="1.2" />
                <rect x="38" y="30" width="16" height="4" rx="2" fill="#b79a6c" />
              </svg>
              <p className="mt-3 font-hand text-2xl text-brown-soft">a closed drawer</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
