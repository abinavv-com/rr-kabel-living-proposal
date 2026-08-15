import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Copy, Mail } from "lucide-react";
import { proposal } from "@/content/proposal";
import { getChapter, getOpportunity } from "@/lib/proposal-query";
import { AppShell } from "@/components/app-shell";
import { ChapterCard } from "@/components/chapter-card";
import { ChapterView } from "@/components/chapter-view";
import { OpportunityMap } from "@/components/opportunity-map";
import { OpportunityDrawer } from "@/components/opportunity-drawer";
import { ProposalGuide } from "@/components/proposal-guide";
import { Roadmap } from "@/components/roadmap";

type Route =
  | { view: "home" }
  | { view: "chapter"; id: string }
  | { view: "opportunities" }
  | { view: "roadmap" };

function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, "");
  if (path.startsWith("chapter/")) return { view: "chapter", id: path.slice("chapter/".length) };
  if (path === "opportunities") return { view: "opportunities" };
  if (path === "roadmap") return { view: "roadmap" };
  return { view: "home" };
}

function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() =>
    parseHash(typeof window === "undefined" ? "" : window.location.hash),
  );
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

/** The chapter a note belongs to, so a related-note link has somewhere to land. */
function chapterIdForNote(noteId: string): string | undefined {
  return proposal.chapters.find((chapter) => chapter.noteIds.includes(noteId))?.id;
}

export function App() {
  const route = useHashRoute();
  const [openOpportunityId, setOpenOpportunityId] = useState<string | undefined>();
  const [guideOpen, setGuideOpen] = useState(false);
  const [pendingNoteId, setPendingNoteId] = useState<string | undefined>();

  const openNote = useCallback((noteId: string) => {
    const chapterId = chapterIdForNote(noteId);
    if (!chapterId) return;
    setPendingNoteId(noteId);
    window.location.hash = `#/chapter/${chapterId}`;
  }, []);

  // Scroll a deep-linked note into view once its chapter has rendered.
  useEffect(() => {
    if (!pendingNoteId || route.view !== "chapter") return;
    // Optional call: jsdom (and some older engines) do not implement scrollIntoView.
    document.getElementById(`note-${pendingNoteId}`)?.scrollIntoView?.({ block: "start" });
    setPendingNoteId(undefined);
  }, [pendingNoteId, route]);

  const activeId = route.view === "chapter" ? "home" : route.view;

  return (
    <AppShell
      recipient={proposal.recipient}
      activeId={activeId}
      onOpenGuide={() => setGuideOpen(true)}
    >
      {route.view === "home" && <Home />}

      {route.view === "chapter" &&
        (getChapter(route.id) ? (
          <ChapterView chapter={getChapter(route.id)!} onOpenNote={openNote} />
        ) : (
          <NotFound />
        ))}

      {route.view === "opportunities" && (
        <section className="space-y-6">
          <div>
            <p className="eyebrow">Where value sits</p>
            <h1 className="font-display text-3xl sm:text-4xl">Ten places to start</h1>
            <p className="mt-2 max-w-2xl leading-relaxed text-graphite-soft">
              Select any opportunity to see why it is worth doing now and what the first step
              would be.
            </p>
          </div>
          <OpportunityMap
            opportunities={proposal.opportunities}
            onSelect={setOpenOpportunityId}
          />
        </section>
      )}

      {route.view === "roadmap" && (
        <div className="space-y-8">
          <Roadmap phases={proposal.roadmap} />
          <Actions />
        </div>
      )}

      <OpportunityDrawer
        opportunity={openOpportunityId ? getOpportunity(openOpportunityId) : undefined}
        open={openOpportunityId !== undefined}
        onOpenChange={(open) => !open && setOpenOpportunityId(undefined)}
      />

      <ProposalGuide
        prompts={proposal.guidePrompts}
        open={guideOpen}
        onOpenChange={setGuideOpen}
        onOpenNote={openNote}
      />
    </AppShell>
  );
}

function Home() {
  return (
    <div className="space-y-8">
      <section>
        <h1 className="font-display text-4xl leading-[1.1] sm:text-6xl">{proposal.thesis}</h1>
      </section>

      <section aria-label="Chapters" className="grid gap-4 sm:grid-cols-2">
        {proposal.chapters.map((chapter) => (
          <ChapterCard key={chapter.id} chapter={chapter} href={`#/chapter/${chapter.id}`} />
        ))}
      </section>

      <Actions />
    </div>
  );
}

const MEETING_PROMPT =
  "We would like to walk through the RR Kabel living proposal with HMC and pick a first opportunity.";

function Actions() {
  const [copied, setCopied] = useState<"idle" | "ok" | "error">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(MEETING_PROMPT);
      setCopied("ok");
    } catch {
      setCopied("error");
    }
  };

  return (
    <section className="surface p-5" aria-label="Next steps">
      <p className="eyebrow">Take the next step</p>
      <div className="mt-3 flex flex-wrap gap-3">
        {proposal.proposalUrl && (
          <a
            href={proposal.proposalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-graphite px-4 text-sm text-ivory"
          >
            Open the full proposal
            <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
        <a
          href={proposal.contactUrl}
          className="inline-flex items-center gap-2 rounded-xl border border-stone px-4 text-sm hover:border-signal"
        >
          <Mail size={16} aria-hidden="true" />
          Talk to HMC
        </a>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-2 rounded-xl border border-stone px-4 text-sm hover:border-signal"
        >
          <Copy size={16} aria-hidden="true" />
          Copy meeting request
        </button>
      </div>
      <p role="status" className="mt-2 text-sm text-graphite-soft">
        {copied === "ok" && "Copied to clipboard."}
        {copied === "error" && "Could not copy — select and copy the text manually."}
      </p>
    </section>
  );
}

function NotFound() {
  return (
    <div className="surface p-6">
      <h1 className="font-display text-2xl">That chapter is not part of this proposal</h1>
      <a href="#/" className="mt-3 inline-flex text-signal">
        Back to the overview
      </a>
    </div>
  );
}
