import { useEffect, useState } from "react";
import type { Opportunity, ThemeId } from "@/content/types";

export const THEME_LABELS: Record<ThemeId, string> = {
  growth: "Growth",
  margin: "Margin",
  operations: "Operations",
  markets: "Markets",
  channel: "Channel",
};

const THEME_DOT: Record<ThemeId, string> = {
  growth: "bg-signal",
  margin: "bg-graphite",
  operations: "bg-graphite-soft",
  markets: "bg-muted",
  channel: "bg-stone",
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
        aria-hidden="true"
        className="relative min-h-[420px] overflow-hidden md:min-h-[520px]"
      >
        {/* SVG lines from center to nodes */}
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {mounted &&
            opportunities.map((opp) => {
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
                  stroke="currentColor"
                  strokeWidth="0.4"
                  className="text-graphite-soft opacity-30"
                />
              );
            })}
        </svg>

        {/* Node buttons */}
        {mounted &&
          opportunities.map((opp) => {
            const pos = positions[opp.id];
            if (!pos) return null;

            return (
              <button
                key={opp.id}
                type="button"
                tabIndex={-1}
                onClick={() => onSelect(opp.id)}
                className="absolute flex max-w-[9rem] -translate-x-1/2 -translate-y-1/2 items-start gap-2 rounded-full border border-stone bg-ivory-raised px-3 py-2 text-left text-xs leading-snug hover:border-signal sm:text-sm"
                style={{ top: pos.top, left: pos.left }}
              >
                <span
                  className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${THEME_DOT[opp.theme]}`}
                />
                {opp.title}
              </button>
            );
          })}
      </div>

      {/* List fallback grouped by theme */}
      <div className="space-y-6">
        {Object.entries(opportunitiesByTheme).map(([themeId, opps]) => {
          if (opps.length === 0) return null;

          return (
            <section key={themeId}>
              <h3 className="eyebrow mb-3 flex items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${THEME_DOT[themeId as ThemeId]}`}
                  aria-hidden="true"
                />
                {THEME_LABELS[themeId as ThemeId]}
              </h3>
              <ul className="space-y-2">
                {opps.map((opp) => (
                  <li key={opp.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(opp.id)}
                      className="surface w-full text-left p-4 border-stone hover:border-signal"
                    >
                      <div className="font-medium">{opp.title}</div>
                      <p className="text-graphite-soft text-sm mt-1">
                        {opp.summary}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
