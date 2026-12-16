"use client";

import { useEffect, useId, useRef, useState } from "react";
import ClosingNote from "@/components/ClosingNote";
import { ArchiveLoader, ErrorState } from "@/components/States";
import { SUGGESTED_WORDS, alreadyLeftToday, leaveWord, listWords, validateWord } from "@/lib/guestbook";
import { useAsync } from "@/lib/useAsync";

export default function WordBeforeYouLeave() {
  const ownId = useId();
  const [picked, setPicked] = useState("");
  const [own, setOwn] = useState("");
  const [trap, setTrap] = useState(""); // filled in only by automated form-fillers
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<"shown" | "held" | null>(null);
  const [leftToday, setLeftToday] = useState(false);
  const openedAt = useRef(Date.now());
  const { data: words, loading, error: listError, reload } = useAsync(() => listWords(), []);

  useEffect(() => setLeftToday(alreadyLeftToday()), []);

  const word = own.trim() ? own : picked;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const problem = validateWord(word);
    if (problem) return setError(problem);
    setBusy(true);
    try {
      // Quietly ignore submissions from automated form-fillers.
      if (trap || Date.now() - openedAt.current < 1500) {
        await new Promise((r) => setTimeout(r, 600));
        setDone("held");
        return;
      }
      setDone(await leaveWord(word));
      setLeftToday(true);
      reload();
    } catch (x) {
      setError(x instanceof Error ? x.message : "Your word couldn't be left just now.");
    } finally {
      setBusy(false);
    }
  }

  const max = Math.max(1, ...(words ?? []).map((w) => w.times));

  return (
    <div className="mx-auto max-w-4xl px-5 pt-16 md:pt-24">
      <header className="text-center ink-reveal">
        <p className="eyebrow">The guestbook</p>
        <h1 className="display mt-5 text-5xl text-umber md:text-7xl">A Word Before You Leave</h1>
        <p className="mx-auto mt-6 max-w-lg font-serif text-xl italic leading-relaxed text-brown-soft">
          If you’d like, leave a single word behind. No name, no message. Just a word.
        </p>
      </header>

      <div className="mx-auto mt-14 max-w-2xl border border-gold/70 bg-ivory px-6 py-10 shadow-[0_24px_50px_-40px_rgba(46,34,27,.6)] sm:px-12">
        {done ? (
          <div role="status" className="text-center animate-fade-up">
            <p className="font-hand text-3xl text-umber">Thank you.</p>
            <p className="mt-3 font-text text-lg leading-relaxed text-brown">
              {done === "shown"
                ? "Your word has joined the others below."
                : "Words written by visitors are read before they appear, so yours may take a little while to join the others."}
            </p>
          </div>
        ) : leftToday ? (
          <p role="status" className="text-center font-text text-lg text-brown">You’ve already left a word today. Thank you — it’s kept.</p>
        ) : (
          <form onSubmit={submit} noValidate>
            <fieldset>
              <legend className="eyebrow mx-auto block text-center">Choose a word</legend>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {SUGGESTED_WORDS.map((w) => (
                  <label key={w} className="cursor-pointer">
                    <input type="radio" name="word" value={w} checked={!own.trim() && picked === w} onChange={() => { setPicked(w); setOwn(""); }} className="peer sr-only" />
                    <span className="block rounded-full border border-gold px-4 py-2 font-serif text-xl italic text-brown transition-colors peer-checked:border-forest peer-checked:bg-forest peer-checked:text-ivory peer-focus-visible:ring-2 peer-focus-visible:ring-rose-deep peer-focus-visible:ring-offset-2 hover:bg-cream">
                      {w}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mx-auto mt-8 max-w-xs text-center">
              <label htmlFor={ownId} className="eyebrow">Or a word of your own</label>
              <input id={ownId} className="field !py-2 text-center !text-2xl" maxLength={24} autoComplete="off" placeholder="one word…" value={own} onChange={(e) => setOwn(e.target.value)} />
            </div>
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>Leave this empty<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
            </div>
            {error && <p role="alert" className="mt-5 text-center text-sm text-rose-deep">{error}</p>}
            <div className="mt-8 text-center">
              <button type="submit" className="btn btn-primary min-w-[14rem]" disabled={busy || !word.trim()} aria-busy={busy}>
                {busy ? "Leaving it…" : "Leave this word"}
              </button>
            </div>
          </form>
        )}
      </div>

      <section aria-labelledby="words-h" className="mt-20 text-center">
        <h2 id="words-h" className="eyebrow">Words left by other visitors</h2>
        {loading ? (
          <ArchiveLoader label="Gathering the words…" />
        ) : listError ? (
          <ErrorState message={listError} onRetry={reload} />
        ) : !words?.length ? (
          <p className="mt-8 font-serif text-xl italic text-brown-soft">No words yet. Perhaps the first will be yours.</p>
        ) : (
          <ul className="mx-auto mt-10 flex max-w-3xl flex-wrap items-baseline justify-center gap-x-7 gap-y-4">
            {words.map((w, i) => (
              <li
                key={w.word}
                className="font-serif italic leading-none"
                style={{ fontSize: `${1.2 + (w.times / max) * 1.4}rem`, color: ["#3a2c28", "#8a4a39", "#4f625c", "#6b5650"][i % 4] }}
              >
                {w.word}
                <span className="ml-1 align-super font-sans text-[0.62rem] not-italic text-brown-soft">
                  {w.times > 1 ? `×${w.times}` : ""}
                  <span className="sr-only">{w.times === 1 ? ", left once" : `, left ${w.times} times`}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="mx-auto mt-16 max-w-xl text-sm text-brown-soft">
        <summary className="cursor-pointer text-center text-[0.7rem] uppercase tracking-[0.2em]">How your word is kept</summary>
        <ul className="mt-4 list-disc space-y-1.5 pl-5 leading-relaxed">
          <li>We store only the word and the time it was left — no name, account, email or IP address.</li>
          <li>Words are shown only as part of this shared collection, counted together. Nobody can see who left which word.</li>
          <li>Suggested words appear straight away. Words you type yourself are read by a curator first, and some may not be shown.</li>
          <li>To discourage spam, each device can leave one word a day, and the museum pauses briefly if a great many words arrive at once. These limits aren’t perfect.</li>
          <li>Leaving a word is entirely optional, and words can’t be edited or removed once left.</li>
        </ul>
      </details>

      <ClosingNote className="mt-24" showLink={false} />
    </div>
  );
}
