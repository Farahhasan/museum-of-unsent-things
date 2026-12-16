import type { CategorySlug, CollectionSlug, Presentation } from "./types";

export interface Category {
  slug: CategorySlug;
  name: string;
  prompt: string;
  defaultCollection: CollectionSlug;
}

export const CATEGORIES: Category[] = [
  { slug: "letter", name: "A letter never sent", prompt: "Begin it the way you would have, if you had sent it.", defaultCollection: "letters-without-addresses" },
  { slug: "unsaid", name: "Something never said", prompt: "Say it here, the way it sounded in your head.", defaultCollection: "words-never-said" },
  { slug: "thanks", name: "A thank-you", prompt: "Who changed something for you, and never knew?", defaultCollection: "thousand-thank-yous" },
  { slug: "apology", name: "An apology", prompt: "There is no one here to argue. Only to listen.", defaultCollection: "if-i-could-go-back" },
  { slug: "dream", name: "A forgotten dream", prompt: "What did you once want, before you learned to want less?", defaultCollection: "dreams-left-behind" },
  { slug: "memory", name: "A memory", prompt: "Describe it before the edges soften any further.", defaultCollection: "if-i-could-go-back" },
  { slug: "future", name: "A message to my future self", prompt: "Write to the person who will be standing where you are going.", defaultCollection: "dear-future-me" },
  { slug: "other", name: "Something else", prompt: "Not everything fits a shelf. Leave it anyway.", defaultCollection: "words-never-said" },
];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const categoryName = (slug: string) => categoryBySlug(slug)?.name ?? "Unclassified";
/** Short label for small exhibit plaques. */
export const categoryLabel = (slug: string) =>
  ({
    letter: "Unsent letter",
    unsaid: "Never said",
    thanks: "Thank-you",
    apology: "Apology",
    dream: "Forgotten dream",
    memory: "Memory",
    future: "To my future self",
    other: "Uncatalogued",
  })[slug as CategorySlug] ?? "Uncatalogued";

export type CollectionLayout = "salon" | "scatter" | "constellation" | "catalogue" | "timeline" | "capsule" | "drawer" | "fading";

export interface Collection {
  slug: CollectionSlug;
  title: string;
  subtitle: string;
  description: string;
  curatorNote: string;
  layout: CollectionLayout;
  /** Tailwind-friendly theme tokens used by the collection room. */
  theme: { bg: string; ink: string; accent: string; muted: string; dark?: boolean };
  roomNumber: string;
  /** The room's colour identity, in words. */
  atmosphere?: string;
}

export const COLLECTIONS: Collection[] = [
  {
    slug: "words-never-said",
    atmosphere: "Warm parchment",
    title: "The Words We Never Said",
    subtitle: "Things people wanted to express but never did.",
    description:
      "Sentences that waited at the edge of a mouth and turned back. Hung close together, the way they gather inside a person.",
    curatorNote: "Read them slowly. Most of them were rehearsed for years.",
    layout: "salon",
    theme: { bg: "#efe3cc", ink: "#3a2c24", accent: "#8a4a39", muted: "#6b5848" },
    roomNumber: "Room I",
  },
  {
    slug: "letters-without-addresses",
    atmosphere: "Dusty rose",
    title: "Letters Without Addresses",
    subtitle: "Letters that have no intended recipient.",
    description:
      "Envelopes left on a writing table, sealed and unstamped. Some were written to someone, some to no one at all.",
    curatorNote: "No postal service would know where to take these. That is why they are here.",
    layout: "scatter",
    theme: { bg: "#ecd8d2", ink: "#3b2a28", accent: "#87464a", muted: "#6e5452" },
    roomNumber: "Room II",
  },
  {
    slug: "dreams-left-behind",
    atmosphere: "Muted blue",
    title: "The Dreams We Left Behind",
    subtitle: "Unfinished dreams and forgotten ambitions.",
    description:
      "A darkened room where set-aside ambitions are lit one at a time, like distant lamps. None of them are failures. They are simply paused.",
    curatorNote: "Some of these may yet be picked back up.",
    layout: "constellation",
    theme: { bg: "#27323d", ink: "#e9e4da", accent: "#c8b48a", muted: "#a9b2b8", dark: true },
    roomNumber: "Room III",
  },
  {
    slug: "thousand-thank-yous",
    atmosphere: "Sage green",
    title: "A Thousand Thank-Yous",
    subtitle: "Gratitude that was never expressed.",
    description:
      "A drawer of kindnesses that were received and never acknowledged. Filed with care, in case they are ever collected.",
    curatorNote: "The drawer is never full.",
    layout: "catalogue",
    theme: { bg: "#dfe4da", ink: "#2f3a33", accent: "#4d6358", muted: "#55625a" },
    roomNumber: "Room IV",
  },
  {
    slug: "if-i-could-go-back",
    atmosphere: "Old gold",
    title: "If I Could Go Back",
    subtitle: "Reflections on moments from the past.",
    description:
      "A corridor of moments along a single line of time. Each marks a place where someone would like to stand again, just for a minute.",
    curatorNote: "Walk it in either direction. Memory doesn't mind.",
    layout: "timeline",
    theme: { bg: "#ecdcb8", ink: "#3a2e20", accent: "#7a5a26", muted: "#66563e" },
    roomNumber: "Room V",
  },
  {
    slug: "dear-future-me",
    atmosphere: "Faded lavender",
    title: "Dear Future Me",
    subtitle: "Messages written for another chapter of life.",
    description:
      "Small capsules, each holding a message addressed forward in time — opened here early, on the understanding that the future will forgive us.",
    curatorNote: "If you are the future someone was writing to: they believed in you.",
    layout: "capsule",
    theme: { bg: "#e4dde8", ink: "#33293a", accent: "#6b5a7d", muted: "#5f5566" },
    roomNumber: "Room VI",
  },
  {
    slug: "forgotten-drawer",
    atmosphere: "Dark walnut",
    title: "The Forgotten Drawer",
    subtitle: "Small things kept for reasons no one remembers.",
    description:
      "An old desk drawer, pulled open at last: notes folded too many times, ticket stubs, half-written lists — small papers no one could throw away.",
    curatorNote: "Handle gently. Everything in here was kept on purpose, even if the purpose is lost.",
    layout: "drawer",
    theme: { bg: "#3a2a21", ink: "#efe4d2", accent: "#d6b98c", muted: "#c2b29c", dark: true },
    roomNumber: "Room VII",
  },
  {
    slug: "almost-forgot",
    atmosphere: "Antique cream",
    title: "The Things We Almost Forgot",
    subtitle: "Memories caught just before they faded.",
    description:
      "Memories someone noticed slipping away and wrote down before they were gone. Step close and the words come back into focus.",
    curatorNote: "If one of these reminds you of something of your own, write it down tonight.",
    layout: "fading",
    theme: { bg: "#f3ead8", ink: "#3b3330", accent: "#7c6150", muted: "#6d6158" },
    roomNumber: "Room VIII",
  },
];

export const collectionBySlug = (slug: string) => COLLECTIONS.find((c) => c.slug === slug);

export const PRESENTATIONS: { value: Presentation; label: string }[] = [
  { value: "glass", label: "Handwritten letter in a glass case" },
  { value: "envelope", label: "Envelope with wax seal" },
  { value: "folded", label: "Folded paper" },
  { value: "framed", label: "Framed quotation" },
  { value: "card", label: "Archive card" },
  { value: "sealed", label: "Sealed message" },
];

export const defaultPresentationFor = (category: CategorySlug): Presentation =>
  ({
    letter: "envelope",
    unsaid: "framed",
    thanks: "card",
    apology: "folded",
    dream: "sealed",
    memory: "glass",
    future: "sealed",
    other: "folded",
  } as const)[category];

/** Approximate reading time, e.g. "1 min read". */
export const readingTime = (text: string) => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
};

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export const formatExhibitNumber = (n: number) => `No. ${String(n).padStart(3, "0")}`;

export const formatDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

/** Total characters allowed in a submission. */
export const LIMITS = { titleMin: 2, titleMax: 90, bodyMin: 40, bodyMax: 6000 };
