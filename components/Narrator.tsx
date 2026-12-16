"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Split text into short sentences — speaking one at a time keeps narration reliable and drives the captions. */
function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?…:”"])\s+(?=[A-Z0-9“"‘'(—-])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

type State = "idle" | "playing" | "paused" | "unsupported";

/**
 * Optional audio narration with captions, using the browser's own speech voices (Web Speech API).
 * Nothing is recorded or stored. Some browsers use an online voice service to speak public text.
 */
export default function Narrator({ title, text, dark = false }: { title: string; text: string; dark?: boolean }) {
  const [state, setState] = useState<State>("idle");
  const [index, setIndex] = useState(0);
  const [rate, setRate] = useState(0.95);
  const [captions, setCaptions] = useState(true);
  const lines = useRef<string[]>([]);
  const stopped = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) setState("unsupported");
    return () => {
      stopped.current = true;
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  // A new story stops any narration in progress.
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    stopped.current = true;
    setIndex(0);
    setState((s) => (s === "unsupported" ? s : "idle"));
  }, [text]);

  const speakFrom = useCallback(
    (i: number) => {
      const synth = window.speechSynthesis;
      if (i >= lines.current.length) {
        setState("idle");
        setIndex(0);
        return;
      }
      setIndex(i);
      const u = new SpeechSynthesisUtterance(lines.current[i]);
      const voices = synth.getVoices();
      const voice =
        voices.find((v) => v.lang.startsWith("en") && v.localService && /female|samantha|serena|karen|daniel|moira/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith("en") && v.localService) ||
        voices.find((v) => v.lang.startsWith("en"));
      if (voice) u.voice = voice;
      u.rate = rate;
      u.pitch = 1;
      u.onend = () => {
        if (!stopped.current) speakFrom(i + 1);
      };
      u.onerror = () => {
        if (!stopped.current) setState("idle");
      };
      synth.speak(u);
    },
    [rate],
  );

  function play() {
    const synth = window.speechSynthesis;
    if (state === "paused") {
      synth.resume();
      setState("playing");
      return;
    }
    synth.cancel();
    stopped.current = false;
    lines.current = [title + ".", ...sentences(text)];
    setState("playing");
    speakFrom(0);
  }
  function pause() {
    window.speechSynthesis.pause();
    setState("paused");
  }
  function stop() {
    stopped.current = true;
    window.speechSynthesis.cancel();
    setState("idle");
    setIndex(0);
  }

  const btn = `btn ${dark ? "btn-light" : "btn-ghost"} !px-4 !py-2.5 !text-[0.68rem]`;

  if (state === "unsupported") {
    return <p className="text-sm text-brown-soft">Audio narration isn’t available in this browser.</p>;
  }

  return (
    <section aria-label="Audio narration" className={`border ${dark ? "border-[#c9a46a]/30" : "border-beige"} px-5 py-4`}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="eyebrow mr-1">Listen</span>
        {state === "playing" ? (
          <button type="button" className={btn} onClick={pause}>❚❚ Pause</button>
        ) : (
          <button type="button" className={btn} onClick={play}>▶ {state === "paused" ? "Resume" : "Play narration"}</button>
        )}
        {state !== "idle" && <button type="button" className={btn} onClick={stop}>■ Stop</button>}
        <label className="ml-auto flex items-center gap-2 text-xs text-brown-soft">
          Speed
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            disabled={state !== "idle"}
            className="border border-beige bg-transparent px-2 py-1 text-xs"
          >
            <option value={0.8}>Slow</option>
            <option value={0.95}>Gentle</option>
            <option value={1.15}>Brisk</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs text-brown-soft">
          <input type="checkbox" checked={captions} onChange={(e) => setCaptions(e.target.checked)} className="accent-[#2e221b]" />
          Captions
        </label>
      </div>
      {captions && state !== "idle" && (
        <p className={`mt-4 min-h-[3.5rem] border-l-2 pl-4 font-serif text-xl italic leading-snug ${dark ? "border-[#c9a46a] text-[#f0e7d8]" : "border-rose-deep text-umber"}`}>
          {lines.current[index]}
        </p>
      )}
      <p className="mt-3 text-[0.7rem] leading-relaxed text-brown-soft">
        Uses your device’s built-in reading voice. Some browsers send the text to an online voice service to speak it.
      </p>
    </section>
  );
}
