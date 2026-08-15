import { describe, expect, it } from "vitest";
import { proposal } from "@/content/proposal";
import {
  answerProposalQuestion,
  getChapter,
  getOpportunity,
  getRelatedNotes,
  validateProposal,
  UNMATCHED_ANSWER,
} from "@/lib/proposal-query";

describe("content integrity", () => {
  it("passes validation", () => {
    expect(validateProposal(proposal)).toEqual([]);
  });

  it("seeds the promised shape", () => {
    expect(proposal.chapters).toHaveLength(4);
    expect(proposal.notes.length).toBeGreaterThanOrEqual(8);
    expect(proposal.opportunities).toHaveLength(10);
    expect(proposal.roadmap).toHaveLength(4);
    expect(new Set(proposal.opportunities.map((o) => o.theme)).size).toBe(5);
  });

  it("catches duplicate ids, broken links and bad provenance", () => {
    const broken = {
      ...proposal,
      chapters: [...proposal.chapters, proposal.chapters[0]],
      notes: proposal.notes.map((note, i) =>
        i === 0
          ? {
              ...note,
              relatedIds: ["does-not-exist"],
              provenance: [{ kind: "public" as const, label: "No url", url: "" }],
            }
          : note,
      ),
    };
    const errors = validateProposal(broken);
    expect(errors.some((e) => e.includes("duplicate"))).toBe(true);
    expect(errors.some((e) => e.includes("does-not-exist"))).toBe(true);
    expect(errors.some((e) => e.includes("url"))).toBe(true);
  });
});

describe("retrieval", () => {
  it("finds a chapter by id", () => {
    expect(getChapter("what-we-heard")?.title).toBe("What we heard");
    expect(getChapter("nope")).toBeUndefined();
  });

  it("finds an opportunity by id", () => {
    expect(getOpportunity("spec-to-reel-copilot")?.title).toBe("Spec-to-Reel Copilot");
    expect(getOpportunity("nope")).toBeUndefined();
  });

  it("resolves related notes", () => {
    expect(getRelatedNotes("rrise-context").map((note) => note.id)).toContain("opportunity-thesis");
    expect(getRelatedNotes("nope")).toEqual([]);
  });
});

describe("proposal guide", () => {
  it("matches a curated question exactly", () => {
    const answer = answerProposalQuestion("What can happen in 90 days?");
    expect(answer.status).toBe("matched");
    expect(answer.noteIds.length).toBeGreaterThan(0);
  });

  it("ignores case and punctuation", () => {
    expect(answerProposalQuestion("what can happen in 90 days").status).toBe("matched");
  });

  it("matches on keyword overlap", () => {
    expect(answerProposalQuestion("how would a 90 day pilot start").status).toBe("matched");
  });

  it("is transparent when it does not know", () => {
    expect(answerProposalQuestion("Tell me tomorrow's copper price")).toEqual({
      status: "unmatched",
      text: UNMATCHED_ANSWER,
      noteIds: [],
    });
    expect(UNMATCHED_ANSWER).toBe(
      "That is outside this prepared proposal. Explore the suggested chapters or discuss it with HMC.",
    );
  });

  it("does not match on a single weak keyword", () => {
    expect(answerProposalQuestion("days").status).toBe("unmatched");
  });
});
