import type { JSX } from "react";

/**
 * Phantom/skeleton placeholders for slow networks.
 * Copper-tinted shimmer sweeps left-to-right when motion is allowed.
 * Respects prefers-reduced-motion with flat static blocks instead.
 */

export function SkeletonLine({ w = "100%" }: { w?: string }): JSX.Element {
  return (
    <div
      className="h-4 rounded-sm bg-edge-lit"
      style={{ width: w }}
      aria-hidden="true"
    />
  );
}

export function SkeletonChapterCard(): JSX.Element {
  return (
    <div
      className="border-t border-edge py-8 sm:py-10"
      role="status"
      aria-label="Loading chapter"
    >
      <style>{`
        @keyframes phantom-shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        .phantom-shimmer {
          background: linear-gradient(
            90deg,
            var(--color-edge-lit, #4a413a) 0%,
            var(--color-copper, #c87a41) 20%,
            var(--color-edge-lit, #4a413a) 40%,
            var(--color-edge-lit, #4a413a) 100%
          );
          background-size: 200% 100%;
          animation: phantom-shimmer 2s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .phantom-shimmer {
            animation: none;
            background: var(--color-edge-lit, #4a413a);
          }
        }
      `}</style>

      {/* Eyebrow */}
      <div
        className="phantom-shimmer h-3 w-16 rounded-sm mb-3"
        aria-hidden="true"
      />

      {/* Heading */}
      <div className="space-y-2 mb-4">
        <div
          className="phantom-shimmer h-8 w-3/4 rounded-sm"
          aria-hidden="true"
        />
        <div
          className="phantom-shimmer h-8 w-1/2 rounded-sm"
          aria-hidden="true"
        />
      </div>

      {/* Body text — two lines max */}
      <div className="space-y-2 mb-8 max-w-[62ch]">
        <div
          className="phantom-shimmer h-4 w-full rounded-sm"
          aria-hidden="true"
        />
        <div
          className="phantom-shimmer h-4 w-4/5 rounded-sm"
          aria-hidden="true"
        />
      </div>

      {/* Read button */}
      <div
        className="phantom-shimmer h-4 w-20 rounded-sm"
        aria-hidden="true"
      />
    </div>
  );
}

export function SkeletonList({ rows = 3 }: { rows?: number }): JSX.Element {
  return (
    <div
      role="status"
      aria-label="Loading list"
      className="space-y-6"
    >
      <style>{`
        @keyframes phantom-shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        .phantom-shimmer {
          background: linear-gradient(
            90deg,
            var(--color-edge-lit, #4a413a) 0%,
            var(--color-copper, #c87a41) 20%,
            var(--color-edge-lit, #4a413a) 40%,
            var(--color-edge-lit, #4a413a) 100%
          );
          background-size: 200% 100%;
          animation: phantom-shimmer 2s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .phantom-shimmer {
            animation: none;
            background: var(--color-edge-lit, #4a413a);
          }
        }
      `}</style>

      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div
            className="phantom-shimmer h-5 w-2/3 rounded-sm"
            aria-hidden="true"
          />
          <div
            className="phantom-shimmer h-4 w-full rounded-sm"
            aria-hidden="true"
          />
          <div
            className="phantom-shimmer h-4 w-5/6 rounded-sm"
            aria-hidden="true"
          />
        </div>
      ))}
    </div>
  );
}
