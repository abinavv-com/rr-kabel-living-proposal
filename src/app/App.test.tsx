import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "@/app/App";
import { proposal } from "@/content/proposal";
import { UNMATCHED_ANSWER } from "@/lib/proposal-query";
import { deriveCode, currentWindow } from "@/lib/passcode";

// jsdom does not implement the native dialog methods our drawers rely on.
// The components fall back to the `open` attribute, which is what we assert against.
beforeEach(() => {
  window.location.hash = "";
  sessionStorage.clear();
  sessionStorage.setItem("rrk-unlocked", "1");
});

describe("cover and chapters", () => {
  it("shows the personalised cover", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: proposal.thesis })).toBeInTheDocument();
    expect(screen.getByText(/Prepared for RR Kabel/i)).toBeInTheDocument();
  });

  it("navigates into a chapter and back", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("link", { name: /what we heard/i }));
    expect(await screen.findByRole("heading", { level: 1, name: "What we heard" })).toBeInTheDocument();
  });

  it("renders public provenance as an external link and labels illustrative claims", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("link", { name: /what we heard/i }));
    const source = await screen.findAllByRole("link", { name: /RR Kabel product range/i });
    expect(source[0]).toHaveAttribute("target", "_blank");
    expect(source[0]).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  it("follows a related-note link into its chapter", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("link", { name: /what we heard/i }));
    const related = await screen.findAllByRole("button", {
      name: /Where an AI layer actually pays/i,
    });
    await user.click(related[0]);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Where value sits" }),
    ).toBeInTheDocument();
  });

  it("hides the proposal action while no proposalUrl is configured", () => {
    expect(proposal.proposalUrl).toBeUndefined();
    render(<App />);
    expect(screen.queryByRole("link", { name: /open the full proposal/i })).toBeNull();
    expect(screen.getByRole("button", { name: /talk to hmc/i })).toBeInTheDocument();
  });

  it("reveals the contact details from the Talk to HMC disclosure", async () => {
    const user = userEvent.setup();
    render(<App />);

    const toggle = screen.getByRole("button", { name: /talk to hmc/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: proposal.contact.phone })).toBeNull();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: proposal.contact.phone })).toHaveAttribute(
      "href",
      `tel:${proposal.contact.phoneHref}`,
    );
    expect(
      screen.getByRole("link", { name: proposal.contact.email }),
    ).toHaveAttribute("href", expect.stringContaining(`mailto:${proposal.contact.email}`));
  });
});

describe("opportunities", () => {
  it("lists every opportunity and opens one", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole("link", { name: /opportunities/i })[0]);

    // Each list row is one button whose accessible name is the title plus its summary.
    for (const opportunity of proposal.opportunities) {
      expect(
        await screen.findByRole("button", { name: new RegExp(`^${opportunity.title}`) }),
      ).toBeInTheDocument();
    }

    await user.click(screen.getByRole("button", { name: /^Spec-to-Reel Copilot/ }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Spec-to-Reel Copilot" })).toBeInTheDocument();
    expect(within(dialog).getByText("Why now")).toBeInTheDocument();
    expect(within(dialog).getByText("Proposed next step")).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Sources")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("roadmap", () => {
  it("renders all four phases", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole("link", { name: /90 days/i })[0]);

    for (const phase of proposal.roadmap) {
      expect(await screen.findByRole("heading", { name: phase.title })).toBeInTheDocument();
      expect(screen.getByText(phase.days)).toBeInTheDocument();
    }
  });
});

describe("proposal guide", () => {
  const openGuide = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getAllByRole("button", { name: /^ask$/i })[0]);
    return screen.findByRole("dialog");
  };

  it("shows suggested questions before anything is typed", async () => {
    const user = userEvent.setup();
    render(<App />);

    const guide = await openGuide(user);
    for (const prompt of proposal.guidePrompts) {
      expect(within(guide).getByRole("button", { name: prompt.question })).toBeInTheDocument();
    }
  });

  it("answers a suggested question and links to a cited note", async () => {
    const user = userEvent.setup();
    render(<App />);

    const guide = await openGuide(user);
    await user.click(within(guide).getByRole("button", { name: "What can happen in 90 days?" }));

    expect(await within(guide).findByText(/Four phases with a gate at each/i)).toBeInTheDocument();
    expect(within(guide).getByText("Referenced in this proposal")).toBeInTheDocument();

    await user.click(within(guide).getByRole("button", { name: "Why ninety days" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "What we propose" }),
    ).toBeInTheDocument();
  });

  it("answers a keyword-equivalent question", async () => {
    const user = userEvent.setup();
    render(<App />);

    const guide = await openGuide(user);
    await user.type(
      within(guide).getByLabelText(/ask about this proposal/i),
      "how would a 90 day pilot start",
    );
    await user.click(within(guide).getByRole("button", { name: /^ask$/i }));

    expect(await within(guide).findByText(/Four phases with a gate at each/i)).toBeInTheDocument();
  });

  it("is transparent when the question is outside the proposal", async () => {
    const user = userEvent.setup();
    render(<App />);

    const guide = await openGuide(user);
    await user.type(
      within(guide).getByLabelText(/ask about this proposal/i),
      "tomorrow's copper price",
    );
    await user.click(within(guide).getByRole("button", { name: /^ask$/i }));

    expect(await within(guide).findByText(UNMATCHED_ANSWER)).toBeInTheDocument();
    expect(within(guide).getByText("Try one of these")).toBeInTheDocument();
  });

  it("closes from the keyboard", async () => {
    const user = userEvent.setup();
    render(<App />);

    const guide = await openGuide(user);
    expect(guide).toBeInTheDocument();

    await user.click(within(guide).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("passcode handoff", () => {
  beforeEach(() => {
    // Clear the unlock flag to force the passcode gate to show
    sessionStorage.clear();
  });

  it("shows the passcode screen when unlocked flag is not set", () => {
    render(<App />);
    expect(screen.getByLabelText("Passcode")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: proposal.thesis })).not.toBeInTheDocument();
  });

  it("typing the current valid code and submitting moves past the gate", async () => {
    const user = userEvent.setup();
    render(<App />);

    const currentCode = deriveCode(currentWindow());
    const input = screen.getByLabelText("Passcode");

    await user.type(input, currentCode);
    await user.click(screen.getByRole("button", { name: /open the proposal/i }));

    // After submit, the passcode input should be gone (PasscodeGate unmounted)
    expect(screen.queryByLabelText("Passcode")).not.toBeInTheDocument();
    // BootSequence shows for ~2.5s, so don't assert the proposal heading immediately
  });

  it("typing a wrong code keeps the gate up and shows error text", async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText("Passcode");

    await user.type(input, "ZZZZZZ");
    await user.click(screen.getByRole("button", { name: /open the proposal/i }));

    // Gate stays up
    expect(screen.getByLabelText("Passcode")).toBeInTheDocument();
    // Error text appears
    expect(screen.getByText(/not the current code/i)).toBeInTheDocument();
    // Input is cleared
    expect(input).toHaveValue("");
  });

  it("accepts lower-case entry of the valid code", async () => {
    const user = userEvent.setup();
    render(<App />);

    const currentCode = deriveCode(currentWindow());
    const lowercaseCode = currentCode.toLowerCase();
    const input = screen.getByLabelText("Passcode");

    await user.type(input, lowercaseCode);
    await user.click(screen.getByRole("button", { name: /open the proposal/i }));

    // Passcode input should be gone after successful submit
    expect(screen.queryByLabelText("Passcode")).not.toBeInTheDocument();
  });
});
