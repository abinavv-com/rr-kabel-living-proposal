import { useScrollProgress } from "@/lib/motion";

/**
 * The drawn line.
 *
 * A single copper filament fixed to the left edge (centred on desktop) that is
 * literally drawn as the reader scrolls — the same gesture RR Kabel's factory
 * performs on copper. It is decoration, so it is aria-hidden and never focusable.
 */
export function Spine() {
  const progress = useScrollProgress();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-4 z-[2] w-6 md:left-1/2 md:-translate-x-1/2 md:w-10"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 40 1000"
        preserveAspectRatio="none"
        fill="none"
      >
        {/* Unlit filament: the path the line will take. */}
        <path
          d="M20 0 V1000"
          stroke="var(--color-edge)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        {/* Drawn portion, scaled by scroll progress. */}
        <path
          d="M20 0 V1000"
          stroke="url(#spine-copper)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - progress}
        />
        <defs>
          <linearGradient id="spine-copper" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-copper-lit)" />
            <stop offset="55%" stopColor="var(--color-copper)" />
            <stop offset="100%" stopColor="var(--color-copper-deep)" />
          </linearGradient>
        </defs>
      </svg>

      {/* The drawing head: a small glow riding the leading edge of the line. */}
      <span
        className="absolute left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-copper-lit"
        style={{
          top: `${progress * 100}%`,
          boxShadow: "0 0 12px 3px rgb(233 165 107 / 0.55)",
          opacity: progress > 0.002 && progress < 0.999 ? 1 : 0,
          transition: "opacity 400ms linear",
        }}
      />
    </div>
  );
}
