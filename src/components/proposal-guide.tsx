import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Reveal } from "@/components/reveal";
import type { GuideAnswer, GuidePrompt } from "@/content/types";
import { answerProposalQuestion, getNotes } from "@/lib/proposal-query";

export function ProposalGuide({
  prompts,
  open,
  onOpenChange,
  onOpenNote,
}: {
  prompts: GuidePrompt[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenNote: (noteId: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<GuideAnswer | null>(null);
  // ponytail: derived, not stored — the notes are a pure function of the answer.
  const referencedNotes = answer ? getNotes(answer.noteIds) : [];

  // Manage dialog open/close state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      // Guard for jsdom compatibility
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    } else {
      dialog.close();
      // Reset state when closing
      setQuery("");
      setAnswer(null);
    }
  }, [open]);

  // Wire dialog events to onOpenChange
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onOpenChange(false);
    const handleCancel = () => onOpenChange(false);

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", handleCancel);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", handleCancel);
    };
  }, [onOpenChange]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    setAnswer(answerProposalQuestion(trimmedQuery));
  };

  const handlePromptClick = (prompt: GuidePrompt) => {
    setQuery(prompt.question);
    setAnswer(answerProposalQuestion(prompt.question));
  };

  const handleNoteClick = (noteId: string) => {
    onOpenNote(noteId);
    onOpenChange(false);
  };

  const handleClear = () => {
    setQuery("");
    setAnswer(null);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Proposal guide"
      className="m-0 mt-auto md:m-auto w-full md:max-w-lg bg-pitch text-ivory border border-edge rounded-none md:rounded-none p-0 max-h-[85dvh] overflow-y-auto"
      style={{
        borderTop: `3px solid var(--color-copper)`,
      }}
    >
      {/* Header */}
      <div className="p-5 pb-4 border-b border-edge">
        <p className="eyebrow mb-2 text-copper">Proposal guide</p>
        <p className="text-sm text-dim mb-4">
          Answers come only from this prepared proposal.
        </p>
        <button
          type="button"
          aria-label="Close"
          onClick={() => onOpenChange(false)}
          className="absolute top-5 right-5 p-1 flex items-center justify-center text-dim hover:text-copper"
        >
          <X size={20} />
        </button>
      </div>

      {/* Search form */}
      <form onSubmit={handleSubmit} className="p-5 border-b border-edge">
        <label htmlFor="proposal-query" className="sr-only">
          Ask about this proposal
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              id="proposal-query"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about this proposal"
              className="w-full min-h-[44px] px-3 py-2 bg-ground border border-edge rounded-none text-sm text-ivory placeholder:text-dim focus:border-copper focus:outline-none"
            />
            <Search
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dim pointer-events-none"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-copper text-pitch rounded-none text-sm font-medium hover:bg-copper-lit min-h-[44px] flex items-center"
          >
            Ask
          </button>
        </div>
      </form>

      {/* Main content area */}
      <div className="p-5">
        {answer ? (
          <div className="space-y-6">
            {/* Answer display */}
            <div role="status" className="prose-note">
              <p className="text-base text-ivory leading-relaxed max-w-[60ch]">{answer.text}</p>
            </div>

            {/* Referenced notes section */}
            {answer.status === "matched" && referencedNotes.length > 0 && (
              <div>
                <p className="eyebrow mb-3">Referenced in this proposal</p>
                <ul className="list-none p-0 m-0 space-y-0 border-t border-edge">
                  {referencedNotes.map((note) => (
                    <li key={note.id}>
                      <button
                        type="button"
                        onClick={() => handleNoteClick(note.id)}
                        className="w-full border-b border-l-2 border-edge border-l-transparent px-4 py-3 text-left text-sm leading-relaxed text-ash transition-colors hover:border-l-copper hover:bg-raised hover:text-ivory"
                      >
                        {note.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Unmatched fallback suggestions */}
            {answer.status === "unmatched" && (
              <div>
                <p className="eyebrow mb-3 block">Try one of these</p>
                <ul className="list-none p-0 m-0 space-y-0 border-t border-edge">
                  {prompts.map((prompt, idx) => (
                    <li key={prompt.id}>
                      <Reveal
                        as="div"
                        variant="draw-in"
                        index={idx}
                        className="border-0"
                      >
                        <button
                          type="button"
                          onClick={() => handlePromptClick(prompt)}
                          className="w-full text-left px-4 py-3 border-b border-edge hover:bg-raised transition-colors text-sm text-ash hover:text-ivory"
                        >
                          {prompt.question}
                        </button>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Clear button */}
            <button
              type="button"
              onClick={handleClear}
              className="w-full px-3 py-2 text-sm text-dim hover:text-copper border-0 bg-transparent text-center font-mono uppercase tracking-wider"
            >
              Clear
            </button>
          </div>
        ) : (
          /* Suggestions visible before typing */
          <ul className="list-none p-0 m-0 space-y-0 border-t border-edge">
            {prompts.map((prompt, idx) => (
              <li key={prompt.id}>
                <Reveal
                  as="div"
                  variant="draw-in"
                  index={idx}
                  className="border-0"
                >
                  <button
                    type="button"
                    onClick={() => handlePromptClick(prompt)}
                    className="w-full text-left px-4 py-3 border-b border-edge hover:bg-raised transition-colors text-sm text-ash hover:text-ivory"
                  >
                    {prompt.question}
                  </button>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
