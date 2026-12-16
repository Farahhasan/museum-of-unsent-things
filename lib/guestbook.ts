"use client";

/**
 * A Word Before You Leave — an anonymous guestbook of single words.
 *  • Supabase: words go through the `leave_word` function; the public only ever receives approved
 *    words counted together (`guestbook_collection`). No name, account, email or IP is stored.
 *  • Demo mode: words stay in this browser.
 */
import { getSupabase, isSupabaseConfigured } from "./supabase";

export const SUGGESTED_WORDS = ["Hope", "Home", "Forgiveness", "Someday", "Thank you", "Goodbye", "Beginning"];
const LOCAL_KEY = "mout:demo:words";
const LIMIT_KEY = "mout:word-left";

export interface WordCount {
  word: string;
  times: number;
}

export const normaliseWord = (w: string) =>
  w.replace(/\s+/g, " ").trim().toLowerCase().replace(/(^|[ -])([a-z])/g, (_, a, b) => a + b.toUpperCase());

export function validateWord(w: string): string | null {
  const word = w.replace(/\s+/g, " ").trim();
  if (!word) return "Choose a word, or write your own.";
  if (word.length > 24) return "Please keep it to one short word.";
  if (!/^[A-Za-z][A-Za-z'-]*( [A-Za-z][A-Za-z'-]*)?$/.test(word)) return "Just one word, please — letters only.";
  return null;
}

/** One word per visitor per day, on this device. (A gentle limit, not a guarantee.) */
export function alreadyLeftToday(): boolean {
  try {
    return localStorage.getItem(LIMIT_KEY) === new Date().toISOString().slice(0, 10);
  } catch {
    return false;
  }
}

export async function listWords(): Promise<WordCount[]> {
  if (!isSupabaseConfigured) {
    const local: { word: string; status: string }[] = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    const counts = new Map<string, number>();
    local.filter((w) => w.status === "approved").forEach((w) => counts.set(w.word, (counts.get(w.word) ?? 0) + 1));
    return [...counts].map(([word, times]) => ({ word, times })).sort((a, b) => b.times - a.times || a.word.localeCompare(b.word));
  }
  const { data, error } = await getSupabase()!.rpc("guestbook_collection");
  if (error) throw new Error("The guestbook couldn't be opened just now.");
  return (data ?? []) as WordCount[];
}

export async function leaveWord(raw: string): Promise<"shown" | "held"> {
  const problem = validateWord(raw);
  if (problem) throw new Error(problem);
  if (alreadyLeftToday()) throw new Error("You’ve already left a word today. Thank you.");
  const suggested = SUGGESTED_WORDS.find((s) => s.toLowerCase() === raw.trim().replace(/\s+/g, " ").toLowerCase());
  let result: "shown" | "held";
  if (!isSupabaseConfigured) {
    const local = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    result = suggested ? "shown" : "held";
    local.push({ word: suggested ?? normaliseWord(raw), status: suggested ? "approved" : "pending" });
    localStorage.setItem(LOCAL_KEY, JSON.stringify(local));
  } else {
    const { data, error } = await getSupabase()!.rpc("leave_word", { p_word: raw });
    if (error) {
      if (error.message.includes("invalid_word")) throw new Error("Just one word, please — letters only.");
      if (error.message.includes("busy_try_later")) throw new Error("Many words are arriving at once. Please try again in a few minutes.");
      throw new Error("Your word couldn't be left just now. Please try again later.");
    }
    result = data === "shown" ? "shown" : "held";
  }
  try {
    localStorage.setItem(LIMIT_KEY, new Date().toISOString().slice(0, 10));
  } catch {
    /* ignore */
  }
  return result;
}

/* Curators */
export async function listWaitingWords(): Promise<WordCount[]> {
  if (!isSupabaseConfigured) {
    const local: { word: string; status: string }[] = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    const counts = new Map<string, number>();
    local.filter((w) => w.status === "pending").forEach((w) => counts.set(w.word, (counts.get(w.word) ?? 0) + 1));
    return [...counts].map(([word, times]) => ({ word, times }));
  }
  const { data, error } = await getSupabase()!.from("guestbook_words").select("word").eq("status", "pending").limit(500);
  if (error) return [];
  const counts = new Map<string, number>();
  (data ?? []).forEach((r: { word: string }) => counts.set(r.word, (counts.get(r.word) ?? 0) + 1));
  return [...counts].map(([word, times]) => ({ word, times }));
}

export async function moderateWord(word: string, status: "approved" | "hidden") {
  if (!isSupabaseConfigured) {
    const local: { word: string; status: string }[] = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    localStorage.setItem(LOCAL_KEY, JSON.stringify(local.map((w) => (w.word.toLowerCase() === word.toLowerCase() ? { ...w, status } : w))));
    return;
  }
  const { error } = await getSupabase()!.rpc("moderate_word", { p_word: word, p_status: status });
  if (error) throw new Error("That word couldn't be updated.");
}
