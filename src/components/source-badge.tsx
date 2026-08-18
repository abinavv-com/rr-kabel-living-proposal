import type { Provenance } from "@/content/types";
import { ArrowUpRight } from "lucide-react";

export function SourceBadge({ provenance }: { provenance: Provenance }) {
  if (provenance.kind === "public") {
    return (
      <a
        href={provenance.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-chip font-mono uppercase text-sm text-ash transition-colors hover:text-copper"
      >
        {provenance.label}
        <ArrowUpRight size={12} />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  if (provenance.kind === "illustrative") {
    return (
      <span className="inline-chip border border-copper-deep font-mono uppercase text-sm text-copper">
        Illustrative
      </span>
    );
  }

  return (
    <span className="inline-chip border border-edge font-mono uppercase text-sm text-dim">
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
