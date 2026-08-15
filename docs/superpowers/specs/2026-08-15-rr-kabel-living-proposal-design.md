# RR Kabel Living Proposal — Design Specification

Date: 15 August 2026  
Audience: RR Kabel promoters  
Format: Mobile-first web experience opened by QR code

## Purpose

Create a compact, personalized digital companion to HMC's RR Kabel proposal. It should make the proposal feel considered, modern, and technically ambitious without depending on confidential RR Kabel data or pretending to be a deployed enterprise system.

The primary success moment is simple: a promoter scans the QR code, sees that the experience was prepared specifically for RR Kabel, understands the proposal thesis within 30 seconds, explores one or two linked opportunities, and can revisit or share the experience later.

## Product Direction

The product is called **The Living Proposal**. Its interaction model borrows the useful qualities of Obsidian—linked notes, visible relationships, quick navigation, and progressive discovery—without reproducing Obsidian's interface.

The design is an editorial intelligence product rather than a dashboard. It combines warm paper-like surfaces, dark graphite, restrained RR red, serif display typography, compact sans-serif interface text, tactile cards, and a small animated opportunity constellation.

## Core Journey

1. The user scans a QR code in the printed or PDF proposal.
2. A personalized cover introduces “HMC × RR Kabel” and states that the proposal was prepared for RR Kabel's promoters.
3. The user sees four chapters: What We Heard, Our Point of View, Possibility Map, and 90-Day Path.
4. Opening a chapter reveals short linked notes rather than long presentation pages.
5. The Possibility Map shows 10–12 curated opportunities connected to RR Kabel's strategic themes.
6. Tapping a node or cross-link opens a mobile drawer containing the idea, relevance, illustrative outcome, and proposed next step.
7. “Ask this proposal” provides deterministic, grounded answers drawn only from the prepared proposal content.
8. A final action area lets the user copy a discussion prompt, download/open the main proposal, or contact HMC.

## Content Structure

All editable content will live in a single typed local data module so the proposal can be personalized without changing components.

- **Cover:** recipient, prepared-by line, short thesis, confidentiality/provenance label.
- **What We Heard:** 3–5 concise observations based on approved proposal material.
- **Our Point of View:** the HMC transformation thesis and engagement principles.
- **Possibility Map:** 10–12 opportunities grouped under Growth, Margin, Operations, Markets, and Customer/Channel.
- **90-Day Path:** Discover, Prioritize, Prototype, and Pilot steps with tangible outputs.
- **Sources:** public RR Kabel references and explicit labels for illustrative claims.
- **Actions:** proposal link, contact link, and copyable meeting prompts.

No internal operational figures will be presented as fact. Synthetic figures, if any remain useful, will be visibly labelled “Illustrative.” Public company facts will include source links.

## Interface Architecture

The implementation will be a small React application optimized for mobile browsers and deployable as a static Vercel site.

- **App shell:** persistent compact header, responsive content container, bottom command entry, and desktop sidebar fallback.
- **Home/cover:** personalized introduction, strategic constellation, chapter cards, and primary exploration prompt.
- **Chapter view:** linked-note reading surface with breadcrumbs, related-note chips, and next-note navigation.
- **Opportunity graph:** lightweight SVG/DOM constellation with accessible list fallback; no heavy graph engine.
- **Opportunity detail:** swipeable bottom drawer on mobile and dialog/sheet on desktop.
- **Proposal guide:** command-style search and curated question suggestions; answers are retrieved from local prepared content.
- **Action footer:** open proposal, contact HMC, and copy prompt.

Routing may use URL hashes or client-side routes, but every view must survive direct refresh on the static deployment.

## shadcn/ui Foundation

The interface will use current shadcn/ui primitives for behavior and accessibility, then apply a custom RR Kabel/HMC visual layer.

- `Card`: chapters and linked-note summaries.
- `Tabs`: switch among narrative, opportunities, and roadmap where useful.
- `Command`: universal search and “Ask this proposal.”
- `Drawer`: mobile note/opportunity details, including a swipe handle.
- `Dialog` or `Sheet`: desktop detail treatment and responsive navigation.
- `Carousel`: small recommendation or next-note sequence only when swipe interaction adds value.
- `Badge`: public-source, illustrative, and proposal-status provenance.
- `Button`, `Separator`, `ScrollArea`, `Tooltip`, and `Skeleton`: supporting behaviors.

The product must not resemble the stock shadcn dashboard block. Components are implementation primitives, not the design direction.

## Visual System

- **Palette:** warm ivory background, graphite feature surfaces, RR-inspired signal red, soft stone borders, and muted warm-grey text.
- **Typography:** editorial serif display face paired with a crisp sans-serif interface face, loaded with safe fallbacks.
- **Shape:** 12–18 px card radii, 28–34 px mobile shell radius in presentation mockups, and pill-shaped filters.
- **Motion:** restrained node pulses, drawer transitions, card reveal, and shared navigation feedback; respect reduced-motion preferences.
- **Density:** one dominant element per screen, comfortable touch targets, short paragraphs, and progressive disclosure.
- **Branding:** use the existing RR Kabel logo asset only as supplied; do not redraw or alter the mark.

## Proposal Guide Behavior

Version one is intentionally deterministic and requires no API key. It searches the prepared content, recognizes a curated set of promoter-level questions, returns short answers, and includes links to the underlying notes.

Example questions:

- “What are the first three opportunities?”
- “How does this support Project RRise?”
- “What can happen in 90 days?”
- “What data would RR Kabel need to provide?”

Unknown questions return a transparent response and direct the user to related chapters. The interface must not simulate free-form AI output or claim access to live RR Kabel systems.

## QR and Sharing

The deployed URL will be encoded in a high-contrast QR code delivered as SVG and PNG. A separate printable QR card will include a short instruction and fallback URL. The app must load over HTTPS, require no login for the proposal demo, and avoid embedding secrets.

If the final deployment URL is unavailable during the build, the QR generator will accept a configurable URL and ship with a clearly marked local placeholder. The final production QR must be regenerated after deployment and tested on at least one iOS and one Android browser when devices are available.

## Responsive Behavior

- Primary target: 360–430 px wide mobile browsers.
- Secondary target: tablet and desktop proposal review.
- Mobile details open in a bottom drawer; desktop details open in a side sheet or dialog.
- The opportunity graph remains tappable at mobile size and always has a list alternative.
- Essential content remains usable with JavaScript-driven animation disabled.

## Error and Empty States

- Missing or malformed content shows a graceful proposal-unavailable card, not a blank screen.
- Search with no match offers suggested questions and chapter links.
- A missing proposal/download URL hides or disables that action with an explanatory label.
- External links open safely and visibly indicate they leave the experience.
- The app remains functional offline after its initial load if a service worker is included; offline support is optional and must not delay the core build.

## Accessibility

- WCAG-conscious contrast and visible keyboard focus.
- Minimum practical 44 px touch targets.
- Semantic headings, landmarks, buttons, and link labels.
- The graph exposes equivalent text navigation and meaningful node labels.
- Motion respects `prefers-reduced-motion`.
- Drawers/dialogs retain focus correctly and can be dismissed by keyboard.

## Testing and Acceptance

The build is accepted when:

1. The main journey works at 375 × 812 px without horizontal scrolling.
2. All four chapters, opportunity links, search/guide answers, and primary actions work.
3. Direct links and refreshes do not produce a blank page.
4. All factual/public claims in the seeded content link to their sources; illustrative content is labelled.
5. Automated checks cover content retrieval and principal interactions.
6. Production build and lint/type checks pass.
7. A browser smoke test covers mobile and desktop layouts.
8. The QR asset resolves to the configured URL and remains scannable at proposal-print size.
9. No API key, private credential, or confidential client data is present in the browser bundle.

## Explicit Non-Goals

- No live ERP, CRM, MES, RR Connect, or financial integration.
- No authenticated client portal in version one.
- No ungrounded generative chatbot.
- No attempt to reproduce the entire proposal deck in scroll form.
- No heavy 3D, canvas physics, or generic executive dashboard.
- No claim that the prototype is an operating RR Kabel system.

## Delivery Package

- Source code in this project repository.
- Responsive production build.
- Editable proposal content module.
- QR code in SVG and PNG plus printable QR card.
- README with local run, content-editing, deployment, and QR-regeneration instructions.
- Verification report with commands run, browser sizes tested, and known limitations.

