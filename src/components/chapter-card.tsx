import type { Chapter } from "@/content/types";
import { ArrowRight } from "lucide-react";

export function ChapterCard({
  chapter,
  href,
}: {
  chapter: Chapter;
  href: string;
}) {
  return (
    <a
      href={href}
      className="surface flex flex-col w-full p-5 sm:p-6 transition-colors hover:border-signal"
    >
      <div>
        <span className="eyebrow">{chapter.index}</span>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl">
          {chapter.title}
        </h2>
        <p className="mt-2 text-graphite-soft leading-relaxed">
          {chapter.summary}
        </p>
      </div>
      <div className="mt-6 flex items-center gap-2 text-signal">
        <span>Read</span>
        <ArrowRight size={16} />
      </div>
    </a>
  );
}
