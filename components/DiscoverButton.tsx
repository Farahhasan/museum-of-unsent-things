"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { findUnexpected } from "@/lib/discovery";
import { exhibitHref } from "./ReaderProvider";

/** "Find me an exhibit" — takes the visitor to a published exhibit they haven't been shown yet. */
export default function DiscoverButton({ className = "", light = false, current }: { className?: string; light?: boolean; current?: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  return (
    <div className={className}>
      <button
        type="button"
        disabled={busy}
        className={`btn ${light ? "btn-light" : "btn-ghost"} w-full !px-4 !py-3 !tracking-[0.14em] sm:w-auto sm:!px-6 sm:!tracking-[0.2em] sm:whitespace-nowrap`}
        onClick={async () => {
          setBusy(true);
          setErr("");
          try {
            const e = await findUnexpected(current);
            if (e) router.push(exhibitHref(e));
            else setErr("The archive is empty for now.");
          } catch (x) {
            setErr(x instanceof Error ? x.message : "Something went wrong.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <span aria-hidden>✧</span> {busy ? "Opening a drawer…" : "Find me an exhibit"}
      </button>
      {err && <p role="alert" className="mt-2 text-sm text-rose-deep">{err}</p>}
    </div>
  );
}
