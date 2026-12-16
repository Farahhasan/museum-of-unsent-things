"use client";

import { useEffect, useState } from "react";
import type { Exhibit } from "@/lib/types";
import { getReadingList, syncReadingList, toggleReadingList } from "@/lib/museum";

let synced = false;

export function useReadingList() {
  const [list, setList] = useState<number[]>([]);
  useEffect(() => {
    const sync = () => setList(getReadingList());
    sync();
    if (!synced) {
      synced = true;
      syncReadingList().catch(() => {});
    }
    window.addEventListener("mout:storage", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("mout:storage", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return list;
}

export default function SaveButton({ exhibit, variant = "ghost" }: { exhibit: Exhibit; variant?: "ghost" | "light" }) {
  const list = useReadingList();
  const saved = list.includes(exhibit.number);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  return (
    <>
      <button
        type="button"
        className={`btn ${variant === "light" ? "btn-light" : "btn-ghost"} !px-5 !py-3`}
        aria-pressed={saved}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const now = await toggleReadingList(exhibit);
          setMsg(now ? "Saved to your reading list." : "Removed from your reading list.");
          setBusy(false);
        }}
      >
        <span aria-hidden>{saved ? "❧" : "☙"}</span>
        {saved ? "Saved to reading list" : "Save to my reading list"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">{msg}</span>
    </>
  );
}
