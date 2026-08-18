import { Check } from "lucide-react";
import { Reveal, WipeHeading } from "@/components/reveal";
import type { RoadmapPhase } from "@/content/types";

export function Roadmap({ phases }: { phases: RoadmapPhase[] }) {
  return (
    <section className="w-full">
      <div className="mb-8">
        <p className="eyebrow mb-2">What we propose</p>
        <WipeHeading
          lines={["The first 90 days"]}
          className="font-display text-4xl sm:text-6xl mb-3"
        />
        <p className="text-sm text-ivory">
          This is HMC&rsquo;s proposed shape for the engagement.{" "}
          <span className="eyebrow inline-block border border-edge px-2 py-1 align-middle text-dim">
            HMC point of view
          </span>
        </p>
      </div>

      <ol className="relative m-0 grid list-none grid-cols-1 gap-0 p-0 md:grid-cols-4 md:gap-6">
        {/* The drawn line: down the left on mobile, across the top on desktop.
            Two elements rather than one, because the axis and origin both change. */}
        <Reveal
          as="div"
          variant="draw-rule-v"
          className="absolute bottom-0 left-[7px] top-0 w-px bg-copper/60 md:hidden"
        />
        <Reveal
          as="div"
          variant="draw-rule"
          className="absolute left-0 top-3 hidden h-px w-full origin-left bg-copper/60 md:block"
        />

        {phases.map((phase, index) => (
          <Reveal
            key={phase.id}
            as="li"
            variant="draw-in"
            index={index + 1}
            className="relative pb-12 md:flex md:flex-col md:pb-0 md:pt-8"
          >
            {/* The node where this phase meets the drawn line. */}
            <span
              aria-hidden="true"
              className="absolute left-1 top-1.5 h-2.5 w-2.5 rounded-full bg-copper md:left-0 md:top-[-4px]"
              style={{ boxShadow: "0 0 10px 2px rgb(200 122 65 / 0.45)" }}
            />

            <div className="ml-10 md:ml-0 md:flex-1">
              <p className="eyebrow text-copper">{phase.days}</p>
              <h3 className="mt-3 font-display text-2xl text-ivory sm:text-3xl">
                {phase.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ash">{phase.outcome}</p>

              <ul className="m-0 mt-5 list-none space-y-2 p-0">
                {phase.activities.map((activity) => (
                  <li key={activity} className="flex items-start gap-2">
                    <Check size={13} aria-hidden="true" className="mt-1 shrink-0 text-copper" />
                    <span className="text-sm text-ash">{activity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
