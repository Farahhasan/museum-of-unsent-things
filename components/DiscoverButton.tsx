"use client";

import { useState } from "react";
import { randomExhibit } from "@/lib/museum";
import { useReader } from "./ReaderProvider";

/** "Discover Something Unexpected" — opens a randomly chosen approved exhibit. */
export default function DiscoverButton({ className = "", light = false }: { className?: string; light?: boolean }) {
  const { open } = useReader();
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState<number | undefined>();
  const [err, setErr] = useState("");

  return (
    <div className={className}>
      <button
        type="button"
        disabled={busy}
        className={`btn ${light ? "btn-light" : "btn-ghost"} w-full !px-4 !py-3 !tracking-[0.14em] sm:w-auto sm:!px-6 sm:!tracking-[0.22em] sm:whitespace-nowrap`}
        onClick={async () => {
          setBusy(true);
          setErr("");
          try {
            const e = await randomExhibit({ excludeNumber: last });
            if (e) {
              setLast(e.number);
              open(e);
            } else setErr("The archive is empty for now.");
          } catch (x) {
            setErr(x instanceof Error ? x.message : "Something went wrong.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <span aria-hidden>✧</span> {busy ? "Searching the shelves…" : "Discover something unexpected"}
      </button>
      {err && <p role="alert" className="mt-2 text-sm text-rose-deep">{err}</p>}
    </div>
  );
}
