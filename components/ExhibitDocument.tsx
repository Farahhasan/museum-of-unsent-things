"use client";

import { formatOf, splitSalutation, wordsIn } from "@/lib/formats";
import { formatExhibitNumber } from "@/lib/taxonomy";
import type { Exhibit } from "@/lib/types";
import { ExhibitBody } from "./ReaderProvider";

/**
 * The full exhibit, presented in its physical form. The words are shown exactly as stored;
 * the layout only changes the paper they appear on. Nothing (recipient, date, signature) is added.
 */
export default function ExhibitDocument({
  exhibit,
  headingId,
  headingRef,
  as: Heading = "h1",
}: {
  exhibit: Exhibit;
  headingId?: string;
  headingRef?: React.Ref<HTMLHeadingElement>;
  as?: "h1" | "h2";
}) {
  const fmt = formatOf(exhibit);
  const no = formatExhibitNumber(exhibit.number);
  const title = (cls: string) => (
    <Heading id={headingId} ref={headingRef} tabIndex={headingRef ? -1 : undefined} className={cls}>
      {exhibit.title}
    </Heading>
  );

  switch (fmt) {
    case "letter": {
      const { salutation, rest } = splitSalutation(exhibit.body);
      return (
        <div className="doc">
          {/* the opened envelope it came out of */}
          <div aria-hidden className="relative mx-auto -mb-6 h-16 w-[86%] overflow-hidden">
            <div className="absolute inset-x-0 bottom-0 h-16 bg-[#e8d6b6]" style={{ backgroundImage: "var(--paper-noise)" }} />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-[#dcc6a0]" style={{ clipPath: "polygon(0 100%, 50% 8%, 100% 100%)" }} />
          </div>
          <article className="fmt-letter reader-sheet" aria-labelledby={headingId}>
            <header className="flex items-start justify-between gap-6">
              {title("display text-[clamp(1.9rem,5vw,3rem)] leading-tight text-umber")}
              <span className="inv-label shrink-0 pt-2">{no}</span>
            </header>
            <div aria-hidden className="mt-5 h-px w-16 bg-gold" />
            {salutation && <p className="letter-salutation mt-8">{salutation}</p>}
            <ExhibitBody text={rest.trim()} className={`read-text text-ink/90 ${salutation ? "mt-4" : "mt-8"}`} />
          </article>
        </div>
      );
    }

    case "note": {
      const short = wordsIn(exhibit.body) <= 90;
      return (
        <div className="doc mx-auto max-w-[34rem]">
          <article className="note-wrap reader-sheet rotate-[-.6deg]" aria-labelledby={headingId}>
            <span aria-hidden className="tape" />
            <div className="fmt-note">
              <div className="flex items-baseline justify-between gap-4">
                <span className="inv-label">{no}</span>
                <span className="inv-label">Note</span>
              </div>
              {title("mt-6 font-hand text-[clamp(1.9rem,5vw,2.4rem)] leading-tight text-umber")}
              <ExhibitBody text={exhibit.body} className={`mt-5 text-ink/90 ${short ? "read-hand" : "read-text"}`} />
            </div>
          </article>
        </div>
      );
    }

    case "diary":
      return (
        <div className="doc">
          <article className="fmt-diary reader-sheet" aria-labelledby={headingId}>
            <div className="diary-lines">
              <div className="flex min-h-[var(--line)] items-start justify-between gap-4">
                {title("font-hand text-[clamp(1.6rem,4.2vw,2rem)] leading-[var(--line)] text-umber")}
                <span className="inv-label shrink-0 leading-[var(--line)]">{no}</span>
              </div>
              <ExhibitBody text={exhibit.body} className="mt-[var(--line)] font-text text-[clamp(1.08rem,1rem+.35vw,1.22rem)] !leading-[var(--line)] text-ink/90 [&_p]:!mb-[var(--line)]" />
            </div>
          </article>
        </div>
      );

    case "memory":
      return (
        <div className="doc">
          <article className="fmt-memory reader-sheet" aria-labelledby={headingId}>
            <div className="memory-print">
              <span aria-hidden className="corner tl" />
              <span aria-hidden className="corner tr" />
              <span aria-hidden className="corner bl" />
              <span aria-hidden className="corner br" />
              <ExhibitBody text={exhibit.body} className="read-text text-ink/90" />
            </div>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
              {title("font-hand text-[clamp(1.7rem,4.5vw,2.3rem)] leading-tight text-umber")}
              <span className="museum-tag">Memory · {no}</span>
            </div>
          </article>
        </div>
      );

    case "confession":
      return (
        <div className="doc">
          <article className="fmt-confession reader-sheet" aria-labelledby={headingId}>
            <header className="flex items-start justify-between gap-4">
              <span className="inv-label pt-1">{no}</span>
              <span className="stamp" aria-hidden>Unsent</span>
            </header>
            {title("typewritten mt-8 text-[clamp(1.15rem,3vw,1.45rem)] uppercase leading-snug tracking-[0.08em]")}
            <ExhibitBody text={exhibit.body} className="typewritten read-type mt-8" />
          </article>
        </div>
      );

    case "archival":
    default:
      return (
        <div className="doc">
          <article className="fmt-archival reader-sheet" aria-labelledby={headingId}>
            <div className="flex h-9 items-center justify-between inv-label">
              <span>{no}</span>
              <span className="punch" aria-hidden />
              <span>Archive card</span>
            </div>
            {title("display mt-6 text-[clamp(1.9rem,5vw,2.8rem)] leading-tight text-umber")}
            <ExhibitBody text={exhibit.body} className="typewritten read-type mt-6 !leading-[1.6rem] [&_p]:!mb-[1.6rem] sm:text-[1rem]" />
          </article>
        </div>
      );
  }
}
