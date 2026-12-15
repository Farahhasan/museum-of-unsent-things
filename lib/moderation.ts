import { CATEGORIES, LIMITS } from "./taxonomy";
import type { CategorySlug, CollectionSlug, SubmissionInput } from "./types";

export interface ScreeningFlag {
  kind: "email" | "phone" | "url" | "handle" | "address" | "full-name" | "wellbeing" | "length";
  label: string;
  excerpt?: string;
}

const PATTERNS: { kind: ScreeningFlag["kind"]; label: string; re: RegExp }[] = [
  { kind: "email", label: "Looks like an email address", re: /[\w.+-]+@[\w-]+\.[\w.-]+/g },
  { kind: "phone", label: "Looks like a phone number", re: /(?:\+?\d[\s().-]?){8,}\d/g },
  { kind: "url", label: "Contains a link", re: /\b(?:https?:\/\/|www\.)\S+/gi },
  { kind: "handle", label: "Looks like a social media handle", re: /(?:^|\s)@[a-z0-9_.]{3,}/gi },
  {
    kind: "address",
    label: "Looks like a street address or postcode",
    re: /\b\d{1,5}\s+[A-Z][a-z]+\s+(?:Street|St|Road|Rd|Avenue|Ave|Lane|Ln|Drive|Dr|Close|Way|Court|Ct)\b|\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/g,
  },
  { kind: "full-name", label: "May contain a full name", re: /\b[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}(?:-[A-Z][a-z]+)?\b/g },
];

const WELLBEING =
  /\b(kill myself|end my life|suicid|self[- ]harm|don'?t want to (?:be here|live)|no reason to live|hurt myself)\b/i;

/** Common capitalised phrases we don't want to flag as names. */
const NAME_ALLOW = /^(Dear|Thank|Year|Room|Miss|Mister|Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Route|New|The)\b/;

/**
 * Rule-based screening used to *assist* human moderators. It never publishes or rejects anything on its own.
 * An AI classifier can be added alongside this (see README) — its output should also only ever be advisory.
 */
export function screenText(text: string): ScreeningFlag[] {
  const flags: ScreeningFlag[] = [];
  for (const p of PATTERNS) {
    const matches = Array.from(text.matchAll(p.re)).map((m) => m[0].trim());
    const relevant = p.kind === "full-name" ? matches.filter((m) => !NAME_ALLOW.test(m)) : matches;
    if (relevant.length) flags.push({ kind: p.kind, label: p.label, excerpt: relevant.slice(0, 3).join(" · ") });
  }
  if (WELLBEING.test(text)) {
    flags.push({
      kind: "wellbeing",
      label: "Mentions self-harm or not wanting to live — follow the wellbeing guideline before deciding",
    });
  }
  return flags;
}

/** Hints shown to the writer before they submit, so they can remove identifying details themselves. */
export function privacyHints(text: string): string[] {
  return screenText(text)
    .filter((f) => f.kind !== "wellbeing" && f.kind !== "full-name")
    .map((f) => f.label);
}

export function suggestCollection(category: CategorySlug): CollectionSlug {
  return CATEGORIES.find((c) => c.slug === category)?.defaultCollection ?? "words-never-said";
}

export interface ValidationErrors {
  title?: string;
  body?: string;
  category?: string;
  consent?: string;
}

export function validateSubmission(input: Partial<SubmissionInput>, opts: { requireConsent: boolean }): ValidationErrors {
  const errors: ValidationErrors = {};
  const title = (input.title ?? "").trim();
  const body = (input.body ?? "").trim();
  if (!input.category || !CATEGORIES.some((c) => c.slug === input.category)) errors.category = "Please choose what you are leaving behind.";
  if (title.length < LIMITS.titleMin) errors.title = "Give your piece a short title — even a single word will do.";
  else if (title.length > LIMITS.titleMax) errors.title = `Titles can be up to ${LIMITS.titleMax} characters.`;
  if (body.length < LIMITS.bodyMin) errors.body = `Write at least ${LIMITS.bodyMin} characters, so there is something for the museum to hold.`;
  else if (body.length > LIMITS.bodyMax) errors.body = `Pieces can be up to ${LIMITS.bodyMax.toLocaleString()} characters.`;
  if (opts.requireConsent && !input.consent) errors.consent = "We can only consider your words for display if you give your permission.";
  return errors;
}

/** Strip control characters and normalise whitespace — the database applies the same rules. */
export function sanitise(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}
