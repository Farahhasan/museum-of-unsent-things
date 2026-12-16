import type { CategorySlug, Exhibit, ExhibitFormat } from "./types";

/**
 * Every kind of writing is shown in its own physical form. The writer chooses the kind of writing
 * in "Leave Something Behind", so the format follows from that choice; a curator can override it.
 * The words themselves are never changed to fit a format.
 */
export const FORMAT_BY_CATEGORY: Record<CategorySlug, ExhibitFormat> = {
  letter: "letter",
  future: "letter",
  thanks: "note",
  dream: "diary",
  memory: "memory",
  unsaid: "confession",
  apology: "confession",
  other: "archival",
};

export const FORMATS: { value: ExhibitFormat; label: string; plural: string; shownAs: string }[] = [
  { value: "letter", label: "Letter", plural: "Letters", shownAs: "a letter on correspondence paper" },
  { value: "note", label: "Note", plural: "Notes", shownAs: "a small handwritten note" },
  { value: "diary", label: "Diary entry", plural: "Diary entries", shownAs: "a page from a journal" },
  { value: "memory", label: "Memory", plural: "Memories", shownAs: "an archived memory, mounted like a photograph" },
  { value: "confession", label: "Unsent confession", plural: "Confessions", shownAs: "a typewritten page" },
  { value: "archival", label: "Archive card", plural: "Archive cards", shownAs: "an archive index card" },
];

const VALID = new Set(FORMATS.map((f) => f.value));

export const formatOf = (e: Pick<Exhibit, "category"> & { format?: ExhibitFormat | null }): ExhibitFormat =>
  e.format && VALID.has(e.format) ? e.format : FORMAT_BY_CATEGORY[e.category] ?? "archival";

export const formatLabel = (f: ExhibitFormat) => FORMATS.find((x) => x.value === f)?.label ?? "Archive card";

/**
 * If a letter opens with a greeting line ("Dear Mum," / "To whoever finds this,"), return it so it can be
 * set in a handwritten hand. The text is not changed — it is only split for display.
 */
export function splitSalutation(body: string): { salutation: string | null; rest: string } {
  const m = body.match(/^\s*((?:dear|dearest|to|hi|hello)\b[^\n]{0,60}[,—–-]?)\s*\n/i);
  if (!m || m[1].split(/\s+/).length > 9) return { salutation: null, rest: body };
  return { salutation: m[1].trim(), rest: body.slice(m[0].length) };
}

export const wordsIn = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
