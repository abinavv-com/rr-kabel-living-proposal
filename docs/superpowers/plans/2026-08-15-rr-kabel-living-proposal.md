# RR Kabel Living Proposal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a polished mobile-first, QR-accessible digital proposal for RR Kabel's promoters with linked proposal notes, an opportunity constellation, and a deterministic grounded proposal guide.

**Architecture:** A static Vite + React + TypeScript application holds all proposal content in one typed data module. Feature components consume that module through pure query functions; responsive shadcn/ui primitives provide accessible drawers, dialogs, command search, cards, badges, and navigation. Vitest covers content retrieval and component behavior, while Playwright verifies the complete mobile and desktop journeys.

**Tech Stack:** Vite, React, TypeScript, Tailwind CSS, shadcn/ui (Radix variant), Lucide React, Vitest, Testing Library, Playwright, `qrcode`

## Global Constraints

- Primary target is 360–430 px wide mobile browsers; secondary target is tablet and desktop.
- The deployed application must be static-host compatible and every route/view must survive direct refresh.
- Version one requires no API key and must not simulate access to live RR Kabel systems.
- Public company facts must link to sources; every synthetic or projected claim must be labelled `Illustrative`.
- Use the existing RR Kabel logo asset without redrawing or altering the mark.
- Respect `prefers-reduced-motion`, provide visible keyboard focus, and keep practical touch targets at least 44 px.
- No live ERP, CRM, MES, RR Connect, authentication, heavy 3D, or ungrounded generative chat.
- Keep editable proposal copy in one typed module; components must not embed proposal-specific body copy.

## File Structure

```text
src/
  app/App.tsx                    # Routes view state and composes the shell
  app/App.test.tsx               # Principal user-journey component tests
  components/app-shell.tsx       # Header, desktop rail, mobile command dock
  components/chapter-card.tsx    # Reusable proposal chapter summary
  components/chapter-view.tsx    # Linked-note reading surface
  components/opportunity-map.tsx # Accessible SVG constellation and list fallback
  components/opportunity-drawer.tsx # Responsive opportunity detail
  components/proposal-guide.tsx  # Command search, suggested questions, answers
  components/roadmap.tsx         # 90-day phased path
  components/source-badge.tsx    # Provenance labels and links
  components/ui/*                # shadcn/ui-owned primitives
  content/proposal.ts             # All editable RR Kabel proposal content
  content/types.ts                # Shared proposal domain types
  lib/proposal-query.ts           # Pure note, graph, and answer retrieval functions
  lib/proposal-query.test.ts      # Unit tests for retrieval and validation
  styles/globals.css              # Visual tokens, typography, motion, layout
  test/setup.ts                   # Testing Library setup
  main.tsx                        # React entry
e2e/living-proposal.spec.ts       # Playwright mobile/desktop smoke journey
public/rr-kabel-logo.png          # Supplied logo copied unchanged
scripts/generate-qr.mjs           # URL-to-SVG/PNG QR generator
scripts/verify-content.mjs        # Content/provenance build-time check
README.md                         # Run, edit, deploy, and regenerate QR
verification-report.md            # Commands, outputs, limitations
```

---

### Task 1: Typed proposal core and validated content

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `index.html`
- Create: `src/content/types.ts`, `src/content/proposal.ts`
- Create: `src/lib/proposal-query.ts`, `src/lib/proposal-query.test.ts`
- Create: `src/test/setup.ts`
- Copy unchanged: `public/rr-kabel-logo.png` from `D:/HMC work/RR_Kabel_ideas/prototypes/assets/rr-kabel-logo.png`

**Interfaces:**
- Produces: `proposal: ProposalContent`
- Produces: `getChapter(id: string): Chapter | undefined`
- Produces: `getOpportunity(id: string): Opportunity | undefined`
- Produces: `getRelatedNotes(noteId: string): Note[]`
- Produces: `answerProposalQuestion(query: string): GuideAnswer`
- Produces: `validateProposal(content: ProposalContent): string[]`

- [ ] **Step 1: Scaffold Vite React TypeScript and install test/runtime dependencies**

Run:

```powershell
npm create vite@latest . -- --template react-ts
npm install lucide-react qrcode
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @playwright/test
```

Expected: `npm install` exits 0 and the repository retains `docs/` and `.gitignore`.

- [ ] **Step 2: Define exact content types**

Create `src/content/types.ts` with discriminated provenance and stable IDs:

```ts
export type ThemeId = "growth" | "margin" | "operations" | "markets" | "channel";
export type Provenance =
  | { kind: "public"; label: string; url: string }
  | { kind: "illustrative"; label: "Illustrative" }
  | { kind: "proposal"; label: "HMC point of view" };
export interface Note { id: string; title: string; eyebrow: string; body: string[]; relatedIds: string[]; provenance: Provenance[] }
export interface Chapter { id: string; index: string; title: string; summary: string; noteIds: string[] }
export interface Opportunity { id: string; title: string; theme: ThemeId; summary: string; whyNow: string; nextStep: string; provenance: Provenance[] }
export interface RoadmapPhase { id: string; days: string; title: string; outcome: string; activities: string[] }
export interface GuidePrompt { id: string; question: string; keywords: string[]; answer: string; noteIds: string[] }
export interface ProposalContent { recipient: string; thesis: string; chapters: Chapter[]; notes: Note[]; opportunities: Opportunity[]; roadmap: RoadmapPhase[]; guidePrompts: GuidePrompt[]; proposalUrl?: string; contactUrl: string }
export interface GuideAnswer { status: "matched" | "unmatched"; text: string; noteIds: string[] }
```

- [ ] **Step 3: Write failing retrieval and validation tests**

Create tests asserting unique IDs, valid note relationships, mandatory public URLs, explicit illustrative labels, exact question matching, keyword matching, and transparent unmatched answers:

```ts
expect(validateProposal(proposal)).toEqual([]);
expect(getChapter("what-we-heard")?.title).toBe("What we heard");
expect(getRelatedNotes("rrise-context").map(note => note.id)).toContain("opportunity-thesis");
expect(answerProposalQuestion("What can happen in 90 days?").status).toBe("matched");
expect(answerProposalQuestion("Tell me tomorrow's copper price")).toEqual({
  status: "unmatched",
  text: "That is outside this prepared proposal. Explore the suggested chapters or discuss it with HMC.",
  noteIds: [],
});
```

- [ ] **Step 4: Run tests and confirm the red state**

Run: `npm test -- --run src/lib/proposal-query.test.ts`

Expected: FAIL because content/query modules do not yet exist.

- [ ] **Step 5: Implement the seeded content and pure query functions**

Seed four chapters, at least eight notes, 10 opportunities across all five themes, four roadmap phases, and the four approved example questions. Use these official sources for public facts:

```text
https://www.rrkabel.com/wp-content/uploads/2026/05/RRKL-Annual-Report-2025-26.pdf
https://www.rrkabel.com/wp-content/uploads/2026/07/Investor-Presentation-Q1-FY-2026-27.pdf
https://www.rrkabel.com/research-innovation/
https://www.rrkabel.com/certifications/
```

`answerProposalQuestion` must normalize case/punctuation, prefer exact curated-question matches, then score keyword overlap, and return the specified unmatched response below a two-keyword threshold.

- [ ] **Step 6: Run focused and full unit tests**

Run: `npm test -- --run`

Expected: all tests PASS.

- [ ] **Step 7: Commit the core**

```powershell
git add package.json package-lock.json vite.config.ts tsconfig*.json index.html src/content src/lib src/test public/rr-kabel-logo.png
git commit -m "feat: add validated living proposal content core"
```

### Task 2: Branded responsive shell and proposal chapters

**Files:**
- Create: `src/main.tsx`, `src/app/App.tsx`, `src/app/App.test.tsx`
- Create: `src/components/app-shell.tsx`, `src/components/chapter-card.tsx`, `src/components/chapter-view.tsx`, `src/components/source-badge.tsx`
- Create/modify: `src/components/ui/*`, `src/styles/globals.css`

**Interfaces:**
- Consumes: `proposal`, `getChapter`, `getRelatedNotes`
- Produces: `App` supporting hash states `#/`, `#/chapter/:id`, and `#/roadmap`
- Produces: `SourceBadge({ provenance }: { provenance: Provenance })`

- [ ] **Step 1: Initialize Tailwind and shadcn/ui, then add required primitives**

Initialize shadcn/ui with its Vite defaults, then add the exact primitive set:

```powershell
npx shadcn@latest init -d
npx shadcn@latest add button card badge separator scroll-area sheet drawer dialog command tabs skeleton tooltip
```

Expected: shadcn primitives exist under `src/components/ui/` and the app compiles.

- [ ] **Step 2: Write failing shell/chapter interaction tests**

Test at least:

```ts
render(<App />);
expect(screen.getByText("A living proposal for what comes next.")).toBeInTheDocument();
await user.click(screen.getByRole("link", { name: /what we heard/i }));
expect(screen.getByRole("heading", { name: "What we heard" })).toBeInTheDocument();
expect(screen.getByText(/Prepared for RR Kabel/i)).toBeInTheDocument();
```

Also assert the proposal action is absent/disabled when `proposalUrl` is undefined and that public provenance renders as an external link.

- [ ] **Step 3: Run tests and confirm the red state**

Run: `npm test -- --run src/app/App.test.tsx`

Expected: FAIL because the app components do not exist.

- [ ] **Step 4: Implement the custom visual system and responsive shell**

Define tokens for ivory `#F2EFE9`, graphite `#1D1C1B`, signal red `#D51E30`, stone borders, display serif, sans-serif UI, 44 px controls, visible focus rings, and reduced-motion overrides. Implement a custom home composition—not shadcn's dashboard block—with personalized cover, four chapter cards, and mobile command dock.

- [ ] **Step 5: Implement chapter navigation and linked notes**

Use hash navigation so direct refresh works on static hosting. Render semantic article content, provenance badges, related-note links, and a safe external-link indicator.

- [ ] **Step 6: Run unit tests and production build**

Run:

```powershell
npm test -- --run
npm run build
```

Expected: both exit 0.

- [ ] **Step 7: Commit the shell and chapters**

```powershell
git add src components.json tailwind.config.* postcss.config.*
git commit -m "feat: build branded living proposal shell"
```

### Task 3: Opportunity constellation and 90-day roadmap

**Files:**
- Create: `src/components/opportunity-map.tsx`, `src/components/opportunity-drawer.tsx`, `src/components/roadmap.tsx`
- Modify: `src/app/App.tsx`, `src/app/App.test.tsx`, `src/styles/globals.css`

**Interfaces:**
- Consumes: `proposal.opportunities`, `proposal.roadmap`, `getOpportunity`
- Produces: `OpportunityMap({ opportunities, onSelect })`
- Produces: `OpportunityDrawer({ opportunity, open, onOpenChange })`
- Produces: `Roadmap({ phases })`

- [ ] **Step 1: Write failing graph, drawer, and roadmap tests**

Assert every opportunity exists as a labelled button/list item, selecting “Spec-to-Reel Copilot” opens its detail, closing restores focus, provenance is visible, and all four roadmap phases render.

- [ ] **Step 2: Run the focused tests and confirm the red state**

Run: `npm test -- --run src/app/App.test.tsx`

Expected: FAIL on missing opportunity and roadmap UI.

- [ ] **Step 3: Implement an accessible lightweight constellation**

Use an SVG for connecting lines and absolutely positioned semantic buttons for nodes. Use stable theme-based positions at desktop and a simplified radial arrangement on mobile. Provide an adjacent visually styled list using the same buttons/data; do not add a graph library.

- [ ] **Step 4: Implement responsive opportunity detail**

Use shadcn `Drawer` below the desktop breakpoint and `Sheet` at larger widths. Display theme, summary, why-now, proposed next step, and provenance. Preserve focus and support Escape dismissal.

- [ ] **Step 5: Implement the 90-day path**

Render Discover, Prioritize, Prototype, and Pilot as a vertical mobile sequence and horizontal desktop sequence. Keep outcomes specific and present proposal-owned projections as HMC points of view.

- [ ] **Step 6: Run tests and build**

Run: `npm test -- --run && npm run build`

Expected: all checks PASS.

- [ ] **Step 7: Commit the interactive proposal views**

```powershell
git add src/components src/app src/styles
git commit -m "feat: add opportunity map and roadmap"
```

### Task 4: Grounded proposal guide and action layer

**Files:**
- Create: `src/components/proposal-guide.tsx`
- Modify: `src/components/app-shell.tsx`, `src/app/App.tsx`, `src/app/App.test.tsx`, `src/styles/globals.css`

**Interfaces:**
- Consumes: `proposal.guidePrompts`, `answerProposalQuestion`, `proposal.proposalUrl`, `proposal.contactUrl`
- Produces: `ProposalGuide({ onOpenNote }: { onOpenNote: (noteId: string) => void })`

- [ ] **Step 1: Write failing guide tests**

Test opening the guide from the bottom dock, selecting a suggested question, submitting a keyword-equivalent question, receiving the transparent unmatched response, navigating to a cited note, and keyboard dismissal.

- [ ] **Step 2: Run focused tests and confirm the red state**

Run: `npm test -- --run src/app/App.test.tsx`

Expected: FAIL because `ProposalGuide` is absent.

- [ ] **Step 3: Implement the command-style guide**

Use shadcn `Command` inside a responsive `Drawer`/`Dialog`. Suggestions must be visible before typing. Results show answer text and linked-note buttons. Never display streaming indicators, model names, invented citations, or claims of live analysis.

- [ ] **Step 4: Implement proposal/contact actions**

Show the external proposal button only when `proposalUrl` is configured. Always render the contact action using `contactUrl`. Add a copy-to-clipboard meeting prompt with a visible success/error toast or inline status.

- [ ] **Step 5: Run tests, type checks, and build**

Run:

```powershell
npm test -- --run
npm run lint
npm run build
```

Expected: all commands exit 0.

- [ ] **Step 6: Commit the guide**

```powershell
git add src
git commit -m "feat: add grounded proposal guide"
```

### Task 5: QR delivery, browser verification, and handoff

**Files:**
- Create: `scripts/generate-qr.mjs`, `scripts/verify-content.mjs`
- Create: `e2e/living-proposal.spec.ts`, `playwright.config.ts`
- Create: `public/qr/README.md`
- Create: `README.md`, `verification-report.md`, `vercel.json`
- Modify: `package.json`

**Interfaces:**
- Consumes: environment variable `PROPOSAL_URL`
- Produces: `public/qr/rr-kabel-living-proposal.svg`
- Produces: `public/qr/rr-kabel-living-proposal.png`
- Produces: npm scripts `verify:content`, `qr`, `test:e2e`, and `verify`

- [ ] **Step 1: Write the browser smoke test**

At Playwright device `iPhone 13`, verify the cover, chapter navigation, opportunity detail, proposal guide matched/unmatched states, roadmap, no horizontal overflow, and 44 px primary controls. Repeat a compact journey at 1440 × 900 desktop.

- [ ] **Step 2: Run E2E and confirm the red state**

Run: `npx playwright test e2e/living-proposal.spec.ts`

Expected: FAIL until Playwright configuration/server wiring exists or uncovered issues are fixed.

- [ ] **Step 3: Implement QR generation with URL validation**

`scripts/generate-qr.mjs` must reject missing/non-HTTPS production URLs, allow `http://localhost` for development, and call `QRCode.toFile` twice with error correction level `H`, width `1200` for PNG, and margin `4`. Output both named files under `public/qr/`.

- [ ] **Step 4: Implement content verification and aggregate scripts**

`scripts/verify-content.mjs` must fail on duplicate IDs, broken note links, missing URLs for public provenance, or an illustrative provenance label other than `Illustrative`. Configure:

```json
{
  "scripts": {
    "verify:content": "node scripts/verify-content.mjs",
    "qr": "node scripts/generate-qr.mjs",
    "test:e2e": "playwright test",
    "verify": "npm run verify:content && npm test -- --run && npm run lint && npm run build && npm run test:e2e"
  }
}
```

- [ ] **Step 5: Configure static deployment and documentation**

Add a Vercel SPA rewrite to `/index.html`, cache immutable assets, and avoid long caching on the shell. Document exact install/run/edit/build/deploy/QR commands, the proposal content file, the required post-deployment QR regeneration step, and the fact that all current metrics are public or illustrative.

- [ ] **Step 6: Run the complete verification sequence**

Run:

```powershell
$env:PROPOSAL_URL='http://localhost:4173'
npm run qr
npm run verify
```

Expected: QR files exist, content validation passes, unit tests pass, lint passes, production build passes, and Playwright passes at both viewports.

- [ ] **Step 7: Inspect final mobile and desktop screenshots**

Capture full-page screenshots through Playwright at 390 × 844 and 1440 × 900. Inspect for overflow, clipped drawers, weak contrast, broken graph labels, default shadcn dashboard styling, and QR/action visibility. Fix any observed issue and rerun `npm run verify`.

- [ ] **Step 8: Write the verification report**

Record the exact commands, pass/fail results, tested viewports, placeholder deployment URL status, and device-testing limitation. Do not claim iOS/Android physical-device verification unless it occurred.

- [ ] **Step 9: Commit the delivery package**

```powershell
git add package.json scripts e2e playwright.config.ts public/qr README.md verification-report.md vercel.json
git commit -m "chore: package QR proposal demo for delivery"
```
