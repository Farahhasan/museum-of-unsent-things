"use client";

import Link from "next/link";
import { useState } from "react";
import { ExhibitBody } from "@/components/ReaderProvider";
import { ArchiveLoader, EmptyState, ErrorState, PageIntro } from "@/components/States";
import { deletePrivateEntry, listPrivateEntries } from "@/lib/museum";
import { categoryLabel, formatDate } from "@/lib/taxonomy";
import type { PrivateEntry } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

export default function PrivatePage() {
  const { data, loading, error, reload } = useAsync(() => listPrivateEntries(), []);
  const [openId, setOpenId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  async function remove(e: PrivateEntry) {
    if (!window.confirm(`Delete “${e.title}” permanently? This cannot be undone.`)) return;
    try {
      await deletePrivateEntry(e);
      setMsg("Entry deleted.");
      reload();
    } catch (x) {
      setMsg(x instanceof Error ? x.message : "Could not delete.");
    }
  }

  return (
    <>
      <PageIntro eyebrow="Yours alone" title="Kept Private">
        Words you chose not to send anywhere. Only you can see them here.
      </PageIntro>
      <div className="mx-auto max-w-3xl px-5">
        <p className="mb-10 border-l-2 border-beige pl-5 text-sm leading-relaxed text-brown-soft">
          Entries marked <em>this device</em> live only in this browser’s storage — anyone using this browser could read them, and clearing browser data erases them. Entries marked <em>your account</em> are readable only when you’re signed in. None of these are ever reviewed or displayed.
        </p>
        <p role="status" aria-live="polite" className="sr-only">{msg}</p>
        {loading ? (
          <ArchiveLoader label="Unlocking your drawer…" />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !data?.length ? (
          <EmptyState title="Your drawer is empty." action={{ href: "/leave", label: "Write something" }}>
            Anything you keep private will rest here.
          </EmptyState>
        ) : (
          <ul className="space-y-5">
            {data.map((e) => (
              <li key={e.id} className="paper p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="eyebrow">{categoryLabel(e.category)} · {formatDate(e.createdAt)} · {e.storage === "device" ? "this device" : "your account"}</p>
                    <h2 className="display mt-2 text-3xl text-umber">{e.title}</h2>
                  </div>
                  <div className="flex gap-4 text-[0.68rem] uppercase tracking-[0.2em]">
                    <button type="button" className="text-brown hover:underline" aria-expanded={openId === e.id} onClick={() => setOpenId(openId === e.id ? null : e.id)}>
                      {openId === e.id ? "Fold away" : "Read"}
                    </button>
                    <button type="button" className="text-rose-deep hover:underline" onClick={() => remove(e)}>Delete</button>
                  </div>
                </div>
                {openId === e.id && <ExhibitBody text={e.body} className="mt-6 font-serif text-xl leading-relaxed text-ink/90 animate-fade-up" />}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-12 text-center text-sm text-brown-soft">
          Want to keep entries across devices? <Link href="/account" className="underline">Sign in</Link> (optional).
        </p>
      </div>
    </>
  );
}
