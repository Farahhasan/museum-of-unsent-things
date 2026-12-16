"use client";

import { randomExhibit } from "./museum";
import type { Exhibit } from "./types";

/**
 * "An Exhibit You Weren't Looking For": picks a published exhibit at random, remembering which ones
 * this visitor has already been shown in this browser tab so the same story doesn't keep coming back.
 * Nothing is sent anywhere; the history lives in sessionStorage and disappears when the tab closes.
 */
const KEY = "mout:discovered";

function history(): number[] {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export async function findUnexpected(current?: number): Promise<Exhibit | null> {
  const seen = history();
  const e = await randomExhibit({ exclude: seen, excludeNumber: current ?? seen[seen.length - 1] });
  if (!e) return null;
  // Keep the history once every exhibit has been shown, then begin a new round.
  const next = seen.includes(e.number) ? [e.number] : [...seen, e.number];
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private browsing — fine, just less memory */
  }
  return e;
}
