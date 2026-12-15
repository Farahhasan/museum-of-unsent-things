"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Exhibit } from "@/lib/types";
import { categoryLabel, collectionBySlug, formatDate, formatExhibitNumber } from "@/lib/taxonomy";
import { DemoBadge } from "./ExhibitCard";
import SaveButton from "./SaveButton";

interface ReaderCtx {
  open: (e: Exhibit) => void;
  close: () => void;
}
const Ctx = createContext<ReaderCtx>({ open: () => {}, close: () => {} });
export const useReader = () => useContext(Ctx);

/** Splits stored text into paragraphs and renders them as plain text (never as HTML). */
export function ExhibitBody({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`prose-museum ${className}`}>
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i} className="whitespace-pre-line">{para}</p>
      ))}
    </div>
  );
}

export function ReaderProvider({ children }: { children: React.ReactNode }) {
  const [exhibit, setExhibit] = useState<Exhibit | null>(null);
  const [closing, setClosing] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const open = useCallback((e: Exhibit) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setClosing(false);
    setExhibit(e);
  }, []);

  const close = useCallback(() => {
    setClosing(true);
    window.setTimeout(() => {
      setExhibit(null);
      setClosing(false);
      lastFocus.current?.focus?.();
    }, 380);
  }, []);

  useEffect(() => {
    if (!exhibit) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && dialogRef.current) {
        const nodes = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [exhibit, close]);

  const collection = exhibit ? collectionBySlug(exhibit.collection) : null;

  return (
    <Ctx.Provider value={{ open, close }}>
      {children}
      {exhibit && (
        <div className="fixed inset-0 z-50 overflow-y-auto reader-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div className="flex min-h-full items-start justify-center px-3 py-8 sm:px-6 sm:py-16" onMouseDown={(e) => e.target === e.currentTarget && close()}>
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="reader-title"
              className={`relative w-full max-w-2xl ${closing ? "reader-closing" : "reader-sheet"}`}
            >
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className="absolute -top-12 right-0 flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.25em] text-ivory/90 hover:text-ivory sm:-right-2"
                aria-label="Close exhibit"
              >
                Close <span aria-hidden className="text-xl leading-none">×</span>
              </button>

              <article className="paper-aged relative px-6 py-10 shadow-2xl sm:px-14 sm:py-14">
                <div aria-hidden className="pointer-events-none absolute inset-3 border border-brown/15" />
                <header className="ink-reveal relative text-center">
                  <p className="font-mono text-xs tracking-[0.25em] text-rose-deep">{formatExhibitNumber(exhibit.number)}</p>
                  <p className="eyebrow mt-3">{categoryLabel(exhibit.category)}</p>
                  <h2 id="reader-title" className="display mt-4 text-4xl text-umber sm:text-5xl">{exhibit.title}</h2>
                  <div className="rule-ornament mx-auto mt-6 max-w-[10rem]" aria-hidden><span className="font-serif text-brown-soft">❦</span></div>
                </header>

                <ExhibitBody
                  text={exhibit.body}
                  className={`relative mt-8 text-ink/90 ${
                    exhibit.presentation === "glass" || exhibit.presentation === "envelope"
                      ? "font-hand text-[1.6rem] leading-[1.5]"
                      : exhibit.presentation === "card"
                        ? "font-mono text-[0.95rem] leading-[1.9]"
                        : "font-serif text-[1.3rem] leading-[1.75]"
                  } animate-fade-up [animation-delay:.5s]`}
                />

                <footer className="relative mt-10 border-t border-brown/15 pt-6 text-xs text-brown-soft">
                  <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div>
                      <dt className="eyebrow !text-[0.6rem]">Added</dt>
                      <dd className="mt-1">{formatDate(exhibit.dateAdded)}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow !text-[0.6rem]">Collection</dt>
                      <dd className="mt-1">
                        {collection ? (
                          <Link className="underline decoration-brown/30 underline-offset-4 hover:decoration-brown" href={`/collections/${collection.slug}`} onClick={close}>
                            {collection.title}
                          </Link>
                        ) : "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="eyebrow !text-[0.6rem]">Author</dt>
                      <dd className="mt-1">{exhibit.isDemo ? "The museum (fictional)" : "Anonymous"}</dd>
                    </div>
                  </dl>
                  {exhibit.isDemo && <DemoBadge className="mt-5" />}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <SaveButton exhibit={exhibit} />
                  </div>
                </footer>
              </article>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
