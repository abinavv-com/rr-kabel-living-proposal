import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const DURATION_MS = 3050;
const SEEN_KEY = "rrk-ignition-seen";

/**
 * Decides whether the opening sequence should play.
 *
 * It plays once per tab, never under reduced motion, and never when the reader
 * arrives on a deep link — someone following a shared `#/chapter/...` URL wants
 * the chapter, not a title sequence.
 */
function shouldPlay(): boolean {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  if (window.location.hash && window.location.hash !== "#/") return false;
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return false;
  } catch {
    // Private mode can throw on storage access; play it rather than fail.
  }
  return true;
}

export function Ignition({ recipient }: { recipient: string }) {
  const [playing, setPlaying] = useState(shouldPlay);

  useEffect(() => {
    if (!playing) return;

    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* not essential */
    }

    // The sequence must never trap the reader: it ends on its own timer, and any
    // tap or key ends it early.
    const done = () => setPlaying(false);
    const timer = window.setTimeout(done, DURATION_MS);
    window.addEventListener("keydown", done);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", done);
    };
  }, [playing]);

  if (!playing) return null;

  return (
    <div
      aria-hidden="true"
      onClick={() => setPlaying(false)}
      onTouchStart={() => setPlaying(false)}
      className="ignition fixed inset-0 z-50 overflow-hidden bg-pitch"
    >
      {/* The filament, drawn from the top. */}
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2">
        <div className="ignition-filament h-full w-full bg-gradient-to-b from-copper-lit via-copper to-copper-deep" />
      </div>

      {/* The bead of current riding down it. */}
      <div className="absolute left-1/2 top-0 -translate-x-1/2">
        <div
          className="ignition-bead h-2.5 w-2.5 rounded-full bg-copper-lit"
          style={{ boxShadow: "0 0 26px 8px rgb(233 165 107 / 0.75)" }}
        />
      </div>

      {/* The strike of light where it lands. */}
      <div
        className="ignition-bloom absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgb(233 165 107 / 0.55), rgb(200 122 65 / 0.18) 45%, transparent 70%)",
        }}
      />

      {/* What the light resolves into. */}
      <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center px-6 text-center">
        <p className="ignition-mark font-mono text-[0.7rem] uppercase text-copper">
          {recipient}
        </p>
        <p className="ignition-sub mt-5 font-display text-2xl text-ivory sm:text-3xl">
          A living proposal
        </p>
      </div>

      <p className="absolute inset-x-0 bottom-10 text-center font-mono text-[0.6rem] uppercase tracking-[0.3em] text-dim">
        Tap to skip
      </p>
    </div>
  );
}
