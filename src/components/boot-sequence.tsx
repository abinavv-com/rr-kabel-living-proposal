import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const DURATION_MS = 2600;
// The line finishes drawing just before the hand-off, never after it.
const DRAW_MS = DURATION_MS - 300;

// Honest copy: each line names something the page is actually doing.
// Nothing claims decryption or processes that don't happen on a static site.
const STATUS_LINES = ["Code accepted", "Drawing the line", "Proposal ready"] as const;
const STEP_MS = DURATION_MS / STATUS_LINES.length;

/**
 * The unlock. Shown on the phone once the code from the laptop is accepted.
 *
 * Same gesture as the rest of the proposal — a copper filament drawn end to end,
 * a bead of current riding its leading edge — but read as a progress bar rather
 * than a title card, because the reader is waiting rather than arriving.
 *
 * Follows the house style of spine.tsx (SVG filament, travelling bead, bloom glow)
 * but applied horizontally for the boot sequence. All timers cleaned up on unmount
 * so `onDone` never fires after the component leaves the tree.
 */
export function BootSequence({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const onDoneRef = useRef(onDone);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (reduced) {
      // No sequence: skip animation, hand off almost immediately.
      const timer = window.setTimeout(() => onDoneRef.current(), 200);
      return () => window.clearTimeout(timer);
    }

    const timers: number[] = [];

    // Animate progress from 0 to 1 over the full duration.
    timers.push(
      window.setTimeout(() => setProgress(1), 60),
    );

    // Step through status lines.
    for (let i = 1; i < STATUS_LINES.length; i += 1) {
      timers.push(
        window.setTimeout(() => setStep(i), i * STEP_MS),
      );
    }

    // Hand off when animation completes.
    timers.push(
      window.setTimeout(() => onDoneRef.current(), DURATION_MS),
    );

    return () => timers.forEach(window.clearTimeout);
  }, [reduced]);

  if (typeof window === "undefined") return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-pitch px-8">
      <style>{`
        @keyframes boot-status-in {
          from { opacity: 0; transform: translateY(0.5rem); filter: blur(2px); }
          to   { opacity: 1; transform: none; filter: blur(0); }
        }
        .boot-status { animation: boot-status-in 420ms cubic-bezier(0.16, 1, 0.3, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .boot-status { animation: none; }
        }
      `}</style>

      {/* Bloom glow from the copper filament. Purely decorative, hidden from a11y tree. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 50%, rgb(233 165 107 / 0.1), transparent 65%)",
          opacity: progress > 0.05 ? 1 : 0,
          transition: "opacity 1.4s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      />

      <div className="relative w-full max-w-xs">
        {/* The copper filament, drawn left to right with a travelling bead. */}
        <div aria-hidden="true" className="relative">
          <svg
            className="block w-full"
            viewBox="0 0 1000 2"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* Unlit filament: the path the line will take. */}
            <path
              d="M0 1 H1000"
              stroke="var(--color-edge)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />

            {/* Drawn portion, scaled by animation progress. */}
            <path
              d="M0 1 H1000"
              stroke="url(#boot-copper)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - progress}
              style={{
                // Without this the line snaps to complete on the first tick.
                transition: `stroke-dashoffset ${DRAW_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`,
              }}
            />

            <defs>
              <linearGradient id="boot-copper" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--color-copper-deep)" />
                <stop offset="55%" stopColor="var(--color-copper)" />
                <stop offset="100%" stopColor="var(--color-copper-lit)" />
              </linearGradient>
            </defs>
          </svg>

          {/* The bead of current: a small glow riding the leading edge. */}
          <span
            className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-copper-lit"
            style={{
              left: `${progress * 100}%`,
              boxShadow: "0 0 14px 4px rgb(233 165 107 / 0.6)",
              opacity: progress > 0.01 && progress < 0.99 ? 1 : 0,
              transition: `left ${DRAW_MS}ms cubic-bezier(0.16, 1, 0.3, 1), opacity 400ms linear`,
            }}
          />
        </div>

        {/* Status text: live region, NOT inside any aria-hidden ancestor. */}
        <p
          key={step}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="boot-status mt-6 text-center font-mono text-[0.7rem] uppercase tracking-[0.3em] text-copper"
        >
          {STATUS_LINES[step]}
        </p>
      </div>
    </div>
  );
}
