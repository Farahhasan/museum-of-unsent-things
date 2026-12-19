"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArchiveLoader, ErrorState } from "@/components/States";
import {
  DAYS, LIMITS, MOODS, REACTIONS, SIGNALS,
  addPick, answerGuess, identifyingHints, listPicks, listWall, myConfessions, myGuesses, react, reactedTo, removePick,
  sendGuess, signedInEmail, submitConfession, validateConfession,
  type Confession, type CrushPick, type Day, type Mood, type MyConfession, type MyGuess, type Reaction, type Signal,
} from "@/lib/confessions";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useAsync } from "@/lib/useAsync";

const moodOf = (m: Mood) => MOODS.find((x) => x.value === m)!;
const signalOf = (s: Signal) => SIGNALS.find((x) => x.value === s)!;
const DAY_NAMES: Record<Day, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday" };

function ago(iso: string): string {
  const mins = Math.max(0, (Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return "just now";
  if (mins < 60 * 24) return `${Math.floor(mins / 60)}h`;
  if (mins < 60 * 24 * 7) return `${Math.floor(mins / 1440)}d`;
  return `${Math.floor(mins / 10080)}w`;
}

export default function ConfessionsWing() {
  const wall = useAsync(() => listWall(), []);
  const guesses = useAsync(() => myGuesses(), []);
  const mine = useAsync(() => myConfessions(), []);
  const [filter, setFilter] = useState<Mood | "all">("all");
  const shown = (wall.data ?? []).filter((c) => filter === "all" || c.mood === filter);

  return (
    <div className="pb-8">
      <header className="mx-auto max-w-3xl px-5 pt-16 pb-10 text-center md:pt-24 ink-reveal">
        <p className="eyebrow">New wing · open late</p>
        <h1 className="display mt-5 text-6xl text-umber md:text-8xl">
          The confessions <em className="text-terracotta-deep">wing</em>
        </h1>
        <p className="mx-auto mt-6 max-w-xl font-text text-xl italic leading-relaxed text-brown md:text-2xl">
          Say the thing you never sent. No names, ever. If they feel the same, they’ll find a way to tell you.
        </p>
      </header>

      <ol className="mx-auto grid max-w-4xl gap-4 px-5 sm:grid-cols-3">
        {[
          ["01", "Write it as an unsent text", "Pick a mood: crush, hint or what if."],
          ["02", "Attach a song and a signal", "Like “wear blue on Friday”."],
          ["03", "Or go fully secret", "Names show only if it’s mutual."],
        ].map(([n, t, d]) => (
          <li key={n} className="border border-gold/70 bg-ivory px-5 py-4">
            <span className="display text-3xl text-terracotta-deep">{n}</span>
            <p className="mt-1 font-medium text-umber">{t}</p>
            <p className="text-sm text-brown-soft">{d}</p>
          </li>
        ))}
      </ol>

      <section id="wall" aria-labelledby="wall-h" className="mx-auto mt-20 max-w-7xl px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="wall-h" className="display text-5xl text-umber">On the wall</h2>
          <div role="group" aria-label="Filter by mood" className="flex flex-wrap gap-2">
            {[{ value: "all" as const, label: "All" }, ...MOODS].map((m) => (
              <button
                key={m.value}
                type="button"
                aria-pressed={filter === m.value}
                onClick={() => setFilter(m.value)}
                className={`border px-4 py-2 text-[0.7rem] uppercase tracking-[0.18em] transition ${filter === m.value ? "border-umber bg-umber text-ivory" : "border-gold bg-ivory text-brown hover:bg-cream"}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {wall.loading && !wall.data ? (
          <ArchiveLoader label="Opening the wall…" />
        ) : wall.error ? (
          <ErrorState message={wall.error} onRetry={wall.reload} />
        ) : !shown.length ? (
          <p className="py-20 text-center font-serif text-2xl italic text-brown-soft">
            {filter === "all" ? "No confessions on the wall yet. Perhaps the first will be yours." : "None in this mood yet."}
          </p>
        ) : (
          <ul className="mt-8 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((c) => (
              <ConfessionCard key={c.id} c={c} myGuesses={(guesses.data ?? []).filter((g) => g.confessionId === c.id)} onGuessed={() => { guesses.reload(); wall.reload(); mine.reload(); }} />
            ))}
          </ul>
        )}
      </section>

      {!!mine.data?.length && (
        <section aria-labelledby="mine-h" className="mx-auto mt-20 max-w-7xl px-5 md:px-10">
          <h2 id="mine-h" className="display text-4xl text-umber">Your confessions</h2>
          <p className="mt-2 text-sm text-brown-soft">Only you can see this, and only in this browser. Reactions and guesses are never shown to anyone else.</p>
          <ul className="mt-6 grid gap-5 lg:grid-cols-2">
            {mine.data.map((m) => <MyConfessionCard key={m.id} m={m} onChange={mine.reload} />)}
          </ul>
        </section>
      )}

      <section className="mx-auto mt-20 flex max-w-7xl flex-wrap gap-6 px-5 md:px-10">
        <WriteForm onSent={() => { mine.reload(); wall.reload(); }} />
        <SecretMatch />
      </section>

      <section aria-labelledby="rules-h" className="mx-auto mt-16 max-w-7xl px-5 md:px-10">
        <div className="flex flex-wrap gap-x-8 gap-y-2 border-t border-gold/70 pt-6 text-sm text-brown-soft">
          <h2 id="rules-h" className="font-medium text-umber">House rules</h2>
          <span>Hints, not names</span>
          <span>Every post is anonymous</span>
          <span>Be kind, no roasting</span>
          <span>Every confession is read by a curator first</span>
        </div>
        <details className="mt-6 max-w-2xl text-sm text-brown-soft">
          <summary className="cursor-pointer text-[0.7rem] uppercase tracking-[0.2em]">How your privacy is kept</summary>
          <ul className="mt-4 list-disc space-y-1.5 pl-5 leading-relaxed">
            <li>No name, account, email or IP address is stored with a confession, a reaction or a guess.</li>
            <li>Confessions are read by a curator before they appear. Anything that names or clearly points to someone isn’t shown.</li>
            <li>Reaction numbers and guesses are never public. Only the writer sees them, using a private key kept in their browser. Clearing your browser data removes that key.</li>
            <li>Secret match needs a sign-in so nobody can claim someone else’s email. Your list is visible only to you, and a match appears only when it’s mutual.</li>
            <li>Words can still be recognised by people who know you. Leave out anything you wouldn’t want traced back.</li>
          </ul>
        </details>
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * One confession on the wall
 * ------------------------------------------------------------------------- */
function ConfessionCard({ c, myGuesses, onGuessed }: { c: Confession; myGuesses: MyGuess[]; onGuessed: () => void }) {
  const inputId = useId();
  const mood = moodOf(c.mood);
  const [reacted, setReacted] = useState<Reaction[]>([]);
  const [open, setOpen] = useState(false);
  const [guess, setGuess] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const myGuess = myGuesses.find((g) => g.kind === "guess");
  const saidItsMe = myGuesses.some((g) => g.kind === "its_me");

  useEffect(() => setReacted(reactedTo()[c.id] ?? []), [c.id]);

  async function tap(kind: Reaction) {
    if (reacted.includes(kind)) return;
    setReacted((r) => [...r, kind]);
    try { await react(c.id, kind); } catch { setReacted((r) => r.filter((k) => k !== kind)); }
  }
  async function submitGuess(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!guess.trim()) return setErr("Type a guess first.");
    setBusy(true);
    try { await sendGuess(c.id, "guess", guess); setGuess(""); onGuessed(); }
    catch (x) { setErr(x instanceof Error ? x.message : "Your guess couldn’t be sent."); }
    finally { setBusy(false); }
  }
  async function itsMe() {
    if (saidItsMe) return;
    try { await sendGuess(c.id, "its_me", null); onGuessed(); } catch { /* ignore */ }
  }

  return (
    <li className="flex flex-col gap-4 border border-gold/70 bg-ivory p-5 shadow-[0_24px_50px_-40px_rgba(46,34,27,.6)]">
      <div className="flex items-center justify-between gap-3 font-type text-[0.68rem] uppercase tracking-[0.14em] text-brown-soft">
        <span className="flex items-center gap-1.5">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
          Unsent confession · anonymous
        </span>
        <span>{ago(c.createdAt)}</span>
      </div>
      {c.isDemo && <span className="self-start border border-gold/70 px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.18em] text-brown-soft">Fictional demonstration</span>}

      <div className="flex flex-col items-end gap-1">
        <p className="max-w-[92%] rounded-[1.3rem] rounded-br-md px-4 py-3 text-[0.98rem] leading-snug text-ivory" style={{ background: mood.color }}>
          <span className="sr-only">{mood.label}: </span>{c.body}
        </p>
        <span className="flex items-center gap-1 text-xs text-rose-deep">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5v.5" /></svg>
          Not delivered
        </span>
      </div>

      {c.song && (
        <p className="flex items-center gap-3 bg-cream px-3 py-2 text-sm text-brown">
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-umber text-ivory">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          </span>
          <span><span className="sr-only">Song: </span>{c.song}</span>
        </p>
      )}
      {c.signal && (
        <p className="flex items-center gap-2.5 text-sm text-umber">
          <span aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: signalOf(c.signal).color }} />
          If you feel the same: {signalOf(c.signal).phrase} on {DAY_NAMES[c.day ?? "Fri"]}
        </p>
      )}

      <div role="group" aria-label="React kindly" className="flex flex-wrap gap-1.5">
        {REACTIONS.map((r) => (
          <button
            key={r.value}
            type="button"
            aria-pressed={reacted.includes(r.value)}
            onClick={() => tap(r.value)}
            className={`border px-3 py-1.5 text-[0.8rem] transition ${reacted.includes(r.value) ? "border-terracotta-deep bg-[#ecd8d2] text-rose-deep" : "border-gold/70 bg-[#fbf6ec] text-brown-soft hover:bg-cream"}`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="border border-forest bg-cream px-3 py-2 text-sm text-forest hover:bg-sage-tint">
          Guess who it’s about
        </button>
        <span className="text-xs text-brown-soft">{c.guessCount} {c.guessCount === 1 ? "person has" : "people have"} guessed</span>
      </div>
      {open && (
        <div className="bg-cream p-3">
          {myGuess ? (
            <p role="status" className="text-sm text-forest">
              You guessed “{myGuess.guess}”.{" "}
              {myGuess.hint === "warm" ? "The writer says: warm 🔥" : myGuess.hint === "cold" ? "The writer says: cold 🧊" : "Sent privately. If the writer marks it warm or cold, only you will see it."}
            </p>
          ) : (
            <form onSubmit={submitGuess} noValidate>
              <label htmlFor={inputId} className="text-sm text-forest">Your guess goes only to the writer. It is never shown on the wall.</label>
              <div className="mt-2 flex gap-2">
                <input id={inputId} maxLength={LIMITS.guessMax} value={guess} onChange={(e) => { setGuess(e.target.value); setErr(""); }} placeholder="I think it’s…" className="min-w-0 flex-1 border border-gold bg-[#fbf6ec] px-3 py-2 text-sm text-ink focus:border-brown focus:outline-none" />
                <button type="submit" className="btn btn-forest !px-4 !py-2" disabled={busy}>Send</button>
              </div>
              {err && <p role="alert" className="mt-2 text-sm text-rose-deep">{err}</p>}
            </form>
          )}
        </div>
      )}
      <button type="button" onClick={itsMe} aria-pressed={saidItsMe} className={`self-start px-3 py-2 text-sm ${saidItsMe ? "bg-sage-tint text-forest" : "border border-dashed border-terracotta-deep text-rose-deep hover:bg-cream"}`}>
        {saidItsMe ? "Sent privately to the writer" : "I think this is about me"}
      </button>
    </li>
  );
}

/* ---------------------------------------------------------------------------
 * The writer's private view
 * ------------------------------------------------------------------------- */
function MyConfessionCard({ m, onChange }: { m: MyConfession; onChange: () => void }) {
  const [msg, setMsg] = useState("");
  async function answer(id: string, hint: "warm" | "cold") {
    try { await answerGuess(m, id, hint); setMsg(hint === "warm" ? "Marked warm." : "Marked cold."); onChange(); }
    catch (x) { setMsg(x instanceof Error ? x.message : "That couldn’t be sent."); }
  }
  const status = m.status === "pending" ? "Waiting for a curator" : m.status === "approved" ? "On the wall" : "Not shown";
  return (
    <li className="border border-gold/70 bg-ivory p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="font-type text-[0.68rem] uppercase tracking-[0.14em] text-brown-soft">{status} · {ago(m.createdAt)}</span>
        <span className="text-xs text-brown-soft">{moodOf(m.mood).label}</span>
      </div>
      <p className="mt-3 font-text text-lg leading-relaxed text-brown">{m.body}</p>
      {m.status === "approved" && (
        <>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-brown-soft">
            {REACTIONS.map((r) => <span key={r.value}>{r.label} · <strong className="font-medium text-umber">{m.reactions[r.value]}</strong></span>)}
          </p>
          <p className="mt-1 text-sm text-forest">{m.itsMe} {m.itsMe === 1 ? "person thinks" : "people think"} this is about them.</p>
          <div className="mt-4">
            <p className="eyebrow">Guesses</p>
            {!m.guesses.length ? (
              <p className="mt-2 text-sm italic text-brown-soft">No guesses yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-gold/50 border-y border-gold/60">
                {m.guesses.map((g) => (
                  <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                    <span className="text-sm text-umber">“{g.guess}”</span>
                    <span className="flex gap-1.5">
                      {(["warm", "cold"] as const).map((h) => (
                        <button key={h} type="button" aria-pressed={g.hint === h} onClick={() => answer(g.id, h)} className={`border px-3 py-1 text-xs ${g.hint === h ? "border-forest bg-forest text-ivory" : "border-gold text-brown hover:bg-cream"}`}>
                          {h === "warm" ? "Warm 🔥" : "Cold 🧊"}
                        </button>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
      <p role="status" aria-live="polite" className="mt-2 text-xs text-umber">{msg}</p>
    </li>
  );
}

/* ---------------------------------------------------------------------------
 * Writing a confession
 * ------------------------------------------------------------------------- */
function WriteForm({ onSent }: { onSent: () => void }) {
  const ids = { body: useId(), song: useId() };
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<Mood>("crush");
  const [song, setSong] = useState("");
  const [signal, setSignal] = useState<Signal | null>("blue");
  const [day, setDay] = useState<Day>("Fri");
  const [trap, setTrap] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const openedAt = useRef(Date.now());
  const hints = useMemo(() => identifyingHints(`${body}\n${song}`), [body, song]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const input = { mood, body, song, signal, day };
    const problem = validateConfession(input);
    if (problem) return setError(problem);
    setBusy(true);
    try {
      if (trap || Date.now() - openedAt.current < 2000) {
        await new Promise((r) => setTimeout(r, 600));
      } else {
        await submitConfession(input);
      }
      setSent(true);
      setBody("");
      setSong("");
      onSent();
    } catch (x) {
      setError(x instanceof Error ? x.message : "Your confession couldn’t be left just now.");
    } finally {
      setBusy(false);
    }
  }

  const chip = (on: boolean) => `border px-4 py-2 text-sm transition ${on ? "border-umber bg-umber text-ivory" : "border-gold bg-[#fbf6ec] text-brown hover:bg-cream"}`;

  return (
    <form id="write" onSubmit={submit} noValidate className="flex min-w-0 flex-[999_1_32rem] flex-col gap-6 border border-gold/70 bg-ivory p-6 md:p-8">
      <h2 className="display text-4xl text-umber">Write your unsent text</h2>

      <div>
        <label htmlFor={ids.body} className="eyebrow">Your confession</label>
        <textarea id={ids.body} rows={3} maxLength={LIMITS.bodyMax} value={body} onChange={(e) => { setBody(e.target.value); setSent(false); setError(""); }} placeholder="to the person who…" aria-describedby={`${ids.body}-help`} className="mt-2 w-full resize-y border border-gold bg-[#fbf6ec] p-3 font-text text-lg text-ink focus:border-brown focus:outline-none" />
        <p id={`${ids.body}-help`} className="mt-1 flex justify-between gap-4 text-xs text-brown-soft">
          <span>Use hints, not names or desk spots. Every confession is read by a curator first.</span>
          <span aria-hidden>{body.length}/{LIMITS.bodyMax}</span>
        </p>
        {hints.length > 0 && (
          <ul role="note" className="mt-2 space-y-0.5 border-l-2 border-rose-deep pl-3 text-xs text-rose-deep">
            {hints.map((h) => <li key={h}>{h}</li>)}
          </ul>
        )}
      </div>

      <fieldset>
        <legend className="eyebrow">Mood</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button key={m.value} type="button" aria-pressed={mood === m.value} onClick={() => setMood(m.value)} className={`border px-4 py-2 text-sm transition ${mood === m.value ? "border-transparent text-ivory" : "border-gold bg-[#fbf6ec] text-brown hover:bg-cream"}`} style={mood === m.value ? { background: m.color } : undefined}>
              {m.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={ids.song} className="eyebrow">Dedicate a song (optional)</label>
        <input id={ids.song} maxLength={LIMITS.songMax} value={song} onChange={(e) => setSong(e.target.value)} placeholder="Song · Artist" className="mt-2 w-full border border-gold bg-[#fbf6ec] px-3 py-2.5 text-ink focus:border-brown focus:outline-none" />
      </div>

      <fieldset>
        <legend className="eyebrow">If they feel the same, they should…</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SIGNALS.map((s) => (
            <button key={s.value} type="button" aria-pressed={signal === s.value} onClick={() => setSignal(s.value)} className={chip(signal === s.value)}>{s.label}</button>
          ))}
          <button type="button" aria-pressed={signal === null} onClick={() => setSignal(null)} className={chip(signal === null)}>No signal</button>
        </div>
        {signal && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="On which day">
            <span className="mr-1 text-sm text-brown-soft">on</span>
            {DAYS.map((d) => (
              <button key={d} type="button" aria-pressed={day === d} aria-label={DAY_NAMES[d]} onClick={() => setDay(d)} className={`border px-3 py-1 text-xs ${day === d ? "border-terracotta-deep bg-[#ecd8d2] text-rose-deep" : "border-gold/70 bg-[#fbf6ec] text-brown-soft"}`}>{d}</button>
            ))}
          </div>
        )}
      </fieldset>

      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Leave this empty<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
      </div>

      <div className="flex flex-col items-end gap-1 bg-cream p-4" aria-label="Preview">
        <span className="self-start text-xs text-brown-soft">Preview · from: anonymous</span>
        <p className="max-w-[92%] rounded-[1.3rem] rounded-br-md px-4 py-3 text-ivory" style={{ background: moodOf(mood).color }}>{body.trim() || "to the person who…"}</p>
        <span className="text-xs text-rose-deep">Not delivered</span>
      </div>

      {error && <p role="alert" className="text-sm text-rose-deep">{error}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Leaving it…" : "Leave it unsent"}</button>
        {sent && <p role="status" className="text-sm text-forest">Sent for review. A curator will read it before it goes on the wall. You can follow it under “Your confessions”.</p>}
      </div>
    </form>
  );
}

/* ---------------------------------------------------------------------------
 * Secret match
 * ------------------------------------------------------------------------- */
function SecretMatch() {
  const id = useId();
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [picks, setPicks] = useState<CrushPick[]>([]);
  const [matches, setMatches] = useState<string[]>([]);
  const [their, setTheir] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try { const r = await listPicks(); setPicks(r.picks); setMatches(r.matches); } catch (x) { setMsg(x instanceof Error ? x.message : ""); }
  }
  useEffect(() => {
    signedInEmail().then((e) => { setEmail(e); if (e) refresh(); });
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (!/^\S+@\S+\.\S+$/.test(their.trim())) return setMsg("Enter their work email.");
    setBusy(true);
    try { await addPick(their); setTheir(""); setMsg("Locked in. Nobody can see your list."); await refresh(); }
    catch (x) { setMsg(x instanceof Error ? x.message : "That couldn’t be added."); }
    finally { setBusy(false); }
  }

  return (
    <section id="match" aria-labelledby="match-h" className="flex min-w-0 flex-[1_1_20rem] flex-col gap-4 bg-forest p-6 text-ivory md:p-8">
      <span className="self-start bg-forest-deep px-3 py-1 text-[0.68rem] uppercase tracking-[0.18em] text-gold">100% private</span>
      <h2 id="match-h" className="display text-4xl">Secret match</h2>
      <p className="text-[#e2d6c0]">Add the work email of someone you like. If they add you too, you both see “It’s a match”. If not, nobody ever finds out.</p>

      {!isSupabaseConfigured ? (
        <p className="bg-forest-deep p-4 text-sm text-[#e2d6c0]">Secret match needs accounts, which aren’t switched on in this demo.</p>
      ) : email === undefined ? (
        <p className="text-sm text-[#e2d6c0]">Checking…</p>
      ) : !email ? (
        <div className="bg-forest-deep p-4 text-sm text-[#e2d6c0]">
          <p>Sign in with your work email first, so nobody can pretend to be you.</p>
          <Link href="/account" className="btn btn-light mt-4">Sign in</Link>
        </div>
      ) : (
        <>
          {matches.map((m) => (
            <div key={m} role="status" className="bg-ivory p-5 text-center text-umber">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="#9a5442" aria-hidden className="mx-auto"><path d="M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.3 5 6.6 5c2 0 3.6 1.1 4.4 2.6h2C13.8 6.1 15.4 5 17.4 5 20.7 5 23 8.3 21.5 11.8 19.5 16.4 12 21 12 21z" /></svg>
              <p className="display mt-1 text-3xl">It’s a match</p>
              <p className="mt-1 text-sm text-brown-soft">You and {m} added each other. Only the two of you can see this.</p>
            </div>
          ))}
          <form onSubmit={add} noValidate className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm text-gold">Their email</label>
            <input id={id} type="email" autoComplete="off" value={their} onChange={(e) => setTheir(e.target.value)} placeholder="them@company.com" className="border-0 bg-ivory px-3 py-2.5 text-ink focus:outline-2 focus:outline-gold" />
            <button type="submit" disabled={busy} className="btn mt-2 bg-gold text-forest-deep hover:bg-[#e2c99f]">Lock it in</button>
          </form>
          <p role="status" aria-live="polite" className="text-sm text-[#e2d6c0]">{msg}</p>
          {!!picks.length && (
            <div>
              <p className="text-[0.68rem] uppercase tracking-[0.18em] text-gold">Your secret list (only you see this)</p>
              <ul className="mt-2 space-y-1.5">
                {picks.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 bg-forest-deep px-3 py-2 text-sm">
                    <span className="truncate">{p.email}</span>
                    <button type="button" onClick={async () => { await removePick(p.id); refresh(); }} className="text-xs text-gold underline underline-offset-4">Remove</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-xs text-[#cfc3ab]">Signed in as {email}. Up to three people.</p>
        </>
      )}
    </section>
  );
}
