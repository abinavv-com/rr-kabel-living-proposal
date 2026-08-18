import { useEffect, useRef, useState } from "react";
import type { Opportunity, ThemeId } from "@/content/types";
import { useReveal, prefersReducedMotion } from "@/lib/motion";
import { Reveal } from "@/components/reveal";

export const THEME_LABELS: Record<ThemeId, string> = {
  growth: "Growth",
  margin: "Margin",
  operations: "Operations",
  markets: "Markets",
  channel: "Channel",
};

const THEME_DOT: Record<ThemeId, string> = {
  growth: "bg-copper-lit",
  margin: "bg-copper",
  operations: "bg-ash",
  markets: "bg-dim",
  channel: "bg-copper-deep",
};

/** Evenly spaced around an ellipse, walked theme-by-theme so neighbours share a theme. */
const DESKTOP_POSITIONS: Record<string, { top: string; left: string }> = {
  "spec-to-reel-copilot": { top: "10%", left: "50%" },
  "tender-radar": { top: "18%", left: "72%" },
  "export-compliance-desk": { top: "38%", left: "86%" },
  "distributor-signal": { top: "62%", left: "86%" },
  "counter-answer": { top: "82%", left: "72%" },
  "line-yield-watch": { top: "90%", left: "50%" },
  "maintenance-foresight": { top: "82%", left: "28%" },
  "quality-dossier": { top: "62%", left: "14%" },
  "input-cost-lens": { top: "38%", left: "14%" },
  "sku-rationaliser": { top: "18%", left: "28%" },
};

/** Two columns at 360px, so a 9rem node never overflows or collides with its neighbour. */
const MOBILE_POSITIONS: Record<string, { top: string; left: string }> = {
  "spec-to-reel-copilot": { top: "8%", left: "27%" },
  "tender-radar": { top: "8%", left: "73%" },
  "sku-rationaliser": { top: "28%", left: "27%" },
  "export-compliance-desk": { top: "28%", left: "73%" },
  "input-cost-lens": { top: "48%", left: "27%" },
  "distributor-signal": { top: "48%", left: "73%" },
  "quality-dossier": { top: "68%", left: "27%" },
  "counter-answer": { top: "68%", left: "73%" },
  "maintenance-foresight": { top: "88%", left: "27%" },
  "line-yield-watch": { top: "88%", left: "73%" },
};

export function OpportunityMap({
  opportunities,
  onSelect,
}: {
  opportunities: Opportunity[];
  onSelect: (id: string) => void;
}) {
  const [isDesktop, setIsDesktop] = useState(false);
  const [mounted, setMounted] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const { ref: constellationRef, shown: constellationShown } = useReveal<HTMLDivElement>();
  const reduced = prefersReducedMotion();

  useEffect(() => {
    setMounted(true);

    // Guard for jsdom safety
    if (typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia("(min-width: 768px)");
    setIsDesktop(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const positions = isDesktop ? DESKTOP_POSITIONS : MOBILE_POSITIONS;

  // Group opportunities by theme
  const themes: ThemeId[] = ["growth", "margin", "operations", "markets", "channel"];
  const opportunitiesByTheme: Record<ThemeId, Opportunity[]> = {} as Record<ThemeId, Opportunity[]>;

  for (const theme of themes) {
    opportunitiesByTheme[theme] = opportunities.filter((o) => o.theme === theme);
  }

  return (
    <div className="w-full space-y-8">
      {/* Constellation. Decorative: the grouped list below is the accessible path to the
          same data, so this layer is hidden from AT rather than announcing every title twice. */}
      <div
        ref={constellationRef}
        aria-hidden="true"
        className="relative min-h-[420px] overflow-hidden md:min-h-[520px]"
      >
        {/* SVG lines from center to nodes with drawing animation */}
        <svg
          ref={svgRef}
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Center hub glow */}
          <defs>
            <radialGradient id="hub-glow" cx="50%" cy="50%">
              <stop offset="0%" stopColor="var(--color-copper)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--color-copper)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="2" fill="url(#hub-glow)" />

          {mounted &&
            opportunities.map((opp, index) => {
              const pos = positions[opp.id];
              if (!pos) return null;

              const topVal = parseFloat(pos.top);
              const leftVal = parseFloat(pos.left);

              return (
                <line
                  key={`line-${opp.id}`}
                  x1="50"
                  y1="50"
                  x2={leftVal}
                  y2={topVal}
                  stroke="var(--color-copper)"
                  strokeWidth="0.4"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={reduced || constellationShown ? 0 : 1}
                  style={{
                    transition: `stroke-dashoffset 1.2s var(--ease-draw) ${index * 70}ms`,
                  }}
                  opacity="0.35"
                />
              );
            })}
        </svg>

        {/* Node buttons with staggered reveal */}
        {mounted &&
          opportunities.map((opp, index) => {
            const pos = positions[opp.id];
            if (!pos) return null;

            return (
              <button
                key={opp.id}
                type="button"
                tabIndex={-1}
                onClick={() => onSelect(opp.id)}
                className="draw-in absolute flex max-w-[9rem] -translate-x-1/2 -translate-y-1/2 items-start gap-2 border border-edge bg-raised/80 px-3 py-2 text-left text-xs leading-snug text-ivory backdrop-blur hover:border-copper sm:text-sm"
                data-shown={constellationShown}
                style={{
                  top: pos.top,
                  left: pos.left,
                  "--reveal-delay": `${index * 70 + 1200}ms`,
                } as React.CSSProperties}
              >
                <span
                  className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${THEME_DOT[opp.theme]}`}
                />
                <span className="font-mono">{opp.title}</span>
              </button>
            );
          })}
      </div>

      {/* Editorial index list grouped by theme */}
      <div className="space-y-6">
        {Object.entries(opportunitiesByTheme).map(([themeId, opps], sectionIndex) => {
          if (opps.length === 0) return null;

          return (
            <section key={themeId}>
              <h3 className="eyebrow mb-3 flex items-center gap-2 text-copper">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${THEME_DOT[themeId as ThemeId]}`}
                  aria-hidden="true"
                />
                {THEME_LABELS[themeId as ThemeId]}
              </h3>
              <ul className="space-y-0 divide-y divide-edge border-t border-edge">
                {opps.map((opp, itemIndex) => (
                  <Reveal
                    key={opp.id}
                    as="li"
                    index={sectionIndex * 10 + itemIndex}
                    className=""
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(opp.id)}
                      className="group w-full border-l-2 border-l-transparent px-4 py-4 text-left transition-colors hover:border-l-copper hover:bg-raised/40"
                    >
                      <div className="font-display text-xl text-ivory transition-colors group-hover:text-copper">
                        {opp.title}
                      </div>
                      <p className="mt-2 max-w-[62ch] text-sm text-ash">{opp.summary}</p>
                    </button>
                  </Reveal>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
