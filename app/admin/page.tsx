"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ExhibitArt } from "@/components/ExhibitCard";
import { ArchiveLoader, EmptyState, ErrorState } from "@/components/States";
import { screenText } from "@/lib/moderation";
import { MODE, approveSubmission, isModerator, listSubmissions, setSubmissionStatus } from "@/lib/museum";
import { FORMATS, FORMAT_BY_CATEGORY } from "@/lib/formats";
import { listWaitingWords, moderateWord } from "@/lib/guestbook";
import { MOODS, SIGNALS, listConfessionsForReview, moderateConfession, type ReviewConfession } from "@/lib/confessions";
import { COLLECTIONS, categoryLabel, defaultPresentationFor, formatDate, formatExhibitNumber } from "@/lib/taxonomy";
import type { CollectionSlug, ModerationStatus, Presentation, Submission } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";

type Tab = ModerationStatus | "words" | "confessions";
const TABS: { value: Tab; label: string }[] = [
  { value: "pending", label: "Awaiting review" },
  { value: "needs_changes", label: "On hold" },
  { value: "approved", label: "Published" },
  { value: "rejected", label: "Declined" },
  { value: "words", label: "Guestbook words" },
  { value: "confessions", label: "Confessions" },
];

export default function AdminPage() {
  const access = useAsync(() => isModerator(), []);
  if (access.loading) return <ArchiveLoader label="Checking your credentials…" />;
  if (!access.data)
    return (
      <EmptyState title="The curator’s desk is locked." action={{ href: "/account", label: "Sign in" }}>
        Only museum moderators can review submissions. If you are one, sign in with your moderator account.
      </EmptyState>
    );
  return <Desk />;
}

function Desk() {
  const [tab, setTab] = useState<Tab>("pending");
  const { data, loading, error, reload } = useAsync(() => (tab === "words" || tab === "confessions" ? Promise.resolve([]) : listSubmissions(tab)), [tab]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = data?.find((s) => s.id === selectedId) ?? data?.[0] ?? null;

  return (
    <div className="mx-auto max-w-7xl px-5 pt-12 md:px-10">
      <header className="flex flex-col justify-between gap-4 border-b border-beige pb-8 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Staff only</p>
          <h1 className="display mt-3 text-5xl text-umber">The Curator’s Desk</h1>
          <p className="mt-2 text-brown-soft">Review public submissions before they are placed on display. Private entries never appear here.</p>
        </div>
        {MODE === "demo" && (
          <p className="max-w-sm border-l-2 border-rose-deep/60 pl-4 text-xs leading-relaxed text-brown-soft">
            <strong className="text-brown">Demo mode.</strong> This desk shows submissions made in this browser only. Approving one publishes it to this browser’s gallery. Connect Supabase to moderate for real.
          </p>
        )}
      </header>

      <div role="tablist" aria-label="Submission status" className="mt-8 flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={tab === t.value}
            onClick={() => { setTab(t.value); setSelectedId(null); }}
            className={`shrink-0 rounded-full px-4 py-2 text-[0.68rem] uppercase tracking-[0.16em] ${tab === t.value ? "bg-forest text-ivory" : "text-brown hover:bg-cream"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-8">
        {tab === "words" ? (
          <WordsPanel />
        ) : tab === "confessions" ? (
          <ConfessionsPanel />
        ) : loading ? (
          <ArchiveLoader label="Opening the queue…" />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !data?.length ? (
          <EmptyState title={tab === "pending" ? "The desk is clear." : "Nothing here."}>
            {tab === "pending" ? (
              <>No submissions are waiting. {MODE === "demo" && <Link className="underline" href="/leave">Submit one to try the workflow.</Link>}</>
            ) : "No submissions with this status."}
          </EmptyState>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[20rem_1fr]">
            <ul aria-label="Submissions" className="max-h-[70vh] space-y-2 overflow-y-auto pr-1">
              {data.map((s) => {
                const flags = screenText(`${s.title}\n${s.body}`);
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(s.id)}
                      aria-current={selected?.id === s.id}
                      className={`w-full border p-4 text-left transition ${selected?.id === s.id ? "border-umber bg-cream" : "border-beige/80 hover:bg-cream/50"}`}
                    >
                      <span className="eyebrow !text-[0.58rem]">{categoryLabel(s.category)} · {formatDate(s.submittedAt)}</span>
                      <span className="display mt-1 block text-xl text-umber">{s.title}</span>
                      {flags.length > 0 && <span className="mt-1 block text-xs text-rose-deep">⚑ {flags.length} screening {flags.length === 1 ? "note" : "notes"}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            {selected && <Review key={selected.id} sub={selected} onDone={() => { setSelectedId(null); reload(); }} />}
          </div>
        )}
      </div>
    </div>
  );
}

function Review({ sub, onDone }: { sub: Submission; onDone: () => void }) {
  const [title, setTitle] = useState(sub.title);
  const [body, setBody] = useState(sub.body);
  const [collection, setCollection] = useState<CollectionSlug>(sub.suggestedCollection ?? "words-never-said");
  const [presentation] = useState<Presentation>(defaultPresentationFor(sub.category));
  const [note, setNote] = useState(sub.moderationNote ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const flags = useMemo(() => screenText(`${title}\n${body}`), [title, body]);
  const readOnly = sub.status === "approved";

  useEffect(() => setMsg(""), [sub.id]);

  async function act(kind: "approve" | "needs_changes" | "rejected" | "pending") {
    setBusy(true);
    setMsg("");
    try {
      if (kind === "approve") {
        if (title.trim().length < 2 || body.trim().length < 40) throw new Error("Title and text are too short to publish.");
        const n = await approveSubmission(sub, { title, body, collection, presentation, note });
        setMsg(`Published as ${formatExhibitNumber(n)}.`);
      } else {
        await setSubmissionStatus(sub, kind, note);
        setMsg("Status updated.");
      }
      setTimeout(onDone, 700);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={`Review: ${sub.title}`} className="grid gap-8 xl:grid-cols-[1fr_18rem]">
      <div className="space-y-6">
        {flags.length > 0 && (
          <div role="note" className="border-l-2 border-rose-deep bg-cream/70 p-5 text-sm text-brown">
            <p className="font-medium text-umber">Screening notes (advisory — you decide)</p>
            <ul className="mt-2 space-y-1">
              {flags.map((f) => (
                <li key={f.kind}>⚑ {f.label}{f.excerpt ? <>: <span className="font-mono text-xs">{f.excerpt}</span></> : null}</li>
              ))}
            </ul>
            {flags.some((f) => f.kind === "wellbeing") && (
              <p className="mt-3 text-xs leading-relaxed">
                Wellbeing guideline: do not publish content that describes methods of self-harm. Submissions are anonymous, so we cannot contact the writer — follow your organisation’s safeguarding policy.
              </p>
            )}
          </div>
        )}
        <div>
          <label className="eyebrow" htmlFor="rv-title">Title</label>
          <input id="rv-title" className="field !text-2xl" value={title} onChange={(e) => setTitle(e.target.value)} readOnly={readOnly} />
        </div>
        <div>
          <label className="eyebrow" htmlFor="rv-body">Text <span className="normal-case tracking-normal">(edit only to remove identifying details)</span></label>
          <textarea id="rv-body" rows={14} className="mt-2 w-full border border-beige bg-ivory p-4 font-serif text-lg leading-relaxed focus:border-brown focus:outline-none" value={body} onChange={(e) => setBody(e.target.value)} readOnly={readOnly} />
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="eyebrow" htmlFor="rv-col">Collection</label>
            <select id="rv-col" className="field !text-lg" value={collection} onChange={(e) => setCollection(e.target.value as CollectionSlug)} disabled={readOnly}>
              {COLLECTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <p className="eyebrow">Shown as</p>
            <p className="mt-2 font-serif text-lg text-umber">{FORMATS.find((f) => f.value === FORMAT_BY_CATEGORY[sub.category])?.shownAs}</p>
            <p className="mt-1 text-xs text-brown-soft">Follows the kind of writing the visitor chose.</p>
          </div>
        </div>
        <div>
          <label className="eyebrow" htmlFor="rv-note">Internal note <span className="normal-case tracking-normal">(never shown publicly)</span></label>
          <input id="rv-note" className="field !text-base !font-sans" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        {!readOnly ? (
          <div className="flex flex-wrap gap-3 border-t border-beige pt-6">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => act("approve")}>Approve &amp; publish</button>
            {sub.status !== "needs_changes" && <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => act("needs_changes")}>Put on hold</button>}
            {sub.status !== "pending" && <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => act("pending")}>Return to queue</button>}
            {sub.status !== "rejected" && <button type="button" className="btn btn-ghost !text-rose-deep" disabled={busy} onClick={() => act("rejected")}>Decline</button>}
          </div>
        ) : (
          <p className="text-sm text-brown-soft">This submission has been published.</p>
        )}
        <p role="status" aria-live="polite" className="text-sm text-umber">{msg}</p>
      </div>

      <aside aria-label="Preview">
        <p className="eyebrow mb-4">Gallery preview</p>
        <div className="pointer-events-none">
          <ExhibitArt
            exhibit={{ id: "preview", number: 0, title, body, category: sub.category, collection, presentation, dateAdded: new Date().toISOString(), isDemo: false }}
            compact
          />
        </div>
        <p className="display mt-4 text-2xl text-umber">{title}</p>
        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-brown-soft">{categoryLabel(sub.category)} · Anonymous</p>
      </aside>
    </section>
  );
}

/** Words typed by visitors in "A Word Before You Leave" wait here. Suggested words never need review. */
function WordsPanel() {
  const { data, loading, reload } = useAsync(() => listWaitingWords(), []);
  const [msg, setMsg] = useState("");
  async function decide(word: string, status: "approved" | "hidden") {
    try {
      await moderateWord(word, status);
      setMsg(status === "approved" ? `“${word}” now appears in the guestbook.` : `“${word}” will not be shown.`);
      reload();
    } catch (x) {
      setMsg(x instanceof Error ? x.message : "That word couldn't be updated.");
    }
  }
  if (loading) return <ArchiveLoader label="Gathering the words…" />;
  return (
    <div className="max-w-2xl">
      <p className="text-sm text-brown-soft">Words visitors typed themselves. Approve to show them in the guestbook, or hide them. No names or details are stored with any word.</p>
      <p role="status" aria-live="polite" className="mt-3 text-sm text-umber">{msg}</p>
      {!data?.length ? (
        <EmptyState title="No words are waiting." />
      ) : (
        <ul className="mt-6 divide-y divide-gold/50 border-y border-gold/60">
          {data.map((w) => (
            <li key={w.word} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <span className="font-serif text-2xl italic text-umber">{w.word} <span className="font-sans text-xs not-italic text-brown-soft">×{w.times}</span></span>
              <span className="flex gap-2">
                <button type="button" className="btn btn-primary !px-4 !py-2" onClick={() => decide(w.word, "approved")}>Show</button>
                <button type="button" className="btn btn-ghost !px-4 !py-2" onClick={() => decide(w.word, "hidden")}>Hide</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Confessions from the Confessions Wing wait here. Nothing appears on the wall until a curator shows it. */
function ConfessionsPanel() {
  const [status, setStatus] = useState<ReviewConfession["status"]>("pending");
  const { data, loading, error, reload } = useAsync(() => listConfessionsForReview(status), [status]);
  const [msg, setMsg] = useState("");
  async function decide(c: ReviewConfession, next: ReviewConfession["status"]) {
    try {
      await moderateConfession(c.id, next);
      setMsg(next === "approved" ? "Shown on the wall." : next === "hidden" ? "Hidden. It will not be shown." : "Returned to the queue.");
      reload();
    } catch (x) {
      setMsg(x instanceof Error ? x.message : "That confession couldn't be updated.");
    }
  }
  return (
    <div className="max-w-3xl">
      <p className="text-sm text-brown-soft">
        Anonymous confessions from the Confessions Wing. Hide anything that names or clearly points to a real person (names, desks, initials, teams), anything unkind, and anything that isn’t really a confession. Guesses and reactions are private to each writer and never appear here.
      </p>
      <div className="mt-5 flex gap-2" role="group" aria-label="Confession status">
        {(["pending", "approved", "hidden"] as const).map((s) => (
          <button key={s} type="button" aria-pressed={status === s} onClick={() => { setStatus(s); setMsg(""); }} className={`border px-3 py-1.5 text-[0.68rem] uppercase tracking-[0.16em] ${status === s ? "border-umber bg-umber text-ivory" : "border-beige text-brown hover:bg-cream"}`}>
            {s === "pending" ? "Waiting" : s === "approved" ? "On the wall" : "Hidden"}
          </button>
        ))}
      </div>
      <p role="status" aria-live="polite" className="mt-3 text-sm text-umber">{msg}</p>
      {loading ? (
        <ArchiveLoader label="Opening the confessions…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState title={status === "pending" ? "No confessions are waiting." : "Nothing here."} />
      ) : (
        <ul className="mt-4 space-y-4">
          {data.map((c) => {
            const flags = screenText(`${c.body}\n${c.song ?? ""}`);
            return (
              <li key={c.id} className="border border-beige bg-ivory p-5">
                <p className="eyebrow !text-[0.58rem]">{MOODS.find((m) => m.value === c.mood)?.label} · {formatDate(c.createdAt)}</p>
                <p className="mt-2 font-text text-lg leading-relaxed text-umber">{c.body}</p>
                {(c.song || c.signal) && (
                  <p className="mt-2 text-sm text-brown-soft">
                    {c.song && <>Song: {c.song}. </>}
                    {c.signal && <>Signal: {SIGNALS.find((s) => s.value === c.signal)?.phrase} on {c.day}.</>}
                  </p>
                )}
                {flags.length > 0 && (
                  <ul className="mt-2 text-xs text-rose-deep">
                    {flags.map((f) => <li key={f.kind}>⚑ {f.label}{f.excerpt ? `: ${f.excerpt}` : ""}</li>)}
                  </ul>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {c.status !== "approved" && <button type="button" className="btn btn-primary !px-4 !py-2" onClick={() => decide(c, "approved")}>Show on the wall</button>}
                  {c.status !== "hidden" && <button type="button" className="btn btn-ghost !px-4 !py-2 !text-rose-deep" onClick={() => decide(c, "hidden")}>Hide</button>}
                  {c.status !== "pending" && <button type="button" className="btn btn-ghost !px-4 !py-2" onClick={() => decide(c, "pending")}>Return to queue</button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
