"use client";

/**
 * The museum's data layer.
 *
 * Two back ends share one interface:
 *  • Supabase — when NEXT_PUBLIC_SUPABASE_URL / ANON_KEY are set. Public reads only touch the
 *    `public_exhibits` view; submissions go through the `submit_for_review` RPC.
 *  • Demo mode — everything lives in this browser's localStorage. Nothing leaves the device.
 *
 * Private entries are never sent through any public path: on Supabase they are written to an
 * owner-only table (requires sign-in); otherwise they stay on the visitor's device.
 */
import { DEMO_EXHIBITS } from "./demo-exhibits";
import { getSupabase, isSupabaseConfigured } from "./supabase";
import { defaultPresentationFor } from "./taxonomy";
import { sanitise, screenText, suggestCollection } from "./moderation";
import type {
  CategorySlug,
  CollectionSlug,
  Exhibit,
  ExhibitFilters,
  ExhibitFormat,
  ModerationStatus,
  Presentation,
  PrivateEntry,
  Submission,
  SubmissionInput,
} from "./types";

export const MODE: "supabase" | "demo" = isSupabaseConfigured ? "supabase" : "demo";

/* ----------------------------------------------------------------------------
 * Local storage helpers (demo mode + device-only data)
 * ------------------------------------------------------------------------- */
const KEYS = {
  queue: "mout:demo:submissions",
  published: "mout:demo:published",
  privateEntries: "mout:private-entries",
  readingList: "mout:reading-list",
};

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeLocal<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("mout:storage", { detail: key }));
}
const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ----------------------------------------------------------------------------
 * Mapping
 * ------------------------------------------------------------------------- */
interface ExhibitRow {
  id: string;
  number: number;
  title: string;
  category_slug: CategorySlug;
  collection_slug: CollectionSlug;
  body: string;
  presentation: Presentation;
  is_demo: boolean;
  date_added: string;
  format?: ExhibitFormat | null;
}
const fromRow = (r: ExhibitRow): Exhibit => ({
  id: r.id,
  number: r.number,
  title: r.title,
  category: r.category_slug,
  collection: r.collection_slug,
  body: r.body,
  presentation: r.presentation,
  isDemo: r.is_demo,
  dateAdded: r.date_added,
  format: r.format ?? null,
});

function applyFilters(list: Exhibit[], f: ExhibitFilters = {}): Exhibit[] {
  const q = (f.query ?? "").trim().toLowerCase();
  const numFromQuery = q.match(/^(?:no\.?\s*|#)?0*(\d{1,5})$/)?.[1];
  return list
    .filter((e) => (f.category ? e.category === f.category : true))
    .filter((e) => (f.collection ? e.collection === f.collection : true))
    .filter((e) => (f.number ? e.number === f.number : true))
    .filter((e) => {
      if (!q) return true;
      if (numFromQuery && e.number === Number(numFromQuery)) return true;
      return `${e.title} ${e.body}`.toLowerCase().includes(q);
    })
    .sort((a, b) => a.number - b.number);
}

/* ----------------------------------------------------------------------------
 * Public exhibits
 * ------------------------------------------------------------------------- */
let cache: Exhibit[] | null = null;

async function allExhibits(): Promise<Exhibit[]> {
  if (MODE === "demo") {
    await pause(350); // give the archive a moment to "open" — keeps loading states honest in demo mode
    const published = readLocal<Exhibit[]>(KEYS.published, []);
    return [...DEMO_EXHIBITS, ...published];
  }
  if (cache) return cache;
  const sb = getSupabase()!;
  const { data, error } = await sb.from("public_exhibits").select("*").order("number").limit(1000);
  if (error) throw new Error("The archive could not be reached. Please try again in a moment.");
  cache = (data as ExhibitRow[]).map(fromRow);
  return cache;
}

export async function listExhibits(filters: ExhibitFilters = {}): Promise<Exhibit[]> {
  return applyFilters(await allExhibits(), filters);
}

export async function getExhibit(number: number): Promise<Exhibit | null> {
  return (await allExhibits()).find((e) => e.number === number) ?? null;
}

/** The exhibits immediately before and after this one, in catalogue order (wrapping around). */
export async function getNeighbours(number: number): Promise<{ prev: Exhibit | null; next: Exhibit | null; position: number; total: number }> {
  const all = [...(await allExhibits())].sort((a, b) => a.number - b.number);
  const i = all.findIndex((e) => e.number === number);
  if (i < 0 || all.length < 2) return { prev: null, next: null, position: i + 1, total: all.length };
  return { prev: all[(i - 1 + all.length) % all.length], next: all[(i + 1) % all.length], position: i + 1, total: all.length };
}

export async function randomExhibit(
  opts: { excludeNumber?: number; exclude?: number[]; category?: CategorySlug; preferLetters?: boolean } = {},
): Promise<Exhibit | null> {
  let pool = await allExhibits();
  if (opts.category) pool = pool.filter((e) => e.category === opts.category);
  if (opts.preferLetters) {
    const letters = pool.filter((e) => ["letter", "future", "apology", "thanks", "unsaid"].includes(e.category));
    if (letters.length > 1) pool = letters;
  }
  const skip = new Set([...(opts.exclude ?? []), ...(opts.excludeNumber != null ? [opts.excludeNumber] : [])]);
  const fresh = pool.filter((e) => !skip.has(e.number));
  // If every exhibit has been seen, start again — but still avoid the one just shown.
  const from = fresh.length ? fresh : pool.filter((e) => e.number !== opts.excludeNumber);
  const list = from.length ? from : pool;
  return list.length ? list[Math.floor(Math.random() * list.length)] : null;
}

/* ----------------------------------------------------------------------------
 * Submissions
 * ------------------------------------------------------------------------- */
export async function submitForReview(input: SubmissionInput): Promise<{ receipt: string }> {
  const title = sanitise(input.title);
  const body = sanitise(input.body);
  if (!input.consent) throw new Error("Consent is required for public display.");
  const flags = screenText(`${title}\n${body}`);

  if (MODE === "demo") {
    await pause(900);
    const sub: Submission = {
      id: uid(),
      title,
      body,
      category: input.category,
      status: "pending",
      submittedAt: new Date().toISOString(),
      suggestedCollection: suggestCollection(input.category),
    };
    writeLocal(KEYS.queue, [...readLocal<Submission[]>(KEYS.queue, []), sub]);
    return { receipt: sub.id.slice(0, 8).toUpperCase() };
  }

  const sb = getSupabase()!;
  const { data, error } = await sb.rpc("submit_for_review", {
    p_title: title,
    p_category: input.category,
    p_body: body,
    p_consent: true,
    p_anonymous: input.anonymous,
    p_flags: flags,
  });
  if (error) {
    if (error.message.includes("busy_try_later")) throw new Error("The museum is receiving a lot of letters right now. Please try again in a minute.");
    throw new Error("Your words could not be delivered just now. Nothing was lost — please try again.");
  }
  return { receipt: String(data).slice(0, 8).toUpperCase() };
}

/* ----------------------------------------------------------------------------
 * Private entries — never public
 * ------------------------------------------------------------------------- */
export async function currentUserId(): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.user.id ?? null;
}

export async function savePrivateEntry(input: { title: string; body: string; category: CategorySlug }, where: "device" | "account") {
  const entry = { title: sanitise(input.title) || "Untitled", body: sanitise(input.body), category: input.category };
  if (where === "account") {
    const sb = getSupabase();
    if (!sb || !(await currentUserId())) throw new Error("Sign in to keep private entries in your account.");
    const { error } = await sb.from("private_entries").insert({ title: entry.title, body: entry.body, category_slug: entry.category });
    if (error) throw new Error("Your entry could not be saved. Nothing was published.");
    return;
  }
  await pause(500);
  const list = readLocal<PrivateEntry[]>(KEYS.privateEntries, []);
  list.unshift({ ...entry, id: uid(), createdAt: new Date().toISOString(), storage: "device" });
  writeLocal(KEYS.privateEntries, list);
}

export async function listPrivateEntries(): Promise<PrivateEntry[]> {
  const local = readLocal<PrivateEntry[]>(KEYS.privateEntries, []);
  const sb = getSupabase();
  if (!sb || !(await currentUserId())) return local;
  const { data, error } = await sb.from("private_entries").select("id,title,body,category_slug,created_at").order("created_at", { ascending: false });
  if (error) return local;
  const remote: PrivateEntry[] = (data ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    body: r.body,
    category: r.category_slug,
    createdAt: r.created_at,
    storage: "account",
  }));
  return [...remote, ...local];
}

export async function updatePrivateEntry(entry: PrivateEntry, changes: { title: string; body: string }) {
  const title = sanitise(changes.title) || "Untitled";
  const body = sanitise(changes.body);
  if (!body) throw new Error("An entry can't be empty. To remove it, delete it instead.");
  if (entry.storage === "account") {
    const sb = getSupabase();
    if (!sb || !(await currentUserId())) throw new Error("Sign in to edit entries kept in your account.");
    const { data, error } = await sb.from("private_entries").update({ title, body }).eq("id", entry.id).select("id");
    if (error || !data?.length) throw new Error("This entry couldn't be updated. Nothing was changed.");
    return;
  }
  const list = readLocal<PrivateEntry[]>(KEYS.privateEntries, []);
  if (!list.some((e) => e.id === entry.id)) throw new Error("This entry is no longer on this device.");
  writeLocal(KEYS.privateEntries, list.map((e) => (e.id === entry.id ? { ...e, title, body } : e)));
}

export async function deletePrivateEntry(entry: PrivateEntry) {
  if (entry.storage === "account") {
    const sb = getSupabase();
    if (!sb || !(await currentUserId())) throw new Error("Sign in to delete entries kept in your account.");
    const { data, error } = await sb.from("private_entries").delete().eq("id", entry.id).select("id");
    // An empty result means nothing was removed (for example, signed in as someone else).
    if (error || !data?.length) throw new Error("That entry could not be removed.");
    return;
  }
  writeLocal(KEYS.privateEntries, readLocal<PrivateEntry[]>(KEYS.privateEntries, []).filter((e) => e.id !== entry.id));
}

/* ----------------------------------------------------------------------------
 * Reading list (exhibit numbers). Stored on the device; mirrored to the account when signed in.
 * ------------------------------------------------------------------------- */
export function getReadingList(): number[] {
  return readLocal<number[]>(KEYS.readingList, []);
}

export async function toggleReadingList(exhibit: Exhibit): Promise<boolean> {
  const list = getReadingList();
  const saved = list.includes(exhibit.number);
  const next = saved ? list.filter((n) => n !== exhibit.number) : [...list, exhibit.number];
  writeLocal(KEYS.readingList, next);

  const sb = getSupabase();
  if (sb && MODE === "supabase" && (await currentUserId())) {
    if (saved) await sb.from("reading_list_items").delete().eq("exhibit_id", exhibit.id);
    else await sb.from("reading_list_items").upsert({ exhibit_id: exhibit.id });
  }
  return !saved;
}

/**
 * When signed in, bring the account's saved exhibits onto this device, and save this device's
 * list to the account, so the reading list follows the visitor between devices.
 */
export async function syncReadingList(): Promise<void> {
  const sb = getSupabase();
  if (!sb || MODE !== "supabase" || !(await currentUserId())) return;
  const { data, error } = await sb.from("reading_list_items").select("exhibit_id");
  if (error) return;
  const exhibits = await allExhibits();
  const byId = new Map(exhibits.map((e) => [e.id, e.number]));
  const remote = (data ?? []).map((r) => byId.get(r.exhibit_id)).filter((n): n is number => typeof n === "number");
  const local = getReadingList();
  const merged = Array.from(new Set([...local, ...remote]));
  if (merged.length !== local.length) writeLocal(KEYS.readingList, merged);
  const missing = exhibits.filter((e) => local.includes(e.number) && !remote.includes(e.number));
  if (missing.length) await sb.from("reading_list_items").upsert(missing.map((e) => ({ exhibit_id: e.id })));
}

/* ----------------------------------------------------------------------------
 * Moderation (admin)
 * ------------------------------------------------------------------------- */
export async function isModerator(): Promise<boolean> {
  if (MODE === "demo") return true; // demo moderation only touches this browser's own queue
  const sb = getSupabase()!;
  if (!(await currentUserId())) return false;
  const { data, error } = await sb.rpc("is_admin");
  return !error && data === true;
}

export async function listSubmissions(status: ModerationStatus | "all" = "pending"): Promise<Submission[]> {
  if (MODE === "demo") {
    await pause(250);
    const q = readLocal<Submission[]>(KEYS.queue, []);
    return (status === "all" ? q : q.filter((s) => s.status === status)).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  }
  const sb = getSupabase()!;
  let query = sb.from("submissions").select("id,title,category_slug,body,status,submitted_at,moderation_note,suggested_collection").order("submitted_at");
  if (status !== "all") query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error("You don't have access to the moderation queue.");
  return (data ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category_slug,
    body: r.body,
    status: r.status,
    submittedAt: r.submitted_at,
    moderationNote: r.moderation_note,
    suggestedCollection: r.suggested_collection,
  }));
}

export async function approveSubmission(
  sub: Submission,
  edits: { title: string; body: string; collection: CollectionSlug; presentation: Presentation; note?: string },
): Promise<number> {
  if (MODE === "demo") {
    const queue = readLocal<Submission[]>(KEYS.queue, []);
    const published = readLocal<Exhibit[]>(KEYS.published, []);
    const nextNumber = Math.max(100, ...DEMO_EXHIBITS.map((e) => e.number), ...published.map((e) => e.number)) + 1;
    published.push({
      id: uid(),
      number: nextNumber,
      title: sanitise(edits.title),
      body: sanitise(edits.body),
      category: sub.category,
      collection: edits.collection,
      presentation: edits.presentation,
      dateAdded: new Date().toISOString().slice(0, 10),
      isDemo: false,
    });
    writeLocal(KEYS.published, published);
    writeLocal(
      KEYS.queue,
      queue.map((s) => (s.id === sub.id ? { ...s, status: "approved" as const, moderationNote: edits.note ?? null } : s)),
    );
    return nextNumber;
  }
  const sb = getSupabase()!;
  const { data, error } = await sb.rpc("approve_submission", {
    p_submission: sub.id,
    p_title: sanitise(edits.title),
    p_body: sanitise(edits.body),
    p_collection: edits.collection,
    p_presentation: edits.presentation,
    p_note: edits.note ?? null,
  });
  if (error) throw new Error("Approval failed: " + error.message);
  cache = null;
  return data as number;
}

export async function setSubmissionStatus(sub: Submission, status: "rejected" | "needs_changes" | "pending", note?: string) {
  if (MODE === "demo") {
    const queue = readLocal<Submission[]>(KEYS.queue, []);
    writeLocal(KEYS.queue, queue.map((s) => (s.id === sub.id ? { ...s, status, moderationNote: note ?? null } : s)));
    return;
  }
  const sb = getSupabase()!;
  const { error } = await sb.rpc("reject_submission", { p_submission: sub.id, p_status: status, p_note: note ?? null });
  if (error) throw new Error("Could not update the submission: " + error.message);
}

export { defaultPresentationFor };
