"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CATEGORIES, LIMITS, categoryBySlug, categoryLabel, defaultPresentationFor, readingTime, wordCount } from "@/lib/taxonomy";
import { ExhibitArt } from "@/components/ExhibitCard";
import { ExhibitBody } from "@/components/ReaderProvider";
import { FORMATS, FORMAT_BY_CATEGORY } from "@/lib/formats";
import { privacyHints, validateSubmission, type ValidationErrors } from "@/lib/moderation";
import { MODE, currentUserId, savePrivateEntry, submitForReview } from "@/lib/museum";
import type { CategorySlug } from "@/lib/types";

type Step = 1 | 2 | 3 | 4;
type Outcome = { kind: "review"; receipt: string } | { kind: "private"; where: "device" | "account" };

const STEP_NAMES = ["What", "Write", "Decide"];

export default function LeaveFlow() {
  const [step, setStep] = useState<Step>(1);
  const [category, setCategory] = useState<CategorySlug | "">("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [choice, setChoice] = useState<"review" | "private" | "">("");
  const [consent, setConsent] = useState(false);
  const [anonymous, setAnonymous] = useState(true);
  const [privateWhere, setPrivateWhere] = useState<"device" | "account">("device");
  const [signedIn, setSignedIn] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const ids = { title: useId(), body: useId(), cat: useId(), consent: useId(), anon: useId() };

  useEffect(() => {
    currentUserId().then((id) => setSignedIn(Boolean(id)));
  }, []);

  // Move focus to each step's heading so screen-reader users hear where they are.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  // Nothing is saved until the writer decides — warn before they lose their words.
  useEffect(() => {
    const dirty = body.trim().length > 0 && step < 4;
    const onBefore = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", onBefore);
    return () => window.removeEventListener("beforeunload", onBefore);
  }, [body, step]);

  const hints = useMemo(() => privacyHints(`${title}\n${body}`), [title, body]);
  const cat = category ? categoryBySlug(category) : undefined;

  function goWrite() {
    if (!category) {
      setErrors({ category: "Please choose what you are leaving behind." });
      return;
    }
    setErrors({});
    setStep(2);
  }

  function goDecide() {
    const e = validateSubmission({ title, body, category: category || undefined }, { requireConsent: false });
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(e.title ? ids.title : ids.body)?.focus();
      return;
    }
    setStep(3);
  }

  async function finish() {
    setSendError("");
    if (!choice) {
      setSendError("Choose whether to submit your words for review or keep them private.");
      return;
    }
    if (choice === "review") {
      const e = validateSubmission({ title, body, category: category || undefined, consent }, { requireConsent: true });
      setErrors(e);
      if (Object.keys(e).length) return;
    }
    setSending(true);
    try {
      if (choice === "review") {
        const { receipt } = await submitForReview({ title, body, category: category as CategorySlug, consent, anonymous: signedIn ? anonymous : true });
        setOutcome({ kind: "review", receipt });
      } else {
        const where = signedIn ? privateWhere : "device";
        await savePrivateEntry({ title, body, category: category as CategorySlug }, where);
        setOutcome({ kind: "private", where });
      }
      setStep(4);
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Something went wrong. Your words are still here.");
    } finally {
      setSending(false);
    }
  }

  function reset() {
    setStep(1); setCategory(""); setTitle(""); setBody(""); setChoice(""); setConsent(false); setAnonymous(true); setOutcome(null); setErrors({});
  }

  return (
    <div className="mx-auto max-w-4xl px-5 pb-10 pt-14 md:pt-20">
      {step < 4 && (
        <nav aria-label="Progress" className="mb-14">
          <ol className="flex items-center justify-center gap-3 text-[0.65rem] uppercase tracking-[0.25em]">
            {STEP_NAMES.map((name, i) => {
              const n = (i + 1) as Step;
              const state = n === step ? "current" : n < step ? "done" : "todo";
              return (
                <li key={name} className="flex items-center gap-3">
                  <span aria-current={state === "current" ? "step" : undefined} className={state === "current" ? "text-umber" : state === "done" ? "text-rose-deep" : "text-brown-soft"}>
                    <span className="font-serif text-base italic normal-case tracking-normal">{["i", "ii", "iii"][i]}.</span> {name}
                    <span className="sr-only">{state === "done" ? " (completed)" : state === "current" ? " (current step)" : ""}</span>
                  </span>
                  {i < 2 && <span aria-hidden className="h-px w-8 bg-beige md:w-16" />}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      {/* STEP 1 — choose */}
      {step === 1 && (
        <section aria-labelledby="s1" className="ink-reveal">
          <p className="eyebrow text-center">Leave something behind</p>
          <h1 id="s1" ref={headingRef} tabIndex={-1} className="display mt-5 text-center text-5xl text-umber md:text-6xl">
            What would you like to leave behind?
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-center font-serif text-xl italic text-brown-soft">
            Take your time. Nothing is saved or sent until you decide, at the very end.
          </p>
          <fieldset className="mt-14">
            <legend className="sr-only">Choose a category</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {CATEGORIES.map((c, i) => (
                <label
                  key={c.slug}
                  className={`group relative cursor-pointer border p-6 transition-all duration-500 ${
                    category === c.slug ? "border-umber bg-cream shadow-[0_20px_40px_-30px_rgba(46,34,27,.6)]" : "border-beige/80 bg-ivory hover:border-brown/40 hover:bg-cream/50"
                  }`}
                >
                  <input type="radio" name="category" value={c.slug} checked={category === c.slug} onChange={() => setCategory(c.slug)} className="peer sr-only" />
                  <span className="pointer-events-none absolute inset-0 hidden ring-2 ring-rose-deep ring-offset-2 peer-focus-visible:block" />
                  <span className="font-serif text-sm italic text-rose-deep">{String(i + 1).padStart(2, "0")}</span>
                  <span className="display mt-2 block text-2xl text-umber">{c.name}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-brown-soft">{c.prompt}</span>
                  <span className="mt-4 block inv-label">Shown as {FORMATS.find((f) => f.value === FORMAT_BY_CATEGORY[c.slug])?.shownAs}</span>
                  <span aria-hidden className={`absolute right-5 top-5 h-3 w-3 rounded-full border border-brown/40 transition ${category === c.slug ? "bg-rose-deep border-rose-deep" : ""}`} />
                </label>
              ))}
            </div>
          </fieldset>
          {errors.category && <p role="alert" className="mt-4 text-center text-rose-deep">{errors.category}</p>}
          <div className="mt-12 flex justify-center">
            <button type="button" className="btn btn-primary min-w-[14rem]" onClick={goWrite}>Begin writing</button>
          </div>
        </section>
      )}

      {/* STEP 2 — write */}
      {step === 2 && cat && (
        <section aria-labelledby="s2" className="ink-reveal">
          <p className="eyebrow text-center">{cat.name}</p>
          <h1 id="s2" ref={headingRef} tabIndex={-1} className="display mt-5 text-center text-4xl italic text-umber md:text-5xl">{cat.prompt}</h1>

          <div className="mt-12 space-y-10">
            <div>
              <label htmlFor={ids.title} className="eyebrow">A short title</label>
              <input
                id={ids.title}
                className="field !text-3xl"
                maxLength={LIMITS.titleMax}
                placeholder="The Kitchen Light"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? `${ids.title}-err` : undefined}
              />
              {errors.title && <p id={`${ids.title}-err`} className="mt-2 text-sm text-rose-deep">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor={ids.body} className="eyebrow">Your words</label>
              <div className="writing-paper mt-3">
                <textarea
                  id={ids.body}
                  rows={14}
                  maxLength={LIMITS.bodyMax}
                  placeholder={cat.slug === "letter" || cat.slug === "future" ? "Dear…" : "Begin wherever it begins…"}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  aria-invalid={Boolean(errors.body)}
                  aria-describedby={`${ids.body}-help${errors.body ? ` ${ids.body}-err` : ""}`}
                />
              </div>
              <div id={`${ids.body}-help`} className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-brown-soft">
                <span>Please leave out names, places, and details that could identify you or anyone else.</span>
                <span className="font-mono">
                  {wordCount(body).toLocaleString()} {wordCount(body) === 1 ? "word" : "words"} · {body.length.toLocaleString()} / {LIMITS.bodyMax.toLocaleString()} characters
                </span>
              </div>
              {errors.body && <p id={`${ids.body}-err`} className="mt-2 text-sm text-rose-deep">{errors.body}</p>}
              {hints.length > 0 && (
                <div role="note" className="mt-5 border-l-2 border-rose-deep/60 bg-cream/60 px-5 py-4 text-sm text-brown">
                  <p className="font-medium">A gentle check before this goes anywhere:</p>
                  <ul className="mt-1 list-disc pl-5">
                    {hints.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                  <p className="mt-2 text-brown-soft">This check runs only in your browser. You may want to remove these details.</p>
                </div>
              )}
            </div>

            {body.trim().length > 0 && (
              <div>
                <button type="button" className="btn btn-ghost !px-5 !py-3" aria-expanded={showPreview} aria-controls="piece-preview" onClick={() => setShowPreview((v) => !v)}>
                  {showPreview ? "Hide preview" : "Preview how it would look"}
                </button>
                {showPreview && (
                  <div id="piece-preview" className="mt-6 grid gap-8 border border-beige/80 bg-ivory p-6 animate-fade-up md:grid-cols-[16rem_1fr] md:p-8">
                    <div aria-hidden>
                      <p className="eyebrow mb-3">On the gallery wall</p>
                      <ExhibitArt
                        compact
                        exhibit={{ id: "preview", number: 0, title: title || "Untitled", body, category: category as CategorySlug, collection: cat.defaultCollection, presentation: defaultPresentationFor(cat.slug), dateAdded: new Date().toISOString(), isDemo: false }}
                      />
                    </div>
                    <div>
                      <p className="eyebrow">On its reading page · {readingTime(body)}</p>
                      <p className="display mt-2 text-3xl text-umber">{title || "Untitled"}</p>
                      <ExhibitBody text={body} className="mt-4 max-h-80 overflow-y-auto pr-2 font-serif text-lg leading-relaxed text-ink/85" />
                      <p className="mt-4 text-xs text-brown-soft">This is only a preview. Nothing has been saved or sent. If published, it is shown as {FORMATS.find((f) => f.value === FORMAT_BY_CATEGORY[cat.slug])?.shownAs}, and your words are not changed to fit it.</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="max-w-sm">
              <label htmlFor={ids.cat} className="eyebrow">Category <span className="normal-case tracking-normal">(optional to change)</span></label>
              <select id={ids.cat} className="field !text-lg" value={category} onChange={(e) => setCategory(e.target.value as CategorySlug)}>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-14 flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
            <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
            <button type="button" className="btn btn-primary min-w-[14rem]" onClick={goDecide}>Continue</button>
          </div>
        </section>
      )}

      {/* STEP 3 — decide */}
      {step === 3 && (
        <section aria-labelledby="s3" className="ink-reveal">
          <p className="eyebrow text-center">The last step</p>
          <h1 id="s3" ref={headingRef} tabIndex={-1} className="display mt-5 text-center text-4xl text-umber md:text-5xl">Where should it rest?</h1>
          <p className="mx-auto mt-6 max-w-xl text-center font-serif text-2xl italic leading-relaxed text-brown">
            “Your words belong to you. You decide whether they become part of this museum.”
          </p>

          <div className="mx-auto mt-10 flex max-w-xl flex-wrap items-baseline justify-between gap-3 border-y border-beige/80 py-4 text-sm text-brown-soft">
            <span>
              <span className="display text-xl text-umber">{title.trim() || "Untitled"}</span> · {category ? categoryLabel(category) : ""} · {wordCount(body)} words
            </span>
            <button type="button" className="text-[0.7rem] uppercase tracking-[0.2em] text-rose-deep hover:underline" onClick={() => setStep(2)}>Edit</button>
          </div>

          <fieldset className="mt-12">
            <legend className="sr-only">Choose what happens to your words</legend>
            <div className="grid gap-5 md:grid-cols-2">
              {[
                {
                  v: "review" as const,
                  title: "Submit anonymously for review",
                  text: "A curator will read it first. If approved, it is displayed without any name or account attached. If not, it is never shown.",
                },
                {
                  v: "private" as const,
                  title: "Keep private",
                  text: signedIn
                    ? "Kept only for you — on this device, or in your account. Never reviewed, never displayed."
                    : "Kept only on this device, in this browser. It is never sent to the museum, never reviewed, never displayed.",
                },
              ].map((o) => (
                <label
                  key={o.v}
                  className={`relative cursor-pointer border p-7 transition-all duration-500 ${
                    choice === o.v ? "border-umber bg-cream" : "border-beige/80 hover:border-brown/40"
                  }`}
                >
                  <input type="radio" name="choice" value={o.v} checked={choice === o.v} onChange={() => setChoice(o.v)} className="peer sr-only" />
                  <span className="pointer-events-none absolute inset-0 hidden ring-2 ring-rose-deep ring-offset-2 peer-focus-visible:block" />
                  <span className="display block text-2xl text-umber">{o.title}</span>
                  <span className="mt-3 block text-sm leading-relaxed text-brown-soft">{o.text}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <caption className="eyebrow pb-3 text-left">What happens to your words</caption>
              <thead>
                <tr className="border-b border-gold/70 text-[0.68rem] uppercase tracking-[0.16em] text-brown-soft">
                  <th scope="col" className="py-2 pr-4 font-normal"><span className="sr-only">Question</span></th>
                  <th scope="col" className={`py-2 pr-4 font-normal ${choice === "review" ? "text-umber" : ""}`}>Submit for review</th>
                  <th scope="col" className={`py-2 font-normal ${choice === "private" ? "text-umber" : ""}`}>Keep private</th>
                </tr>
              </thead>
              <tbody className="align-top text-brown">
                {[
                  ["Who can read it?", "Everyone — but only if a curator approves it. It is shown without your name.", signedIn ? "Only you: on this device, or in your account when you’re signed in." : "Only you, on this device and in this browser."],
                  ["Is it reviewed first?", "Yes, always. Many pieces are not published.", "Never. It is not sent to the curators."],
                  ["Can you edit it later?", "No. Once sent it isn’t linked to you, so it can’t be changed.", "Yes, any time, in Kept Private."],
                  ["Can you delete it?", "Not yourself — because it’s anonymous, we can’t confirm it’s yours.", "Yes, permanently, in Kept Private."],
                ].map(([q, a, b]) => (
                  <tr key={q} className="border-b border-gold/40">
                    <th scope="row" className="py-3 pr-4 font-serif text-base font-normal italic text-umber">{q}</th>
                    <td className="py-3 pr-4 leading-relaxed">{a}</td>
                    <td className="py-3 leading-relaxed">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {choice === "review" && (
            <div className="mt-8 space-y-5 border border-beige/80 bg-ivory p-7 animate-fade-up">
              <label htmlFor={ids.consent} className="flex cursor-pointer items-start gap-4">
                <input
                  id={ids.consent}
                  type="checkbox"
                  className="mt-1 h-5 w-5 accent-[#2e221b]"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (e.target.checked) setErrors((er) => ({ ...er, consent: undefined }));
                  }}
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={errors.consent ? `${ids.consent}-err` : undefined}
                />
                <span className="text-sm leading-relaxed text-brown">
                  <strong className="font-medium text-umber">I give permission</strong> for these words to be reviewed and, if approved, displayed publicly in the museum as an anonymous exhibit. Curators may lightly edit them to remove identifying details, and may decline to publish them.
                </span>
              </label>
              {errors.consent && <p id={`${ids.consent}-err`} className="text-sm text-rose-deep">{errors.consent}</p>}

              {signedIn ? (
                <label htmlFor={ids.anon} className="flex cursor-pointer items-start gap-4">
                  <input id={ids.anon} type="checkbox" className="mt-1 h-5 w-5 accent-[#2e221b]" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
                  <span className="text-sm leading-relaxed text-brown">
                    <strong className="font-medium text-umber">Submit anonymously</strong> — don’t link this submission to my account. (Your account is never shown publicly either way, and any link is removed once a piece is published.)
                  </span>
                </label>
              ) : (
                <p className="text-sm leading-relaxed text-brown-soft">You are not signed in, so this submission is not linked to any account.</p>
              )}

              <div className="border-t border-beige/70 pt-5 text-xs leading-relaxed text-brown-soft">
                <p className="font-medium text-brown">Before you submit, please know:</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>A curator reads every piece before anything is published. Many pieces are not published.</li>
                  <li>Curators may lightly edit your words to remove names, places or other identifying details.</li>
                  <li>If published, your piece appears with no name, account or contact details.</li>
                  <li>Once submitted, you can’t edit or withdraw your piece. Because submissions are anonymous, we can’t confirm who wrote a piece, so please be sure before you send it.</li>
                  <li>We don’t ask for your name and don’t save your IP address with your words. Our hosting providers keep short-lived technical logs (which can include IP addresses) for security, separately from what you write.</li>
                  <li>No system can promise perfect anonymity — words themselves can sometimes identify a person. Remove anything you wouldn’t want recognised.</li>
                </ul>
              </div>
            </div>
          )}

          {choice === "private" && (
            <div className="mt-8 border border-beige/80 bg-ivory p-7 animate-fade-up text-sm leading-relaxed text-brown">
              {signedIn ? (
                <fieldset>
                  <legend className="font-medium text-umber">Keep it…</legend>
                  <div className="mt-3 space-y-2">
                    <label className="flex items-center gap-3"><input type="radio" name="where" checked={privateWhere === "device"} onChange={() => setPrivateWhere("device")} className="accent-[#2e221b]" /> only on this device</label>
                    <label className="flex items-center gap-3"><input type="radio" name="where" checked={privateWhere === "account"} onChange={() => setPrivateWhere("account")} className="accent-[#2e221b]" /> in my account (shown only to me when I’m signed in, on any device)</label>
                  </div>
                </fieldset>
              ) : (
                <p>
                  It will be kept in this browser’s storage. Anyone with access to this device and browser could read it, and clearing your browser data will erase it. You can read, edit or delete it any time in <Link href="/private" className="underline">Kept private</Link>.
                </p>
              )}
            </div>
          )}

          {sendError && <p role="alert" className="mt-6 text-center text-rose-deep">{sendError}</p>}

          <div className="mt-12 flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
            <button type="button" className="btn btn-ghost" onClick={() => setStep(2)} disabled={sending}>← Back to my words</button>
            <button type="button" className="btn btn-primary min-w-[16rem]" onClick={finish} disabled={sending || !choice} aria-busy={sending}>
              {sending ? "Sealing…" : choice === "private" ? "Keep it private" : "Submit for review"}
            </button>
          </div>
          {MODE === "demo" && (
            <p className="mt-8 text-center text-xs text-brown-soft">
              Demo mode: this museum isn’t connected to a server, so everything you write stays in this browser.
            </p>
          )}
        </section>
      )}

      {/* STEP 4 — done */}
      {step === 4 && outcome && (
        <section aria-labelledby="s4" className="mx-auto max-w-xl py-10 text-center ink-reveal">
          <div className="mx-auto wax-seal !h-16 !w-16 !text-2xl" aria-hidden>u</div>
          <h1 id="s4" ref={headingRef} tabIndex={-1} className="display mt-10 text-5xl text-umber">
            {outcome.kind === "review" ? "It has been received." : "It is kept."}
          </h1>
          {outcome.kind === "review" ? (
            <>
              <p className="mt-6 font-serif text-xl italic leading-relaxed text-brown">
                Your words are waiting at the curator’s desk. If they are placed on display, they will appear without any name attached.
              </p>
              <p className="mt-8 text-sm text-brown-soft">
                Receipt <span className="font-mono text-umber">{outcome.receipt}</span> — a reference for your own records. It doesn’t contain your name or email.
              </p>
            </>
          ) : (
            <p className="mt-6 font-serif text-xl italic leading-relaxed text-brown">
              {outcome.where === "device"
                ? "It rests on this device only. It was not sent to the museum, and no one else will read it here."
                : "It rests in your account. The museum only ever shows it to you, when you’re signed in. It will never be reviewed or displayed."}
            </p>
          )}
          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/museum" className="btn btn-primary">Return to the gallery</Link>
            <button type="button" onClick={reset} className="btn btn-ghost">Leave something else</button>
          </div>
        </section>
      )}
    </div>
  );
}
