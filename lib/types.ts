export type CategorySlug =
  | "letter"
  | "unsaid"
  | "thanks"
  | "apology"
  | "dream"
  | "memory"
  | "future"
  | "other";

export type CollectionSlug =
  | "words-never-said"
  | "letters-without-addresses"
  | "dreams-left-behind"
  | "thousand-thank-yous"
  | "if-i-could-go-back"
  | "dear-future-me"
  | "forgotten-drawer"
  | "almost-forgot";

/** How an exhibit is displayed in the gallery. */
export type Presentation = "glass" | "envelope" | "folded" | "framed" | "card" | "sealed";

export type ModerationStatus = "pending" | "approved" | "rejected" | "needs_changes";

/** A published, public exhibit. Contains no personal or account information by design. */
export interface Exhibit {
  id: string;
  number: number;
  title: string;
  category: CategorySlug;
  collection: CollectionSlug;
  body: string;
  presentation: Presentation;
  dateAdded: string; // ISO date
  /** True for the museum's own fictional demonstration pieces. */
  isDemo: boolean;
}

/** A submission waiting for (or after) moderation. Only ever visible to moderators. */
export interface Submission {
  id: string;
  title: string;
  category: CategorySlug;
  body: string;
  status: ModerationStatus;
  submittedAt: string;
  moderationNote?: string | null;
  suggestedCollection?: CollectionSlug | null;
}

/** An entry the visitor chose to keep private. Never published. */
export interface PrivateEntry {
  id: string;
  title: string;
  category: CategorySlug;
  body: string;
  createdAt: string;
  storage: "device" | "account";
}

export interface ExhibitFilters {
  query?: string;
  category?: CategorySlug | "";
  collection?: CollectionSlug | "";
  number?: number | null;
}

export interface SubmissionInput {
  title: string;
  category: CategorySlug;
  body: string;
  consent: boolean;
  anonymous: boolean;
}
