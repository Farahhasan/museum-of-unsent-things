"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shown if something unexpected breaks while a page is open. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" className="mx-auto max-w-md px-5 py-28 text-center">
      <p className="eyebrow">Something went astray</p>
      <h1 className="display mt-4 text-4xl text-umber">This room couldn’t be opened.</h1>
      <p className="mt-4 font-serif text-lg italic text-brown-soft">Nothing you wrote has been lost. Please try again, or return to the gallery.</p>
      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/museum" className="btn btn-ghost">Return to the gallery</Link>
      </div>
    </div>
  );
}
