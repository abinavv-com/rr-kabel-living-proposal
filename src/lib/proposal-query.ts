import { proposal } from "@/content/proposal";
import type {
  Chapter,
  GuideAnswer,
  Note,
  Opportunity,
  ProposalContent,
} from "@/content/types";

export const UNMATCHED_ANSWER =
  "That is outside this prepared proposal. Explore the suggested chapters or discuss it with HMC.";

/** Minimum curated keywords a free-text question must hit before we answer. */
const KEYWORD_THRESHOLD = 2;

export function getChapter(id: string): Chapter | undefined {
  return proposal.chapters.find((chapter) => chapter.id === id);
}

export function getOpportunity(id: string): Opportunity | undefined {
  return proposal.opportunities.find((opportunity) => opportunity.id === id);
}

export function getNote(id: string): Note | undefined {
  return proposal.notes.find((note) => note.id === id);
}

export function getNotes(ids: string[]): Note[] {
  return ids.map(getNote).filter((note): note is Note => note !== undefined);
}

export function getRelatedNotes(noteId: string): Note[] {
  return getNotes(getNote(noteId)?.relatedIds ?? []);
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function answerProposalQuestion(query: string): GuideAnswer {
  const normalized = normalize(query);
  if (!normalized) return { status: "unmatched", text: UNMATCHED_ANSWER, noteIds: [] };

  const exact = proposal.guidePrompts.find((p) => normalize(p.question) === normalized);
  if (exact) return { status: "matched", text: exact.answer, noteIds: exact.noteIds };

  const words = new Set(normalized.split(" "));
  const scored = proposal.guidePrompts
    .map((prompt) => ({
      prompt,
      score: prompt.keywords.filter((keyword) => words.has(normalize(keyword))).length,
    }))
    .sort((a, b) => b.score - a.score);

  const best = scored[0];
  if (!best || best.score < KEYWORD_THRESHOLD) {
    return { status: "unmatched", text: UNMATCHED_ANSWER, noteIds: [] };
  }
  return { status: "matched", text: best.prompt.answer, noteIds: best.prompt.noteIds };
}

export function validateProposal(content: ProposalContent): string[] {
  const errors: string[] = [];

  const checkUnique = (kind: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) errors.push(`${kind}: duplicate id "${id}"`);
      seen.add(id);
    }
  };

  checkUnique("chapters", content.chapters.map((c) => c.id));
  checkUnique("notes", content.notes.map((n) => n.id));
  checkUnique("opportunities", content.opportunities.map((o) => o.id));
  checkUnique("roadmap", content.roadmap.map((p) => p.id));
  checkUnique("guidePrompts", content.guidePrompts.map((p) => p.id));

  const noteIds = new Set(content.notes.map((note) => note.id));
  const link = (from: string, ids: string[]) => {
    for (const id of ids) {
      if (!noteIds.has(id)) errors.push(`${from}: unknown note "${id}"`);
    }
  };
  for (const note of content.notes) link(`note ${note.id}`, note.relatedIds);
  for (const chapter of content.chapters) link(`chapter ${chapter.id}`, chapter.noteIds);
  for (const prompt of content.guidePrompts) link(`guide ${prompt.id}`, prompt.noteIds);

  const sourced = [
    ...content.notes.map((n) => [`note ${n.id}`, n.provenance] as const),
    ...content.opportunities.map((o) => [`opportunity ${o.id}`, o.provenance] as const),
  ];
  for (const [where, provenance] of sourced) {
    if (provenance.length === 0) errors.push(`${where}: missing provenance`);
    for (const entry of provenance) {
      if (entry.kind === "public" && !/^https:\/\//.test(entry.url)) {
        errors.push(`${where}: public provenance needs an https url`);
      }
      if (entry.kind === "illustrative" && entry.label !== "Illustrative") {
        errors.push(`${where}: illustrative provenance must be labelled "Illustrative"`);
      }
    }
  }

  return errors;
}
