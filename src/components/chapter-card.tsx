import type { Chapter } from "@/content/types";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./reveal";

export function ChapterCard({
  chapter,
  href,
  index = 0,
}: {
  chapter: Chapter;
  href: string;
  index?: number;
}) {
  return (
    <a
      href={href}
      className="group block border-t border-edge py-8 sm:py-10 transition-colors hover:border-copper"
    >
      <Reveal variant="draw-in" index={index} className="">
        <div>
          <span className="eyebrow text-copper">{chapter.index}</span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl text-ivory transition-colors group-hover:text-copper">
            {chapter.title}
          </h2>
          <p className="mt-4 text-ash leading-relaxed max-w-[62ch]">
            {chapter.summary}
          </p>
        </div>
        <div className="mt-8 flex items-center gap-2 font-mono uppercase text-sm text-ash transition-colors group-hover:text-copper">
          <span>Read</span>
          <ArrowRight size={16} />
        </div>
      </Reveal>
    </a>
  );
}
