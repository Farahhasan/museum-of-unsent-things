import type { Metadata } from "next";
import Link from "next/link";
import CreatorNote from "@/components/CreatorNote";

export const metadata: Metadata = { title: "About the Museum" };

const PRIVACY: [string, string][] = [
  [
    "Nothing is published without review.",
    "Every public submission is read by a curator first. Pieces that identify people, could cause harm, or weren’t given permission are never shown. Many pieces are not published.",
  ],
  [
    "Private means private.",
    "If you choose “Keep private” without signing in, your words stay in this browser on this device and are never sent to the museum. If you’re signed in and keep a piece in your account, it is stored in our database and the website only ever shows it to you. Private entries are never reviewed, searched or displayed, and there is no way for them to enter the gallery.",
  ],
  [
    "You can change or remove private entries.",
    "In Kept Private you can edit or permanently delete anything you kept, whether it is on this device or in your account. Deleting it removes it — there is no hidden copy.",
  ],
  [
    "Public submissions can’t be edited afterwards.",
    "Once a piece is sent for review it isn’t linked to you, so you can’t edit or withdraw it yourself, and we can’t confirm who wrote it. Please be sure before you send it.",
  ],
  [
    "We don’t attach names.",
    "Exhibits never show a name, account, location or contact detail. We don’t ask for your name and don’t save your IP address with your words. If you’re signed in and choose not to submit anonymously, that link is visible only to curators and is removed when a piece is published.",
  ],
  [
    "Technical logs exist, separately.",
    "Like almost every website, our hosting providers (Vercel and Supabase) keep short-lived technical logs — which can include IP addresses — to keep the service running and secure. These are kept apart from what you write and are not used to identify writers.",
  ],
  [
    "Anonymity has limits.",
    "We can keep names off your words, but words themselves can sometimes be recognised. Please leave out names, places and details that could identify you or someone else. Curators may lightly edit pieces for this reason.",
  ],
  [
    "A word before you leave.",
    "Words left in the guestbook are stored with no name, account or contact detail, and are shown only as part of a shared collection of words. Words you type yourself are read by a curator before they appear.",
  ],
  [
    "Your reading list stays with you.",
    "Saved exhibits are kept in your browser. If you’re signed in, they are also saved to your account and brought back when you sign in on another device.",
  ],
  [
    "Narration uses your own device.",
    "The “Play narration” option uses your browser’s built-in reading voice. Nothing is recorded. Some browsers send the (already public) text to an online voice service to speak it.",
  ],
  [
    "Demonstration exhibits are fictional.",
    "Pieces marked “Fictional demonstration” were written by the museum to show how exhibits are displayed. They are not real visitor submissions.",
  ],
  ["No comments. No messages.", "There are no public comments, likes, follower counts or direct messages here. Exhibits are for reading, not for reply."],
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-16 md:pt-24">
      <header className="text-center ink-reveal">
        <p className="eyebrow">About the Museum</p>
        <h1 className="display mt-5 text-5xl text-umber md:text-7xl">A place for the quiet parts</h1>
      </header>

      <div className="paper-aged relative mt-16 px-7 py-14 sm:px-16">
        <div aria-hidden className="pointer-events-none absolute inset-3 border border-brown/15" />
        <div className="relative space-y-6 font-serif text-[1.45rem] leading-[1.7] text-ink/90 md:text-[1.6rem]">
          <p>
            This museum was created for the things that remain unwritten, the words that never reached their destination, and the memories that deserve somewhere to rest.
          </p>
          <p>It is not a place to judge, identify or expose anyone.</p>
          <p className="italic text-brown">It is a place to preserve the quiet parts of being human.</p>
        </div>
        <p className="relative mt-10 text-right font-hand text-3xl text-rose-deep">— the curators</p>
      </div>

      <section aria-labelledby="why-h" className="mt-24">
        <p className="eyebrow">Why a museum?</p>
        <h2 id="why-h" className="display mt-3 text-4xl text-umber">Because these things are worth keeping</h2>
        <p className="mt-8 font-text text-lg leading-relaxed text-brown">
          Museums keep what a culture decides is worth remembering. Here, the small unspoken things are given the same care as anything behind glass: numbered, placed in a room, lit gently, and left in peace. Reading someone else’s can be a reminder that you were never the only one.
        </p>
      </section>

      <section aria-labelledby="how-h" className="mt-24">
        <p className="eyebrow">How it works</p>
        <h2 id="how-h" className="display mt-3 text-4xl text-umber">From your hands to the gallery</h2>
        <ol className="mt-10 space-y-8">
          {[
            ["You write it.", "Choose what you are leaving behind and write it in your own words. Nothing is saved or sent until the final step."],
            ["You decide where it goes.", "Keep it private, or offer it to the museum. Offering it requires your explicit permission."],
            ["A curator reads it.", "Every offered piece is read by a person. They may remove identifying details, choose a collection and a display, or decide not to publish it."],
            ["It is placed on display.", "If approved, it receives an exhibit number and appears in the gallery — anonymously, with no comments and no replies."],
          ].map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[3rem_1fr] gap-4">
              <span className="font-serif text-3xl italic text-rose-deep">{["i", "ii", "iii", "iv"][i]}.</span>
              <div>
                <h3 className="display text-2xl text-umber">{t}</h3>
                <p className="mt-1 leading-relaxed text-brown-soft">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="privacy" aria-labelledby="privacy-h" className="mt-24 scroll-mt-28">
        <p className="eyebrow">How we care for your words</p>
        <h2 id="privacy-h" className="display mt-3 text-4xl text-umber">Privacy, plainly</h2>
        <dl className="mt-10 divide-y divide-gold/50 border-y border-gold/60">
          {PRIVACY.map(([t, d]) => (
            <div key={t} className="grid gap-3 py-7 md:grid-cols-[16rem_1fr] md:gap-10">
              <dt className="display text-2xl text-umber">{t}</dt>
              <dd className="leading-relaxed text-brown-soft">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="care" aria-labelledby="care-h" className="mt-24 scroll-mt-28 border-l-2 border-sage bg-sage-tint/80 px-8 py-10">
        <h2 id="care-h" className="display text-3xl text-umber">If something here is heavy</h2>
        <p className="mt-4 leading-relaxed text-brown">
          Writing things down can bring up a lot. If you are in distress or thinking about harming yourself, please contact someone you trust, your local emergency number, or a crisis line in your country. You don’t have to carry it alone, and you don’t have to put it into words first.
        </p>
        <p className="mt-3 text-sm text-brown-soft">This museum is an archive, not a support service, and curators cannot respond to individual submissions.</p>
      </section>

      <CreatorNote />

      <div className="mt-24 flex flex-col items-center justify-center gap-4 text-center sm:flex-row">
        <Link href="/museum" className="btn btn-primary">Enter the Museum</Link>
        <Link href="/leave" className="btn btn-ghost">Leave Something Behind</Link>
      </div>
    </div>
  );
}
