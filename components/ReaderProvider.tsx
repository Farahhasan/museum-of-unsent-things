"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext } from "react";
import type { Exhibit } from "@/lib/types";

/** Every exhibit has its own reading page. `open()` takes the visitor there. */
export const exhibitHref = (e: Pick<Exhibit, "number">) => `/exhibit/${e.number}`;

interface ReaderCtx {
  open: (e: Exhibit) => void;
}
const Ctx = createContext<ReaderCtx>({ open: () => {} });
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
  const router = useRouter();
  const open = useCallback((e: Exhibit) => router.push(exhibitHref(e)), [router]);
  return <Ctx.Provider value={{ open }}>{children}</Ctx.Provider>;
}
