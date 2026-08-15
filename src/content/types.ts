export type ThemeId = "growth" | "margin" | "operations" | "markets" | "channel";

export type Provenance =
  | { kind: "public"; label: string; url: string }
  | { kind: "illustrative"; label: "Illustrative" }
  | { kind: "proposal"; label: "HMC point of view" };

export interface Note {
  id: string;
  title: string;
  eyebrow: string;
  body: string[];
  relatedIds: string[];
  provenance: Provenance[];
}

export interface Chapter {
  id: string;
  index: string;
  title: string;
  summary: string;
  noteIds: string[];
}

export interface Opportunity {
  id: string;
  title: string;
  theme: ThemeId;
  summary: string;
  whyNow: string;
  nextStep: string;
  provenance: Provenance[];
}

export interface RoadmapPhase {
  id: string;
  days: string;
  title: string;
  outcome: string;
  activities: string[];
}

export interface GuidePrompt {
  id: string;
  question: string;
  keywords: string[];
  answer: string;
  noteIds: string[];
}

export interface ProposalContent {
  recipient: string;
  thesis: string;
  chapters: Chapter[];
  notes: Note[];
  opportunities: Opportunity[];
  roadmap: RoadmapPhase[];
  guidePrompts: GuidePrompt[];
  proposalUrl?: string;
  contactUrl: string;
}

export interface GuideAnswer {
  status: "matched" | "unmatched";
  text: string;
  noteIds: string[];
}
