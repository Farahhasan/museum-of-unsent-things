"use client";

/**
 * The Confessions Wing — anonymous unsent texts, with a song and a signal.
 *  • Supabase: everything goes through the functions in `0004_confessions.sql`. Confessions are
 *    anonymous and wait for a curator. The writer and guessers keep random tokens in this browser;
 *    only hashes of them are stored, so nothing links a confession to a person.
 *  • Demo mode: everything stays in this browser, with a few fictional examples on the wall.
 */
import { getSupabase, isSupabaseConfigured } from "./supabase";

export type Mood = "crush" | "hint" | "whatif";
export type Signal = "blue" | "scarf" | "mug";
export type Day = "Mon" | "Tue" | "Wed" | "Thu" | "Fri";
export type Reaction = "go" | "fr" | "root";

export const MOODS: { value: Mood; label: string; color: string }[] = [
  { value: "crush", label: "Crush", color: "#9a5442" },
  { value: "hint", label: "Hint", color: "#34483e" },
  { value: "whatif", label: "What if", color: "#5f5566" },
];
export const SIGNALS: { value: Signal; label: string; phrase: string; color: string }[] = [
  { value: "blue", label: "Wear blue", phrase: "wear blue", color: "#2563c9" },
  { value: "scarf", label: "Red scarf", phrase: "wear a red scarf", color: "#b42318" },
  { value: "mug", label: "Green mug", phrase: "put a green mug on your desk", color: "#2f7d3b" },
];
export const DAYS: Day[] = ["Mon", "Tue", "Wed", "Thu", "Fri"];
export const REACTIONS: { value: Reaction; label: string }[] = [
  { value: "go", label: "go for it" },
  { value: "fr", label: "they like you fr" },
  { value: "root", label: "rooting for you" },
];
export const LIMITS = { bodyMin: 10, bodyMax: 500, songMax: 100, guessMax: 60 };

export interface Confession {
  id: string;
  mood: Mood;
  body: string;
  song: string | null;
  signal: Signal | null;
  day: Day | null;
  createdAt: string;
  guessCount: number;
  isDemo?: boolean;
}

export interface MyConfession {
  tokenIndex: number;
  id: string;
  mood: Mood;
  body: string;
  status: "pending" | "approved" | "hidden";
  createdAt: string;
  reactions: Record<Reaction, number>;
  itsMe: number;
  guesses: { id: string; guess: string; hint: "warm" | "cold" | null; createdAt: string }[];
}

export interface MyGuess {
  confessionId: string;
  kind: "guess" | "its_me";
  guess: string | null;
  hint: "warm" | "cold" | null;
}

/* ---------------------------------------------------------------------------
 * Browser storage
 * ------------------------------------------------------------------------- */
const KEYS = {
  writerTokens: "mout:confess:writer-tokens",
  guesserTokens: "mout:confess:guesser-tokens",
  reacted: "mout:confess:reacted",
  demo: "mout:demo:confessions",
  demoGuesses: "mout:demo:confession-guesses",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the feature degrades quietly */
  }
}
const randomToken = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");

export const writerTokens = () => read<string[]>(KEYS.writerTokens, []);
const guesserTokens = () => read<string[]>(KEYS.guesserTokens, []);
export const reactedTo = () => read<Record<string, Reaction[]>>(KEYS.reacted, {});

/* ---------------------------------------------------------------------------
 * Demo mode data
 * ------------------------------------------------------------------------- */
interface DemoConfession extends Confession {
  status: "pending" | "approved" | "hidden";
  token: string;
  reactions: Record<Reaction, number>;
}
interface DemoGuess {
  id: string;
  confessionId: string;
  kind: "guess" | "its_me";
  guess: string | null;
  hint: "warm" | "cold" | null;
  token: string;
  createdAt: string;
}

const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const DEMO_SEED: DemoConfession[] = [
  { id: "demo-1", mood: "crush", body: "you always hold the door for me even when you are clearly late. i have started coming in at 9:10 on purpose.", song: "Sweater Weather · The Neighbourhood", signal: "blue", day: "Fri", createdAt: daysAgo(2), guessCount: 23 },
  { id: "demo-2", mood: "hint", body: "to whoever left a “you got this” sticky note on my monitor before my client demo: i still have it.", song: null, signal: null, day: null, createdAt: daysAgo(0.2), guessCount: 9 },
  { id: "demo-3", mood: "whatif", body: "we have been on the same 4pm call for eight months. camera on next week?", song: "Until I Found You · Stephen Sanchez", signal: "mug", day: "Mon", createdAt: daysAgo(1), guessCount: 31 },
  { id: "demo-4", mood: "crush", body: "coffee machine, every morning at 9. you take oat milk. i just want to say hi properly.", song: "Golden Hour · JVKE", signal: "scarf", day: "Wed", createdAt: daysAgo(3), guessCount: 47 },
].map((c) => ({ ...c, mood: c.mood as Mood, signal: c.signal as Signal | null, day: c.day as Day | null, isDemo: true, status: "approved" as const, token: "", reactions: { go: 0, fr: 0, root: 0 } }));

function demoAll(): DemoConfession[] {
  const saved = read<DemoConfession[]>(KEYS.demo, []);
  const savedIds = new Set(saved.map((c) => c.id));
  return [...saved, ...DEMO_SEED.filter((c) => !savedIds.has(c.id))];
}
function demoSave(list: DemoConfession[]) {
  write(KEYS.demo, list);
}
const demoGuesses = () => read<DemoGuess[]>(KEYS.demoGuesses, []);

/* ---------------------------------------------------------------------------
 * Validation
 * ------------------------------------------------------------------------- */
export interface ConfessionInput {
  mood: Mood;
  body: string;
  song: string;
  signal: Signal | null;
  day: Day | null;
}

export function cleanText(text: string): string {
  return text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim();
}

export function validateConfession(input: ConfessionInput): string | null {
  const body = cleanText(input.body);
  if (body.length < LIMITS.bodyMin) return "Write a little more — at least a sentence.";
  if (body.length > LIMITS.bodyMax) return `Keep it under ${LIMITS.bodyMax} characters, like a text you never sent.`;
  if (cleanText(input.song).length > LIMITS.songMax) return "Keep the song to its name and artist.";
  return null;
}

/** Things that could identify a coworker. Checked in the browser before anything is sent. */
export function identifyingHints(text: string): string[] {
  const hints: string[] = [];
  if (/[\w.+-]+@[\w-]+\.[\w.-]+/.test(text)) hints.push("It looks like there’s an email address.");
  if (/(?:\+?\d[\s().-]?){8,}\d/.test(text)) hints.push("It looks like there’s a phone number.");
  if (/\b(?:https?:\/\/|www\.)\S+/i.test(text)) hints.push("Links aren’t shown on the wall.");
  if (/(?:^|\s)@[a-z0-9_.]{3,}/i.test(text)) hints.push("It looks like there’s a handle or username.");
  if (/\b(desk|seat|cubicle|bay|floor|level)\s*(no\.?|number|#)?\s*\d+/i.test(text)) hints.push("A desk, seat or floor number could point to someone.");
  if (/\b[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}\b/.test(text.replace(/^[A-Z]/, "a"))) hints.push("This may contain a full name. Hints, not names.");
  return hints;
}

/* ---------------------------------------------------------------------------
 * The wall
 * ------------------------------------------------------------------------- */
interface WallRow {
  id: string;
  mood: Mood;
  body: string;
  song: string | null;
  signal: Signal | null;
  signal_day: Day | null;
  created_at: string;
  guess_count: number;
}

export async function listWall(): Promise<Confession[]> {
  if (!isSupabaseConfigured) {
    const guesses = demoGuesses();
    return demoAll()
      .filter((c) => c.status === "approved")
      .map((c) => ({ ...c, guessCount: c.guessCount + guesses.filter((g) => g.confessionId === c.id && g.kind === "guess").length }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const { data, error } = await getSupabase()!.rpc("confession_wall");
  if (error) throw new Error("The confessions couldn’t be opened just now.");
  return ((data ?? []) as WallRow[]).map((r) => ({
    id: r.id, mood: r.mood, body: r.body, song: r.song, signal: r.signal, day: r.signal_day, createdAt: r.created_at, guessCount: r.guess_count,
  }));
}

export async function submitConfession(input: ConfessionInput): Promise<void> {
  const problem = validateConfession(input);
  if (problem) throw new Error(problem);
  const body = cleanText(input.body);
  const song = cleanText(input.song) || null;
  const signal = input.signal;
  const day = signal ? input.day ?? "Fri" : null;
  let token: string;
  if (!isSupabaseConfigured) {
    token = randomToken();
    const list = demoAll();
    list.unshift({ id: `local-${Date.now()}`, mood: input.mood, body, song, signal, day, createdAt: new Date().toISOString(), guessCount: 0, status: "pending", token, reactions: { go: 0, fr: 0, root: 0 } });
    demoSave(list);
  } else {
    const { data, error } = await getSupabase()!.rpc("submit_confession", { p_mood: input.mood, p_body: body, p_song: song, p_signal: signal, p_day: day });
    if (error) {
      if (error.message.includes("busy_try_later")) throw new Error("Lots of confessions are arriving at once. Please try again in a few minutes.");
      if (error.message.includes("invalid_body")) throw new Error(`Keep it between ${LIMITS.bodyMin} and ${LIMITS.bodyMax} characters.`);
      throw new Error("Your confession couldn’t be left just now. Please try again later.");
    }
    token = data as string;
  }
  write(KEYS.writerTokens, [...writerTokens(), token].slice(-50));
}

export async function react(id: string, kind: Reaction): Promise<void> {
  const reacted = reactedTo();
  if (reacted[id]?.includes(kind)) return;
  if (!isSupabaseConfigured) {
    demoSave(demoAll().map((c) => (c.id === id ? { ...c, reactions: { ...c.reactions, [kind]: c.reactions[kind] + 1 } } : c)));
  } else {
    const { error } = await getSupabase()!.rpc("react_confession", { p_id: id, p_kind: kind });
    if (error) throw new Error("That reaction couldn’t be sent.");
  }
  write(KEYS.reacted, { ...reacted, [id]: [...(reacted[id] ?? []), kind] });
}

export async function sendGuess(id: string, kind: "guess" | "its_me", guess: string | null): Promise<void> {
  const text = guess ? cleanText(guess) : null;
  if (kind === "guess" && (!text || text.length > LIMITS.guessMax)) throw new Error("Type a short guess first.");
  let token: string;
  if (!isSupabaseConfigured) {
    token = randomToken();
    write(KEYS.demoGuesses, [...demoGuesses(), { id: `g-${Date.now()}`, confessionId: id, kind, guess: text, hint: null, token, createdAt: new Date().toISOString() }]);
  } else {
    const { data, error } = await getSupabase()!.rpc("guess_confession", { p_id: id, p_kind: kind, p_guess: text });
    if (error) {
      if (error.message.includes("busy_try_later")) throw new Error("Lots of guesses at once — try again in a minute.");
      throw new Error("Your guess couldn’t be sent just now.");
    }
    token = data as string;
  }
  write(KEYS.guesserTokens, [...guesserTokens(), token].slice(-200));
}

/** Answers to this browser's own guesses (and its "it's me" notes). */
export async function myGuesses(): Promise<MyGuess[]> {
  const tokens = guesserTokens();
  if (!tokens.length) return [];
  if (!isSupabaseConfigured) {
    const set = new Set(tokens);
    return demoGuesses().filter((g) => set.has(g.token)).map((g) => ({ confessionId: g.confessionId, kind: g.kind, guess: g.guess, hint: g.hint }));
  }
  const { data, error } = await getSupabase()!.rpc("my_guesses", { p_tokens: tokens });
  if (error) return [];
  return ((data ?? []) as { confession_id: string; kind: MyGuess["kind"]; guess: string | null; hint: MyGuess["hint"] }[]).map((g) => ({
    confessionId: g.confession_id, kind: g.kind, guess: g.guess, hint: g.hint,
  }));
}

/* ---------------------------------------------------------------------------
 * The writer's corner
 * ------------------------------------------------------------------------- */
export async function myConfessions(): Promise<MyConfession[]> {
  const tokens = writerTokens();
  if (!tokens.length) return [];
  if (!isSupabaseConfigured) {
    const all = demoAll();
    const guesses = demoGuesses();
    return tokens
      .map((t, i) => ({ t, i, c: all.find((c) => c.token === t) }))
      .filter((x): x is { t: string; i: number; c: DemoConfession } => Boolean(x.c))
      .map(({ i, c }) => ({
        tokenIndex: i + 1, id: c.id, mood: c.mood, body: c.body, status: c.status, createdAt: c.createdAt, reactions: c.reactions,
        itsMe: guesses.filter((g) => g.confessionId === c.id && g.kind === "its_me").length,
        guesses: guesses.filter((g) => g.confessionId === c.id && g.kind === "guess").map((g) => ({ id: g.id, guess: g.guess ?? "", hint: g.hint, createdAt: g.createdAt })),
      }))
      .reverse();
  }
  const { data, error } = await getSupabase()!.rpc("my_confessions", { p_tokens: tokens });
  if (error) throw new Error("Your confessions couldn’t be opened just now.");
  type Row = { token_index: number; id: string; mood: Mood; body: string; status: MyConfession["status"]; created_at: string; reactions: Record<Reaction, number>; its_me: number; guesses: { id: string; guess: string; hint: MyConfession["guesses"][number]["hint"]; created_at: string }[] };
  return ((data ?? []) as Row[]).map((r) => ({
    tokenIndex: r.token_index, id: r.id, mood: r.mood, body: r.body, status: r.status, createdAt: r.created_at, reactions: r.reactions, itsMe: r.its_me,
    guesses: r.guesses.map((g) => ({ id: g.id, guess: g.guess, hint: g.hint, createdAt: g.created_at })),
  }));
}

export async function answerGuess(mine: MyConfession, guessId: string, hint: "warm" | "cold"): Promise<void> {
  const token = writerTokens()[mine.tokenIndex - 1];
  if (!token) throw new Error("This confession wasn’t written in this browser.");
  if (!isSupabaseConfigured) {
    write(KEYS.demoGuesses, demoGuesses().map((g) => (g.id === guessId ? { ...g, hint } : g)));
    return;
  }
  const { error } = await getSupabase()!.rpc("answer_guess", { p_token: token, p_guess_id: guessId, p_hint: hint });
  if (error) throw new Error("Your answer couldn’t be sent.");
}

/* ---------------------------------------------------------------------------
 * Curators
 * ------------------------------------------------------------------------- */
export interface ReviewConfession {
  id: string;
  mood: Mood;
  body: string;
  song: string | null;
  signal: Signal | null;
  day: Day | null;
  status: "pending" | "approved" | "hidden";
  createdAt: string;
}

export async function listConfessionsForReview(status: ReviewConfession["status"]): Promise<ReviewConfession[]> {
  if (!isSupabaseConfigured) {
    return demoAll().filter((c) => c.status === status && !c.isDemo).map((c) => ({ id: c.id, mood: c.mood, body: c.body, song: c.song, signal: c.signal, day: c.day, status: c.status, createdAt: c.createdAt }));
  }
  const { data, error } = await getSupabase()!
    .from("confessions")
    .select("id, mood, body, song, signal, signal_day, status, created_at")
    .eq("status", status)
    .order("created_at", { ascending: status === "pending" })
    .limit(200);
  if (error) throw new Error("The confessions couldn’t be opened.");
  return (data ?? []).map((r: { id: string; mood: Mood; body: string; song: string | null; signal: Signal | null; signal_day: Day | null; status: ReviewConfession["status"]; created_at: string }) => ({
    id: r.id, mood: r.mood, body: r.body, song: r.song, signal: r.signal, day: r.signal_day, status: r.status, createdAt: r.created_at,
  }));
}

export async function moderateConfession(id: string, status: ReviewConfession["status"]): Promise<void> {
  if (!isSupabaseConfigured) {
    demoSave(demoAll().map((c) => (c.id === id ? { ...c, status } : c)));
    return;
  }
  const { error } = await getSupabase()!.rpc("moderate_confession", { p_id: id, p_status: status });
  if (error) throw new Error("That confession couldn’t be updated.");
}

/* ---------------------------------------------------------------------------
 * Secret match (accounts only)
 * ------------------------------------------------------------------------- */
export interface CrushPick {
  id: string;
  email: string;
}

export async function signedInEmail(): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.user.email ?? null;
}

export async function listPicks(): Promise<{ picks: CrushPick[]; matches: string[] }> {
  const sb = getSupabase();
  if (!sb) return { picks: [], matches: [] };
  const [picks, matches] = await Promise.all([
    sb.from("crush_picks").select("id, their_email").order("created_at"),
    sb.rpc("my_matches"),
  ]);
  if (picks.error) throw new Error("Your secret list couldn’t be opened.");
  return {
    picks: (picks.data ?? []).map((p: { id: string; their_email: string }) => ({ id: p.id, email: p.their_email })),
    matches: ((matches.data ?? []) as { their_email: string }[]).map((m) => m.their_email),
  };
}

export async function addPick(email: string): Promise<void> {
  const sb = getSupabase();
  if (!sb) throw new Error("Secret match needs accounts to be switched on.");
  const { error } = await sb.rpc("add_crush", { p_email: email.trim() });
  if (error) {
    if (error.message.includes("invalid_email")) throw new Error("That doesn’t look like an email address.");
    if (error.message.includes("own_email")) throw new Error("That’s your own email.");
    if (error.message.includes("list_full")) throw new Error("You can keep up to three people on your list.");
    if (error.message.includes("sign_in_required")) throw new Error("Please sign in first.");
    throw new Error("That couldn’t be added just now.");
  }
}

export async function removePick(id: string): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  const { error } = await sb.from("crush_picks").delete().eq("id", id);
  if (error) throw new Error("That couldn’t be removed just now.");
}
