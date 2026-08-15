import type { Provenance } from "@/content/types";
import { ArrowUpRight } from "lucide-react";

export function SourceBadge({ provenance }: { provenance: Provenance }) {
  if (provenance.kind === "public") {
    return (
      <a
        href={provenance.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-0 gap-1 rounded-full border border-stone px-2.5 py-1 text-sm text-graphite-soft transition-colors hover:text-signal"
      >
        {provenance.label}
        <ArrowUpRight size={12} />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  if (provenance.kind === "illustrative") {
    return (
      <span className="inline-flex rounded-full bg-signal-soft px-2.5 py-1 text-sm text-signal">
        Illustrative
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-full border border-stone px-2.5 py-1 text-sm text-muted">
      HMC point of view
    </span>
  );
}

export function SourceBadges({
  provenance,
}: {
  provenance: Provenance[];
}) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Sources">
      {provenance.map((p, i) => (
        <li key={i}>
          <SourceBadge provenance={p} />
        </li>
      ))}
    </ul>
  );
}
