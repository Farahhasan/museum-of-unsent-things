/**
 * Floating paper fragments and dust in warm light, drifting slowly upward past faint archive shelves.
 * Positions are fixed (not random) so server and client render identically.
 */
const FRAGMENTS = [
  { left: "6%", w: 70, h: 48, dur: 34, delay: -4, r0: -12, r1: 8, o: 0.55, kind: "envelope" },
  { left: "16%", w: 44, h: 58, dur: 28, delay: -18, r0: 6, r1: -10, o: 0.45, kind: "note" },
  { left: "27%", w: 90, h: 14, dur: 40, delay: -9, r0: -4, r1: 14, o: 0.35, kind: "strip" },
  { left: "38%", w: 52, h: 36, dur: 31, delay: -25, r0: 10, r1: -6, o: 0.4, kind: "envelope" },
  { left: "58%", w: 38, h: 50, dur: 36, delay: -2, r0: -8, r1: 16, o: 0.5, kind: "note" },
  { left: "67%", w: 80, h: 12, dur: 29, delay: -14, r0: 4, r1: -12, o: 0.35, kind: "strip" },
  { left: "76%", w: 62, h: 42, dur: 38, delay: -22, r0: -14, r1: 4, o: 0.5, kind: "envelope" },
  { left: "86%", w: 46, h: 60, dur: 33, delay: -7, r0: 8, r1: -8, o: 0.45, kind: "note" },
  { left: "93%", w: 30, h: 22, dur: 27, delay: -30, r0: -6, r1: 10, o: 0.35, kind: "envelope" },
  { left: "48%", w: 28, h: 36, dur: 42, delay: -33, r0: 12, r1: -4, o: 0.3, kind: "note" },
];

const DUST = [
  { left: "12%", top: "62%", dur: 13, delay: -2, dx: 24, dy: -50 },
  { left: "22%", top: "30%", dur: 17, delay: -8, dx: -18, dy: -30 },
  { left: "35%", top: "70%", dur: 15, delay: -5, dx: 30, dy: -60 },
  { left: "44%", top: "22%", dur: 19, delay: -11, dx: -20, dy: -40 },
  { left: "55%", top: "55%", dur: 14, delay: -1, dx: 16, dy: -55 },
  { left: "64%", top: "35%", dur: 18, delay: -9, dx: -26, dy: -35 },
  { left: "72%", top: "68%", dur: 16, delay: -4, dx: 20, dy: -45 },
  { left: "82%", top: "28%", dur: 20, delay: -13, dx: -14, dy: -50 },
  { left: "90%", top: "58%", dur: 15, delay: -6, dx: 18, dy: -38 },
];

export default function HeroAtmosphere() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 hero-light" />
      {/* faint archive shelves */}
      <div className="absolute inset-x-0 top-[18%] space-y-[11vh] opacity-70">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="shelf-line" />
        ))}
      </div>
      <div className="absolute inset-y-0 left-[8%] w-px bg-gradient-to-b from-transparent via-brown/10 to-transparent" />
      <div className="absolute inset-y-0 right-[8%] w-px bg-gradient-to-b from-transparent via-brown/10 to-transparent" />

      {FRAGMENTS.map((f, i) => (
        <div
          key={i}
          className="fragment bottom-0"
          style={
            {
              left: f.left,
              width: f.w,
              height: f.h,
              "--dur": `${f.dur}s`,
              "--delay": `${f.delay}s`,
              "--r0": `${f.r0}deg`,
              "--r1": `${f.r1}deg`,
              "--o": f.o,
              "--dx": `${i % 2 ? -50 : 60}px`,
            } as React.CSSProperties
          }
        >
          {f.kind === "envelope" ? (
            <svg viewBox="0 0 70 48" width="100%" height="100%">
              <rect x="0.5" y="0.5" width="69" height="47" fill="#f4ead7" stroke="#cdb894" />
              <path d="M0.5 0.5 L35 28 L69.5 0.5" fill="none" stroke="#cdb894" />
              <circle cx="35" cy="28" r="4" fill="#8c2f2a" opacity=".7" />
            </svg>
          ) : f.kind === "note" ? (
            <svg viewBox="0 0 44 58" width="100%" height="100%">
              <rect x="0.5" y="0.5" width="43" height="57" fill="#fbf6ec" stroke="#d9c8ad" />
              {[12, 20, 28, 36, 44].map((y) => (
                <path key={y} d={`M6 ${y} Q 16 ${y - 2} 24 ${y} T ${32 + (y % 7)} ${y}`} stroke="#8a735e" strokeWidth=".7" fill="none" opacity=".55" />
              ))}
            </svg>
          ) : (
            <svg viewBox="0 0 90 14" width="100%" height="100%">
              <rect x="0.5" y="0.5" width="89" height="13" fill="#f6eedf" stroke="#d9c8ad" />
              <path d="M6 8 Q 20 5 34 8 T 62 8 T 82 7" stroke="#8a735e" strokeWidth=".7" fill="none" opacity=".6" />
            </svg>
          )}
        </div>
      ))}

      {DUST.map((d, i) => (
        <span
          key={i}
          className="dust"
          style={{ left: d.left, top: d.top, "--dur": `${d.dur}s`, "--delay": `${d.delay}s`, "--dx": `${d.dx}px`, "--dy": `${d.dy}px` } as React.CSSProperties}
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-parchment to-transparent" />
    </div>
  );
}
