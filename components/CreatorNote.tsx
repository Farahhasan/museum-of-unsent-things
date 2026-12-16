import Link from "next/link";
import { CREATOR_CONTACT } from "@/lib/creator";

/** The creator's own words, kept exactly as written. */
const NOTE = [
  "I don't know if you ever feel this way, but sometimes I have so much to say and somehow end up saying almost nothing.",
  "I think of things I should have said hours after a conversation has ended. Sometimes I even practise what I would say if I ever got another chance. I imagine explaining myself better, asking that one question, or simply saying what was actually on my mind.",
  "But when the moment comes, I don't always say it. Maybe I hold back because I don't know how the other person will take it. Maybe I feel they won't understand. Or maybe I just can't find the right words.",
  "And then all those little conversations stay in my head.",
  "I started wondering how many other people do the same thing. How many of us carry around unsent messages, unfinished conversations, little thank-yous, apologies, memories and feelings that never quite make it out?",
  "I wanted to make a place for those things.",
  "That's how The Museum of Unsent Things came to life.",
  "I'm Farah Hasan (فرح حسن), and this little museum is something I created for people who sometimes have more to say than they know how to express.",
  "Here, you don't have to make your words sound beautiful. You don't have to write something profound. You can write about someone you miss, something you regret, a moment you still remember, a thank-you you never got around to saying, or even something as simple as a thought you couldn't get out of your head.",
  "You can write it just as it comes to you.",
  "I like to think that sometimes, getting something out of our system is enough. It may not change the past, fix a conversation or give us the answer we were waiting for. But maybe, after writing it down, we can take a breath and feel a little lighter.",
  "And who knows? Someone might come across your words and quietly think, \"I know exactly what that feels like.\"",
  "I think there's something comforting about knowing we're not the only ones who feel certain things.",
  "So, if you have something you've been meaning to say, but haven't found the right place or person to say it to, you can leave it here.",
  "No perfect words needed. No explanations required.",
  "I'm glad this little corner of the internet found its way to you.",
];

/** Wraps runs of Arabic script so they render right-to-left in an Arabic typeface. */
export function WithArabic({ text }: { text: string }) {
  const parts = text.split(/([؀-ۿ]+(?:\s+[؀-ۿ]+)*)/);
  return (
    <>
      {parts.map((part, i) =>
        /[؀-ۿ]/.test(part) ? (
          <bdi key={i} lang="ar" dir="rtl" className="arabic">
            {part}
          </bdi>
        ) : (
          part
        ),
      )}
    </>
  );
}

export default function CreatorNote() {
  return (
    <section id="creator" aria-labelledby="creator-h" className="mt-24 scroll-mt-28">
      <div className="creator-letter relative px-6 py-14 sm:px-14 sm:py-16">
        <div aria-hidden className="pointer-events-none absolute inset-3 border border-brown/10" />
        <div className="relative">
          <p className="eyebrow text-center">A note from the creator</p>
          <h2 id="creator-h" className="display mt-4 text-center text-3xl italic text-umber sm:text-4xl">
            A Little About Why I Made This Place
          </h2>
          <div className="rule-ornament mx-auto mt-7 max-w-[8rem]" aria-hidden>
            <span className="font-serif text-brown-soft">❦</span>
          </div>

          <div className="mx-auto mt-10 max-w-[36rem] space-y-5 font-serif text-[1.22rem] leading-[1.75] text-ink/90 sm:text-[1.3rem]">
            {NOTE.map((p, i) => (
              <p key={i}>
                <WithArabic text={p} />
              </p>
            ))}
          </div>

          <div className="mx-auto mt-12 max-w-[36rem] font-serif text-ink/90">
            <p className="text-[1.22rem] italic sm:text-[1.3rem]">With care,</p>
            <p className="mt-3 text-[1.7rem] leading-snug text-umber sm:text-[1.9rem]">
              Farah Hasan <span aria-hidden className="mx-1 text-brown-soft/70">|</span>{" "}
              <bdi lang="ar" dir="rtl" className="arabic">فرح حسن</bdi>
            </p>
            <p className="mt-2 text-base italic text-brown-soft">The person who imagined and created The Museum of Unsent Things.</p>
          </div>
        </div>
      </div>

      <div id="contact" className="mt-10 scroll-mt-28 text-center text-sm text-brown-soft">
        <p className="eyebrow">Contact the Creator</p>
        {CREATOR_CONTACT ? (
          <p className="mt-2">
            <a href={CREATOR_CONTACT.href} className="text-umber underline decoration-brown/30 underline-offset-4 hover:decoration-brown">
              {CREATOR_CONTACT.label}
            </a>
          </p>
        ) : (
          <p className="mt-2 italic">A way to contact the creator will be added here soon.</p>
        )}
        <p className="mx-auto mt-2 max-w-md text-xs">
          Please don’t send stories this way — use <Link href="/leave" className="underline underline-offset-4">Leave Something Behind</Link> instead, so they stay anonymous.
        </p>
      </div>
    </section>
  );
}
