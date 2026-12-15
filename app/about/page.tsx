import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About the Museum" };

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

      <section id="privacy" aria-labelledby="privacy-h" className="mt-24 scroll-mt-28">
        <p className="eyebrow">How we care for your words</p>
        <h2 id="privacy-h" className="display mt-3 text-4xl text-umber">Privacy, plainly</h2>
        <dl className="mt-10 divide-y divide-beige/80 border-y border-beige/80">
          {[
            ["Nothing is published without review.", "Every public submission is read by a curator first. Pieces that identify people, could cause harm, or weren’t given permission are never shown."],
            ["Private means private.", "If you choose “Keep private”, your words are stored only on your device — or, if you’re signed in and choose it, in your account where only you can read them. Private entries have no route into the gallery: not through moderation, not through search, not through any public database query."],
            ["We don’t attach names.", "Exhibits never show a name, account, location or contact detail. We don’t store your IP address alongside your words. If you’re signed in and choose to submit non-anonymously, that link is visible only to curators and is removed when a piece is published."],
            ["Anonymity has limits.", "We can remove identifying data, but words themselves can sometimes be recognised. Please leave out names, places and details that could identify you or someone else. Curators may lightly edit pieces for this reason."],
            ["Demonstration exhibits are fictional.", "Pieces marked “Fictional demonstration” were written by the museum to show how exhibits are displayed. They are not real visitor submissions."],
            ["No comments. No messages.", "There are no public comments, likes, or direct messages here. Exhibits are for reading, not for reply."],
          ].map(([t, d]) => (
            <div key={t} className="grid gap-3 py-7 md:grid-cols-[16rem_1fr] md:gap-10">
              <dt className="display text-2xl text-umber">{t}</dt>
              <dd className="leading-relaxed text-brown-soft">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="care" aria-labelledby="care-h" className="mt-24 scroll-mt-28 border-l-2 border-rose-deep/50 bg-cream/60 px-8 py-10">
        <h2 id="care-h" className="display text-3xl text-umber">If something here is heavy</h2>
        <p className="mt-4 leading-relaxed text-brown">
          Writing things down can bring up a lot. If you are in distress or thinking about harming yourself, please contact someone you trust, your local emergency number, or a crisis line in your country. You don’t have to carry it alone, and you don’t have to put it into words first.
        </p>
        <p className="mt-3 text-sm text-brown-soft">This museum is an archive, not a support service, and curators cannot respond to individual submissions.</p>
      </section>

      <div className="mt-24 text-center">
        <Link href="/museum" className="btn btn-primary">Enter the Museum</Link>
      </div>
    </div>
  );
}
