import type { Chapter } from "@/content/types";
import { getNotes, getRelatedNotes } from "@/lib/proposal-query";
import { Link2 } from "lucide-react";
import { Reveal, WipeHeading } from "./reveal";
import { SourceBadges } from "./source-badge";

export function ChapterView({
  chapter,
  onOpenNote,
}: {
  chapter: Chapter;
  onOpenNote: (noteId: string) => void;
}) {
  const notes = getNotes(chapter.noteIds);

  return (
    <div className="max-w-2xl space-y-12">
      <header>
        <span className="eyebrow text-copper">{chapter.index}</span>
        <WipeHeading lines={[chapter.title]} className="mt-3 font-display text-4xl sm:text-6xl" />
        <p className="mt-6 text-ash leading-relaxed text-lg">
          {chapter.summary}
        </p>
      </header>

      {notes.map((note, noteIndex) => {
        const relatedNotes = getRelatedNotes(note.id);

        return (
          <Reveal key={note.id} variant="draw-in" index={noteIndex} className="">
            <article
              id={`note-${note.id}`}
              className="scroll-mt-24 border-t border-edge pt-8"
            >
              <span className="eyebrow">{note.eyebrow}</span>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl text-ivory">
                {note.title}
              </h2>

              <div className="prose-note mt-6">
                {note.body.map((paragraph, i) => (
                  <p key={i} className="mt-4 leading-relaxed text-ash max-w-[62ch]">
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="mt-8">
                <SourceBadges provenance={note.provenance} />
              </div>

              {relatedNotes.length > 0 && (
                <div className="mt-8">
                  <span className="eyebrow">Related</span>
                  <ul className="mt-4 flex flex-wrap gap-4">
                    {relatedNotes.map((relatedNote) => (
                      <li key={relatedNote.id}>
                        <button
                          type="button"
                          onClick={() => onOpenNote(relatedNote.id)}
                          className="inline-flex items-center gap-2 font-mono uppercase text-sm text-ash transition-colors hover:text-copper"
                        >
                          <Link2 size={14} aria-hidden="true" className="shrink-0" />
                          {relatedNote.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
