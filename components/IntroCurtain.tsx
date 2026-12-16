"use client";

import { useEffect, useState } from "react";

/** A one-time-per-visit opening: an ink line writes the museum's name, then the curtain lifts. */
export default function IntroCurtain() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("mout:intro-seen")) return;
    sessionStorage.setItem("mout:intro-seen", "1");
    setShow(true);
    const t = window.setTimeout(() => setShow(false), 3300);
    return () => window.clearTimeout(t);
  }, []);

  if (!show) return null;
  return (
    <div
      className="intro-curtain fixed inset-0 z-[60] grid place-items-center bg-forest text-ivory"
      role="presentation"
      onClick={() => setShow(false)}
    >
      <div className="text-center">
        <svg className="quill-line mx-auto" width="240" height="60" viewBox="0 0 220 60" aria-hidden>
          <path d="M6 38 C 26 8, 40 52, 58 30 S 86 10, 98 34 S 126 48, 140 26 S 170 14, 184 32 S 204 40, 214 22" fill="none" stroke="#c9a46a" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <p className="mt-6 text-[0.65rem] uppercase tracking-[0.5em] text-[#c9a46a] animate-fade-in [animation-delay:.4s]">Now entering</p>
        <p className="display mt-3 text-3xl italic animate-fade-up [animation-delay:.7s]">The Museum of Unsent Things</p>
      </div>
    </div>
  );
}
