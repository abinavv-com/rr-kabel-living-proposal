import { Check } from "lucide-react";
import type { RoadmapPhase } from "@/content/types";

export function Roadmap({ phases }: { phases: RoadmapPhase[] }) {
  return (
    <section className="w-full">
      <div className="mb-8">
        <p className="eyebrow mb-2">What we propose</p>
        <h1 className="font-display text-3xl sm:text-4xl mb-3">The first 90 days</h1>
        <p className="text-sm text-graphite-soft">
          This is HMC&rsquo;s proposed shape for the engagement.{" "}
          <span className="eyebrow ml-1 inline-block rounded-full border border-stone px-2.5 py-1 align-middle">
            HMC point of view
          </span>
        </p>
      </div>

      <ol className="grid grid-cols-1 md:grid-cols-4 gap-4 list-none p-0 m-0 relative">
        {/* Vertical connector line on mobile */}
        <div
          className="absolute left-5 top-0 bottom-0 w-px bg-stone md:hidden"
          aria-hidden
        />

        {phases.map((phase, index) => (
          <li key={phase.id} className="relative md:flex md:flex-col">
            {/* Step number badge */}
            <div className="absolute left-0 top-5 z-10 w-10 h-10 rounded-full bg-signal text-ivory-raised flex items-center justify-center text-sm font-medium md:left-auto md:top-0 md:relative md:mb-4 md:w-8 md:h-8">
              {index + 1}
            </div>

            {/* Phase card */}
            <div className="surface p-5 ml-14 md:ml-0 md:flex-1">
              <p className="eyebrow mb-2">{phase.days}</p>
              <h3 className="font-display text-xl mb-2 text-graphite">{phase.title}</h3>
              <p className="text-graphite-soft mt-2 leading-relaxed text-sm mb-4">
                {phase.outcome}
              </p>

              <ul className="list-none p-0 m-0 space-y-2">
                {phase.activities.map((activity, idx) => (
                  <li key={idx} className="flex gap-2 items-start">
                    <Check size={14} aria-hidden="true" className="text-signal shrink-0 mt-1" />
                    <span className="text-sm text-graphite-soft">{activity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
