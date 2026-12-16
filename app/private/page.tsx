"use client";

import Link from "next/link";
import { useState } from "react";
import { ExhibitBody } from "@/components/ReaderProvider";
import { ArchiveLoader, EmptyState, ErrorState, PageIntro } from "@/components/States";
import { deletePrivateEntry, listPrivateEntries, updatePrivateEntry } from "@/lib/museum";
import { LIMITS, categoryLabel, formatDate } from "@/lib/taxonomy";
import type { PrivateEntry } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

export default function PrivatePage() {
  const { data, loading, error, reload } = useAsync(() => listPrivateEntries(), []);
  const [openId, setOpenId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState<{ id: string; title: string; body: string } | null>(null);
  const [editError, setEditError] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(e: PrivateEntry) {
    if (!editing) return;
    setSaving(true);
    setEditError("");
    try {
      await updatePrivateEntry(e, editing);
      setEditing(null);
      setMsg("Changes saved.");
      reload();
    } catch (x) {
      setEditError(x instanceof Error ? x.message : "Could not save your changes.");
    } finally {
      setSaving(false);
    }
  }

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
          Entries marked <em>this device</em> live only in this browser’s storage — anyone using this browser could read them, and clearing browser data erases them. Entries marked <em>your account</em> are readable only when you’re signed in. You can edit or permanently delete any of them. None of these are ever reviewed or displayed.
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
                    <button type="button" className="text-brown hover:underline" aria-expanded={openId === e.id} onClick={() => { setOpenId(openId === e.id ? null : e.id); setEditing(null); }}>
                      {openId === e.id ? "Fold away" : "Read"}
                    </button>
                    <button type="button" className="text-brown hover:underline" onClick={() => { setOpenId(e.id); setEditError(""); setEditing({ id: e.id, title: e.title, body: e.body }); }}>
                      Edit
                    </button>
                    <button type="button" className="text-rose-deep hover:underline" onClick={() => remove(e)}>Delete</button>
                  </div>
                </div>
                {editing?.id === e.id ? (
                  <form className="mt-6 space-y-5 animate-fade-up" onSubmit={(ev) => { ev.preventDefault(); save(e); }}>
                    <div>
                      <label htmlFor={`t-${e.id}`} className="eyebrow">Title</label>
                      <input id={`t-${e.id}`} className="field !text-2xl" maxLength={LIMITS.titleMax} value={editing.title} onChange={(ev) => setEditing({ ...editing, title: ev.target.value })} />
                    </div>
                    <div>
                      <label htmlFor={`b-${e.id}`} className="eyebrow">Your words</label>
                      <textarea id={`b-${e.id}`} rows={10} className="mt-2 w-full border border-gold/70 bg-ivory p-4 font-text text-lg leading-relaxed text-ink focus:border-brown focus:outline-none" value={editing.body} onChange={(ev) => setEditing({ ...editing, body: ev.target.value })} />
                    </div>
                    {editError && <p role="alert" className="text-sm text-rose-deep">{editError}</p>}
                    <div className="flex flex-wrap gap-3">
                      <button type="submit" className="btn btn-primary !px-5 !py-3" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
                      <button type="button" className="btn btn-ghost !px-5 !py-3" onClick={() => setEditing(null)} disabled={saving}>Cancel</button>
                    </div>
                  </form>
                ) : (
                  openId === e.id && <ExhibitBody text={e.body} className="mt-6 read-text text-ink/90 animate-fade-up" />
                )}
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
