"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { DemoBadge } from "@/components/ExhibitCard";
import { ExhibitBody } from "@/components/ReaderProvider";
import SaveButton from "@/components/SaveButton";
import { randomExhibit } from "@/lib/museum";
import { categoryLabel, collectionBySlug, formatDate, formatExhibitNumber } from "@/lib/taxonomy";
import type { Exhibit } from "@/lib/types";

type Phase = "sealed" | "opening" | "open" | "reading";

export default function LetterExperience() {
  const [phase, setPhase] = useState<Phase>("sealed");
  const [letter, setLetter] = useState<Exhibit | null>(null);
  const [error, setError] = useState("");
  const lastNumber = useRef<number | undefined>(undefined);
  const readingRef = useRef<HTMLHeadingElement>(null);

  async function openLetter() {
    setError("");
    setPhase("opening");
    try {
      const e = await randomExhibit({ excludeNumber: lastNumber.current, preferLetters: true });
      if (!e) {
        setError("There are no letters waiting just now.");
        setPhase("sealed");
        return;
      }
      lastNumber.current = e.number;
      setLetter(e);
      requestAnimationFrame(() => setPhase("open"));
      setTimeout(() => {
        setPhase("reading");
        requestAnimationFrame(() => readingRef.current?.focus());
      }, 2300);
    } catch (x) {
      setError(x instanceof Error ? x.message : "The letter could not be found.");
      setPhase("sealed");
    }
  }

  function another() {
    setPhase("sealed");
    setLetter(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const open = phase === "open" || phase === "reading";

  return (
    <div className="relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_30%,#fff4e0,transparent_65%)]">
      <div className="mx-auto max-w-3xl px-5 pb-10 pt-16 text-center md:pt-24">
        <p className="eyebrow">Wing III</p>
        <h1 className="display mt-4 text-5xl text-umber md:text-7xl">The Letter That Never Arrived</h1>
        <p className="mx-auto mt-6 max-w-lg font-serif text-xl italic leading-relaxed text-brown-soft">
          Somewhere in the archive, a letter is waiting for a reader it was never addressed to. Perhaps that reader is you.
        </p>

        {phase !== "reading" && (
          <div className="mt-16">
            <div
              className={`big-envelope mx-auto aspect-[1.6] w-full max-w-lg ${open ? "open" : ""} ${phase === "opening" ? "animate-pulse" : ""}`}
              aria-hidden
            >
              <div className="body" />
              <div className="letter paper px-6 py-5 text-left">
                {letter && (
                  <>
                    <p className="font-mono text-[0.6rem] tracking-widest text-rose-deep">{formatExhibitNumber(letter.number)}</p>
                    <p className="font-hand mt-1 text-2xl text-ink/80">{letter.title}</p>
                    <div className="mt-2 space-y-2">
                      {[90, 75, 82, 60].map((w, i) => <div key={i} className="h-px bg-brown/20" style={{ width: `${w}%` }} />)}
                    </div>
                  </>
                )}
              </div>
              <div className="pocket" />
              <div className="top-flap" />
              <div className="seal-wrap"><div className="wax-seal !h-16 !w-16 !text-2xl">u</div></div>
              <p className="absolute bottom-[14%] left-0 right-0 z-[6] font-hand text-2xl text-brown/70 transition-opacity duration-500" style={{ opacity: open ? 0 : 1 }}>
                to whoever needs it
              </p>
            </div>

            <div className="mt-14">
              <button type="button" onClick={openLetter} disabled={phase !== "sealed"} className="btn btn-primary min-w-[14rem]" aria-busy={phase === "opening"}>
                {phase === "sealed" ? "Open the Letter" : "Breaking the seal…"}
              </button>
              {error && <p role="alert" className="mt-4 text-rose-deep">{error}</p>}
            </div>
          </div>
        )}
      </div>

      {phase === "reading" && letter && (
        <div className="mx-auto max-w-2xl px-5 pb-10">
          <article className="paper-aged reader-sheet relative px-7 py-12 text-left shadow-2xl sm:px-14 sm:py-16" aria-labelledby="letter-title">
            <div aria-hidden className="pointer-events-none absolute inset-3 border border-brown/15" />
            <header className="relative text-center">
              <p className="font-mono text-xs tracking-[0.25em] text-rose-deep">{formatExhibitNumber(letter.number)}</p>
              <h2 id="letter-title" ref={readingRef} tabIndex={-1} className="display mt-4 text-4xl text-umber md:text-5xl">{letter.title}</h2>
              <p className="eyebrow mt-4">{categoryLabel(letter.category)} · {formatDate(letter.dateAdded)}</p>
              {letter.isDemo && <DemoBadge className="mt-3" />}
            </header>
            <ExhibitBody text={letter.body} className="relative mt-10 font-hand text-[1.65rem] leading-[1.55] text-ink/90" />
            <p className="relative mt-12 text-right font-serif italic text-brown-soft">— never sent</p>
          </article>

          <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:flex-wrap sm:justify-center">
            <button type="button" className="btn btn-primary" onClick={another}>Find another letter</button>
            <Link href={`/collections/${letter.collection}`} className="btn btn-ghost">{collectionBySlug(letter.collection)?.title ?? "Its collection"}</Link>
            <SaveButton exhibit={letter} />
          </div>
        </div>
      )}
    </div>
  );
}
