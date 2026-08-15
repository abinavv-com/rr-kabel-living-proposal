import type { Chapter } from "@/content/types";
import { getNotes, getRelatedNotes } from "@/lib/proposal-query";
import { Link2 } from "lucide-react";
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
    <div className="max-w-2xl space-y-6">
      <header>
        <span className="eyebrow">{chapter.index}</span>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl">
          {chapter.title}
        </h1>
        <p className="mt-3 leading-relaxed text-graphite-soft">
          {chapter.summary}
        </p>
      </header>

      {notes.map((note) => {
        const relatedNotes = getRelatedNotes(note.id);

        return (
          <article
            key={note.id}
            id={`note-${note.id}`}
            className="surface scroll-mt-24 p-5 sm:p-6"
          >
            <span className="eyebrow">{note.eyebrow}</span>
            <h2 className="mt-2 font-display text-xl sm:text-2xl">
              {note.title}
            </h2>

            <div className="prose-note">
              {note.body.map((paragraph, i) => (
                <p key={i} className="mt-3 leading-relaxed text-graphite-soft">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-6">
              <SourceBadges provenance={note.provenance} />
            </div>

            {relatedNotes.length > 0 && (
              <div className="mt-6">
                <h3 className="eyebrow">Related</h3>
                <ul className="mt-3 space-y-2">
                  {relatedNotes.map((relatedNote) => (
                    <li key={relatedNote.id}>
                      <button
                        type="button"
                        onClick={() => onOpenNote(relatedNote.id)}
                        className="inline-flex items-center gap-2 rounded-full border border-stone px-3 text-sm text-left transition-colors hover:border-signal hover:text-signal"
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
        );
      })}
    </div>
  );
}
