"use client";

import Link from "next/link";
import { useState } from "react";
import { COLLECTIONS, type Collection } from "@/lib/taxonomy";

function RoomCard({ c }: { c: Collection }) {
  return (
    <Link
      href={`/collections/${c.slug}`}
      className="group relative flex min-h-[15rem] flex-col justify-end overflow-hidden p-8 transition-transform duration-700 hover:-translate-y-1"
      style={{ background: c.theme.bg, color: c.theme.ink }}
    >
      {!c.theme.dark && <span aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: "var(--paper-noise)" }} />}
      <span aria-hidden className="absolute inset-3 border transition-all duration-700 group-hover:inset-2" style={{ borderColor: `${c.theme.accent}55` }} />
      <span className="relative font-serif text-sm italic" style={{ color: c.theme.accent }}>{c.roomNumber}</span>
      <span className="display relative mt-2 text-[1.9rem] leading-tight group-hover:italic">{c.title}</span>
      <span className="relative mt-2 text-sm leading-relaxed" style={{ color: c.theme.muted }}>{c.subtitle}</span>
    </Link>
  );
}

/** The permanent collections: six rooms on the wall, the last two behind a door. */
export default function HomeRooms() {
  const [all, setAll] = useState(false);
  const first = COLLECTIONS.slice(0, 6);
  const rest = COLLECTIONS.slice(6);
  return (
    <>
      <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {first.map((c) => <li key={c.slug}><RoomCard c={c} /></li>)}
        {all && rest.map((c) => <li key={c.slug} className="animate-fade-up"><RoomCard c={c} /></li>)}
      </ul>
      <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
        {!all && (
          <button type="button" className="btn btn-light" aria-expanded={all} onClick={() => setAll(true)}>
            Open the last two rooms
          </button>
        )}
        <Link href="/collections" className="link-underline text-[0.72rem] uppercase tracking-[0.22em] text-gold">
          All eight rooms →
        </Link>
      </div>
    </>
  );
}
