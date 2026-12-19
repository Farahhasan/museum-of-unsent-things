# The Museum of Unsent Things

A digital museum for letters never sent, words never said, thank-yous never expressed, apologies never delivered and dreams quietly left behind.

> Some things are never meant to be sent. Some things simply deserve a place to exist.

Built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS 4** and **Supabase (PostgreSQL)**.

---

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

With no environment variables the museum runs in **demo mode**. Everything works, but everything stays in the visitor's browser (`localStorage`): submissions, the moderation queue, published pieces, private entries and the reading list. Nothing is sent anywhere.

To connect a real back end:

1. Create a Supabase project.
2. Run each file in `supabase/migrations/` in order (`0001_museum.sql`, then `0002_new_collections.sql`, `0003_formats_guestbook.sql` and `0004_confessions.sql`) in the SQL editor. Each can safely be run more than once.
3. Optionally run `supabase/seed.sql` to load the 25 fictional demonstration exhibits.
4. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Enable **Email (magic link)** sign-in in Supabase Auth. Accounts are optional for visitors.
6. To make someone a moderator, sign them in once, then run this in the SQL editor:
   `insert into public.admins (user_id) values ('<their auth user id>');`

`STATIC_EXPORT=1 npm run build` produces a static site in `out/` (demo mode, or Supabase from the browser).

## The rooms

| Route | What it is |
|---|---|
| `/` | Entrance with a short introduction, *Exhibit of the week*, a few recent exhibits, three ways to explore, *An Exhibit You Weren't Looking For*, and the eight rooms (six shown, two behind a door) |
| `/museum` | **The Gallery.** Visual browsing. Each exhibit takes the form of its writing: letters on correspondence paper, handwritten notes, diary pages, memories mounted like photographs, typewritten confessions, or archive cards. Filter by form or room, *Find me an exhibit*, and a gentle closing message at the end |
| `/exhibit/[number]` | **Reading page for each exhibit**, in its own physical form, with a museum label. Previous/next exhibit, *Find me an exhibit*, save to reading list, copy link, and optional narration with captions |
| `/explore` | **Explore Stories.** The catalogue: search by keyword, kind of writing, room, theme or exhibit number, plus an inventory of every exhibit number |
| `/leave` | **Leave Something Behind.** Three steps: *what*, *write* (word counter, privacy check, preview), *decide* (submit anonymously for review, or keep private) |
| `/collections`, `/collections/[slug]` | Eight collections, each with its own palette and layout: salon wall, writing table, darkened room of lamps, archive drawer, timeline corridor, time capsules, an old desk drawer (*The Forgotten Drawer*), and fading pages (*The Things We Almost Forgot*) |
| `/listening-room` | One story at a time, with optional narration and captions (the browser's built-in voice). *Read another story*, *Explore its collection*, *Save to my reading list*. No comments, no messaging |
| `/letter` | **The Letter That Never Arrived.** Break the seal, the flap opens, the letter rises: a random approved piece, different each time |
| `/reading-list`, `/private` | The visitor's saved exhibits, and kept-private entries (which can be read, edited and deleted) |
| `/admin` | **The Curator's Desk.** Moderation queue with advisory screening, light editing, collection choice, live preview, approve, hold or decline; approval of words typed into the guestbook |
| `/account` | Optional magic-link sign-in |
| `/confessions` | **The Confessions Wing.** Anonymous unsent texts with a mood, an optional song and a signal ("wear blue on Friday"). Kind reactions and private *Guess who it's about* guesses, both visible only to the writer (via a token kept in their browser), who can mark guesses warm or cold. *Secret match* for signed-in visitors reveals a name only when it's mutual. Every confession waits for a curator |
| `/a-word` | **A Word Before You Leave.** An anonymous guestbook of single words, with the museum's closing message |
| `/about` | Philosophy, plain-language privacy notes, and a wellbeing note |

## Privacy and safety design

- **Public reads touch one surface only:** the `public_exhibits` view. It holds approved exhibits and no submission ids, account ids or moderation data. At column level, `anon` cannot read `exhibits.submission_id`.
- **Submissions are write-only for the public.** Visitors can't insert directly. They call `submit_for_review()`, which validates the input, requires consent, strips control characters, applies a global flood limit and returns only a receipt id. Row-level security lets only moderators (`is_admin()`) read or update submissions.
- **Private entries never touch a public path.**
  - Signed out: they stay in the browser and are never sent.
  - Signed in: they go to `private_entries`, where row-level security allows the owner only. Moderators can't read them either.
  - No function moves a private entry into `submissions` or `exhibits`.
- **No names attached.** No IP address or user agent is stored with any writing. If a signed-in visitor un-ticks *Submit anonymously*, the account link is visible only to moderators and is cleared when the piece is approved.
- **Anonymity is not over-promised.** The interface says plainly that words themselves can identify people. It asks writers to remove identifying details and checks the text for emails, phone numbers, links, handles and addresses. That check runs in the browser before anything is sent.
- **Moderators get advisory screening.** The checks flag possible personal details and wellbeing concerns, but a human makes every decision. Every action is written to `moderation_events`.
- **Demonstration exhibits are labelled.** All 21 sample pieces are original fiction written for this project. They carry `is_demo = true` and show a *Fictional demonstration* badge everywhere they appear.

`supabase/tests/` holds a row-level-security check that runs on plain Postgres 16 with a stand-in for Supabase's `auth` schema:

```bash
psql -d <scratch db> -f supabase/tests/bootstrap_local.sql
psql -d <scratch db> -f supabase/migrations/0001_museum.sql
psql -d <scratch db> -f supabase/seed.sql
psql -d <scratch db> -f supabase/tests/rls_check.sql
```

It checks that:

- anonymous visitors can't read submissions or private entries, or approve anything
- a signed-in visitor can't see anyone else's private entries
- moderators can't read private entries
- approving a piece removes its account link

## Data model

`categories` · `collections` · `submissions` (with the `moderation_status` enum: pending, approved, rejected, needs_changes) · `exhibits` (with a full-text `search` column) · `private_entries` · `reading_list_items` · `admins` · `moderation_events`

## Accessibility

- Skip link and a landmark structure
- Visible focus styles
- The reading dialog traps focus and closes with Escape
- Each submission step moves focus to its heading
- Status updates use live regions
- Every exhibit has a full descriptive label
- Respects `prefers-reduced-motion`: drifting fragments are hidden and animations are reduced to near zero

## Optional AI moderation

`lib/moderation.ts#screenText` is where an AI classifier would plug in, for things like personal-detail detection, wellbeing triage or collection suggestions. Run it server-side, for example in a Supabase Edge Function on insert. Store its output in `submissions.screening_flags` and keep it advisory: a human should still approve every publication.
