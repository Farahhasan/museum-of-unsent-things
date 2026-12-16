import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/States";
import { COLLECTIONS } from "@/lib/taxonomy";

export const metadata: Metadata = { title: "Collections" };

export default function CollectionsPage() {
  return (
    <>
      <PageIntro eyebrow="The permanent collections" title="Collections">
        Each room is arranged in its own way, and lit in its own colour. Step into one.
      </PageIntro>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 md:grid-cols-2 md:px-10 lg:grid-cols-3">
        {COLLECTIONS.map((c, i) => (
          <Link
            key={c.slug}
            href={`/collections/${c.slug}`}
            className="group relative flex min-h-[26rem] flex-col justify-between overflow-hidden p-9 transition-transform duration-700 hover:-translate-y-1 animate-fade-up"
            style={{ background: c.theme.bg, color: c.theme.ink, animationDelay: `${i * 80}ms` }}
          >
            <div aria-hidden className="absolute inset-4 border transition-all duration-700 group-hover:inset-3" style={{ borderColor: `${c.theme.accent}55` }} />
            <CollectionEmblem layout={c.layout} color={c.theme.accent} />
            <div className="relative">
              <p className="font-serif text-sm italic" style={{ color: c.theme.accent }}>{c.roomNumber}<span className="ml-2 font-mono text-[0.6rem] not-italic uppercase tracking-[0.16em]" style={{ color: c.theme.muted }}>· {c.atmosphere}</span></p>
              <h2 className="display mt-2 text-[2.2rem] leading-tight group-hover:italic">{c.title}</h2>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: c.theme.muted }}>{c.subtitle}</p>
              <span className="mt-6 inline-block text-[0.68rem] uppercase tracking-[0.25em] transition-transform duration-500 group-hover:translate-x-2">Enter the room →</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

function CollectionEmblem({ layout, color }: { layout: string; color: string }) {
  const common = { width: 120, height: 90, viewBox: "0 0 120 90", "aria-hidden": true, className: "relative opacity-80 transition-transform duration-700 group-hover:scale-105" } as const;
  switch (layout) {
    case "salon":
      return (
        <svg {...common}>
          {[[8, 8, 34, 26], [48, 4, 24, 34], [78, 12, 34, 22], [14, 42, 24, 30], [44, 46, 40, 26], [90, 40, 22, 32]].map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} fill="none" stroke={color} strokeWidth="1.2" />
          ))}
        </svg>
      );
    case "scatter":
      return (
        <svg {...common}>
          {[[6, 14, -8], [42, 30, 6], [70, 8, -3], [20, 54, 10], [70, 52, -10]].map(([x, y, r], i) => (
            <g key={i} transform={`rotate(${r} ${x + 18} ${y + 12})`}>
              <rect x={x} y={y} width="36" height="24" fill="none" stroke={color} strokeWidth="1.2" />
              <path d={`M${x} ${y} L${x + 18} ${y + 14} L${x + 36} ${y}`} fill="none" stroke={color} strokeWidth="1.2" />
            </g>
          ))}
        </svg>
      );
    case "constellation":
      return (
        <svg {...common}>
          <path d="M10 70 L34 40 L58 52 L80 18 L108 30" fill="none" stroke={color} strokeWidth=".8" strokeDasharray="2 3" />
          {[[10, 70], [34, 40], [58, 52], [80, 18], [108, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 3 ? 4 : 2.5} fill={color} />)}
        </svg>
      );
    case "catalogue":
      return (
        <svg {...common}>
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={10 + i * 4} y={10 + i * 12} width="96" height="30" fill="none" stroke={color} strokeWidth="1.1" />)}
        </svg>
      );
    case "timeline":
      return (
        <svg {...common}>
          <path d="M60 4 V86" stroke={color} strokeWidth="1.2" />
          {[14, 34, 54, 74].map((y, i) => (
            <g key={y}>
              <circle cx="60" cy={y} r="3" fill={color} />
              <path d={i % 2 ? `M60 ${y} H96` : `M24 ${y} H60`} stroke={color} strokeWidth=".8" />
            </g>
          ))}
        </svg>
      );
    case "drawer":
      return (
        <svg {...common}>
          <rect x="8" y="30" width="104" height="52" fill="none" stroke={color} strokeWidth="1.2" />
          <path d="M8 30 L22 16 H98 L112 30" fill="none" stroke={color} strokeWidth="1.2" />
          <rect x="50" y="50" width="20" height="5" rx="2.5" fill={color} />
          <path d="M30 22 l10 -6 l8 10 z M70 20 l14 -2 l-2 10 z" fill="none" stroke={color} strokeWidth="1" />
        </svg>
      );
    case "fading":
      return (
        <svg {...common}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={12 + i * 24} y={18 + i * 6} width="28" height="40" fill="none" stroke={color} strokeWidth="1.2" opacity={1 - i * 0.25} />
          ))}
        </svg>
      );
    default:
      return (
        <svg {...common}>
          {[8, 46, 84].map((x) => (
            <g key={x}>
              <rect x={x} y="10" width="28" height="70" rx="14" fill="none" stroke={color} strokeWidth="1.2" />
              <path d={`M${x} 52 H${x + 28}`} stroke={color} strokeWidth="2" />
            </g>
          ))}
        </svg>
      );
  }
}
