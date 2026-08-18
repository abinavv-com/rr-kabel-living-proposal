import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, Mail, Phone } from "lucide-react";
import { proposal } from "@/content/proposal";
import { getChapter, getOpportunity } from "@/lib/proposal-query";
import { AppShell } from "@/components/app-shell";
import { Spine } from "@/components/spine";
import { Ignition } from "@/components/ignition";
import {
  DesktopGate,
  gateAlreadyDismissed,
  rememberGateDismissed,
  useIsDesktop,
} from "@/components/desktop-gate";
import { PasscodeGate, alreadyUnlocked, rememberUnlocked } from "@/components/passcode-gate";
import { BootSequence } from "@/components/boot-sequence";
import { Reveal, WipeHeading } from "@/components/reveal";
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

  // This proposal is made for a phone and delivered by QR, so a desktop visitor is
  // handed the code instead — with an explicit way through if they cannot scan.
  // Dismissal survives reloads and deep links for the rest of the tab — being handed
  // the QR plate again after choosing "continue on this screen" reads as a bug.
  const isDesktop = useIsDesktop();
  const [gateDismissed, setGateDismissed] = useState(gateAlreadyDismissed);

  // The handoff: the laptop shows a code beside the QR, the phone asks for it.
  // Both are seeded from session storage so a reload or a deep link does not send
  // the reader back to the beginning. Every hook is declared before the early
  // returns below, so the hook order never changes between renders.
  const [unlocked, setUnlocked] = useState(alreadyUnlocked);
  const [booted, setBooted] = useState(alreadyUnlocked);

  if (isDesktop && !gateDismissed) {
    return (
      <DesktopGate
        onDismiss={() => {
          // Someone reading on the laptop already has the code in front of them;
          // making them type it into the same screen would be theatre.
          rememberGateDismissed();
          rememberUnlocked();
          setGateDismissed(true);
          setUnlocked(true);
          setBooted(true);
        }}
      />
    );
  }

  if (!unlocked) {
    return <PasscodeGate onUnlock={() => setUnlocked(true)} />;
  }

  if (!booted) {
    return <BootSequence onDone={() => setBooted(true)} />;
  }

  return (
    <AppShell
      recipient={proposal.recipient}
      activeId={activeId}
      onOpenGuide={() => setGuideOpen(true)}
    >
      <Ignition recipient={proposal.recipient} />
      <Spine />
      {route.view === "home" && <Home />}

      {route.view === "chapter" &&
        (getChapter(route.id) ? (
          <ChapterView chapter={getChapter(route.id)!} onOpenNote={openNote} />
        ) : (
          <NotFound />
        ))}

      {route.view === "opportunities" && (
        <section className="space-y-10">
          <div>
            <p className="eyebrow text-copper">Where value sits</p>
            <WipeHeading
              lines={["Ten places to start"]}
              className="mt-3 font-display text-4xl sm:text-6xl"
            />
            <Reveal index={1}>
              <p className="mt-5 max-w-xl leading-relaxed text-ash">
                Select any opportunity to see why it is worth doing now and what the first
                step would be.
              </p>
            </Reveal>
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

/* The cover is a title card, not a hero. Trailing spaces keep the accessible name
   of the split heading identical to `proposal.thesis`. */
const THESIS_LINES = ["A living proposal ", "for what comes next."];

function Home() {
  return (
    <div>
      <section className="flex min-h-[78dvh] flex-col justify-center">
        <Reveal variant="draw-rule" className="rule mb-8 max-w-24 bg-copper" />

        <WipeHeading
          lines={THESIS_LINES}
          className="font-display text-[2.75rem] leading-[0.98] sm:text-7xl md:text-8xl"
        />

        <Reveal index={3} className="mt-10 max-w-md">
          <p className="text-ash leading-relaxed">
            Four chapters, ten opportunities, and a ninety-day path — built as working
            software rather than sent as an attachment.
          </p>
        </Reveal>

        <Reveal index={4} className="mt-12 flex items-center gap-3 text-dim">
          <ArrowDown size={14} aria-hidden="true" className="animate-pulse" />
          <span className="eyebrow">Scroll</span>
        </Reveal>
      </section>

      <section aria-label="Chapters" className="mt-8">
        {proposal.chapters.map((chapter, i) => (
          <ChapterCard
            key={chapter.id}
            chapter={chapter}
            href={`#/chapter/${chapter.id}`}
            index={i}
          />
        ))}
      </section>

      <div className="mt-16">
        <Actions />
      </div>
    </div>
  );
}

function Actions() {
  const [showContact, setShowContact] = useState(false);
  const { contact } = proposal;

  return (
    <section aria-label="Next steps" className="border-t border-edge pt-8">
      <Reveal>
        <p className="eyebrow text-copper">Take the next step</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {proposal.proposalUrl && (
            <a
              href={proposal.proposalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-copper px-5 text-sm text-pitch transition-colors hover:bg-copper-lit"
            >
              Open the full proposal
              <ArrowUpRight size={16} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => setShowContact((open) => !open)}
            aria-expanded={showContact}
            aria-controls="contact-details"
            className="inline-flex items-center gap-2 bg-copper px-5 text-sm text-pitch transition-colors hover:bg-copper-lit"
          >
            <Mail size={16} aria-hidden="true" />
            Talk to HMC
          </button>
        </div>

        {showContact && (
          <div id="contact-details" className="mt-6 border-l-2 border-copper pl-5">
            <p className="eyebrow text-copper">{contact.role}</p>
            <p className="mt-2 font-display text-2xl text-ivory">{contact.name}</p>

            <div className="mt-4 flex flex-col gap-1">
              <a
                href={`tel:${contact.phoneHref}`}
                className="inline-flex w-fit items-center gap-3 font-mono text-lg text-ivory transition-colors hover:text-copper"
              >
                <Phone size={16} aria-hidden="true" className="shrink-0 text-copper" />
                {contact.phone}
              </a>
              <a
                href={`mailto:${contact.email}?subject=RR%20Kabel%20%C3%97%20HMC`}
                className="inline-flex w-fit items-center gap-3 break-all font-mono text-sm text-ivory transition-colors hover:text-copper"
              >
                <Mail size={16} aria-hidden="true" className="shrink-0 text-copper" />
                {contact.email}
              </a>
            </div>
          </div>
        )}
      </Reveal>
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
