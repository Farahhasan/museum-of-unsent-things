import Link from "next/link";
import { CREATOR_CONTACT } from "@/lib/creator";

/** A short note from the museum's creator, kept exactly as written. */
const NOTE = [
  "I have always been drawn to the things people don't quite know how to say. The unfinished conversations, the words we keep to ourselves, the memories that return when we least expect them.",
  "I created this little museum as a place for those things to exist without needing an explanation.",
  "It isn't about having the perfect words. Sometimes, it is simply about giving a feeling somewhere to go.",
];

export default function CreatorNote() {
  return (
    <section id="creator" aria-labelledby="creator-h" className="mt-24 scroll-mt-28">
      <div className="creator-letter relative mx-auto max-w-2xl px-6 py-12 sm:px-12 sm:py-14">
        <div aria-hidden className="pointer-events-none absolute inset-3 border border-gold/40" />
        <div className="relative">
          <h2 id="creator-h" className="text-center font-hand text-[clamp(1.7rem,4.5vw,2.2rem)] leading-tight text-umber">
            A note from the person who created this museum
          </h2>
          <div className="mx-auto mt-8 max-w-[32rem] space-y-5 read-text text-ink/90">
            {NOTE.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <p className="mx-auto mt-8 max-w-[32rem] text-right font-hand text-[1.9rem] text-umber">— Farah</p>
        </div>
      </div>

      <div id="contact" className="mt-10 scroll-mt-28 text-center text-sm text-brown-soft">
        <p className="eyebrow">Contact the creator</p>
        {CREATOR_CONTACT ? (
          <p className="mt-2">
            <a href={CREATOR_CONTACT.href} className="text-umber underline decoration-brown/30 underline-offset-4 hover:decoration-brown">
              {CREATOR_CONTACT.label}
            </a>
          </p>
        ) : (
          <p className="mt-2 italic">A way to get in touch will be added here soon.</p>
        )}
        <p className="mx-auto mt-2 max-w-md text-xs">
          Please don’t send stories this way — use <Link href="/leave" className="underline underline-offset-4">Leave Something Behind</Link> instead, so they stay anonymous.
        </p>
      </div>
    </section>
  );
}
