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
}

export const COLLECTIONS: Collection[] = [
  {
    slug: "words-never-said",
    title: "The Words We Never Said",
    subtitle: "Things people wanted to express but never did.",
    description:
      "A salon wall of sentences that waited at the edge of a mouth and turned back. Hung close together, the way they gather inside a person.",
    curatorNote: "Read them slowly. Most of them were rehearsed for years.",
    layout: "salon",
    theme: { bg: "#efe2dc", ink: "#3b2a26", accent: "#8b5557", muted: "#785f59" },
    roomNumber: "Room I",
  },
  {
    slug: "letters-without-addresses",
    title: "Letters Without Addresses",
    subtitle: "Letters that have no intended recipient.",
    description:
      "Envelopes scattered across a writing table, sealed and unstamped. Some were written to someone; some to no one; some to everyone who might once have been someone.",
    curatorNote: "No postal service in the world would know where to take these. That is why they are here.",
    layout: "scatter",
    theme: { bg: "#f3ebdc", ink: "#3a2f24", accent: "#8d4f3a", muted: "#766655" },
    roomNumber: "Room II",
  },
  {
    slug: "dreams-left-behind",
    title: "The Dreams We Left Behind",
    subtitle: "Unfinished dreams and forgotten ambitions.",
    description:
      "A darkened room where abandoned ambitions are lit one at a time, like distant lamps. None of them are failures. They are simply paused.",
    curatorNote: "Several visitors have reported picking one of their own back up after leaving this room.",
    layout: "constellation",
    theme: { bg: "#23201d", ink: "#efe6d6", accent: "#c9a46a", muted: "#a89a85", dark: true },
    roomNumber: "Room III",
  },
  {
    slug: "thousand-thank-yous",
    title: "A Thousand Thank-Yous",
    subtitle: "Gratitude that was never expressed.",
    description:
      "An archive drawer of index cards, each one recording a kindness that was received and never acknowledged. Filed with care, in case they are ever collected.",
    curatorNote: "The drawer is never full. We add new cards every week.",
    layout: "catalogue",
    theme: { bg: "#f1eadb", ink: "#3d3224", accent: "#7f643c", muted: "#746651" },
    roomNumber: "Room IV",
  },
  {
    slug: "if-i-could-go-back",
    title: "If I Could Go Back",
    subtitle: "Reflections on moments from the past.",
    description:
      "A long corridor of moments, arranged along a single line of time. Each marks a place where someone would like to stand again, just for a minute.",
    curatorNote: "Walk it in either direction. Memory doesn't mind.",
    layout: "timeline",
    theme: { bg: "#ece3d3", ink: "#3a2e22", accent: "#7c5f43", muted: "#706251" },
    roomNumber: "Room V",
  },
  {
    slug: "dear-future-me",
    title: "Dear Future Me",
    subtitle: "Messages written for another chapter of life.",
    description:
      "A wall of small brass-fitted capsules, each holding a message addressed forward in time. They are opened here early, on the understanding that the future will forgive us.",
    curatorNote: "If you are the future someone was writing to: they believed in you.",
    layout: "capsule",
    theme: { bg: "#2b2723", ink: "#f0e7d8", accent: "#b9925e", muted: "#a5977f", dark: true },
    roomNumber: "Room VI",
  },
  {
    slug: "forgotten-drawer",
    title: "The Forgotten Drawer",
    subtitle: "Small things kept for reasons no one remembers.",
    description:
      "An old desk drawer, pulled open at last. Inside: notes folded too many times, ticket stubs, half-written lists — the small papers people couldn’t throw away and never quite explained.",
    curatorNote: "Handle gently. Everything in here was kept on purpose, even if the purpose is lost.",
    layout: "drawer",
    theme: { bg: "#e8ddc9", ink: "#3a2c20", accent: "#7b593b", muted: "#6d5e4b" },
    roomNumber: "Room VII",
  },
  {
    slug: "almost-forgot",
    title: "The Things We Almost Forgot",
    subtitle: "Memories caught just before they faded.",
    description:
      "A room of fading pages. Each piece is a memory someone noticed slipping away and wrote down before it was gone. Step close and the words come back into focus.",
    curatorNote: "If one of these reminds you of something of your own, write it down tonight.",
    layout: "fading",
    theme: { bg: "#f1ece4", ink: "#3b3330", accent: "#7c6361", muted: "#746763" },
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
