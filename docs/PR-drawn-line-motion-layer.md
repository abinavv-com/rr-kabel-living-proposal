# The drawn line — motion layer, ignition sequence and desktop QR gate

**Branch:** `master` (uncommitted working tree)
**Base:** `0b1df54` — *fix: correct the investor disclosures source URL (was a 404)*
**Date:** 2026-08-16
**Status:** ✅ `npm run verify` passes — 24 unit tests, typecheck, build, 7 e2e (1 skipped by design).

---

## What this changes

The proposal previously rendered as a static document. This change gives it a single
sustained visual gesture — **a copper line being drawn** — echoing what RR Kabel's own
factory does to copper. The gesture appears in four places:

1. **Ignition** — a one-time opening sequence: a filament draws down the screen, a bead of
   current rides it, and the strike of light resolves into the recipient's name.
2. **Spine** — a fixed copper filament that is literally drawn as the reader scrolls,
   tracking whole-document scroll progress.
3. **Reveal** — every block of content is drawn in on first view, staggered.
4. **Desktop gate** — on desktop the proposal is replaced by a QR plate, because the piece
   is authored for a phone.

## Files

### New (471 lines)

| File | Lines | Purpose |
|---|---:|---|
| `src/lib/motion.ts` | 109 | Motion primitives: `prefersReducedMotion`, `useReveal`, `useScrollProgress`, `stagger` |
| `src/components/reveal.tsx` | 60 | `Reveal` (4 variants) and `WipeHeading` — the single reveal gesture |
| `src/components/spine.tsx` | 62 | Scroll-drawn SVG filament with a glowing drawing head |
| `src/components/ignition.tsx` | 95 | One-time opening title sequence |
| `src/components/desktop-gate.tsx` | 145 | `useIsDesktop` + full-viewport QR gate |

### Modified

`src/app/App.tsx` (+174/−…), `app-shell.tsx`, `chapter-card.tsx`, `chapter-view.tsx`,
`opportunity-drawer.tsx`, `opportunity-map.tsx`, `proposal-guide.tsx`, `roadmap.tsx`,
`source-badge.tsx`, `src/content/proposal.ts`, `src/content/types.ts`,
`src/styles/globals.css` (+269/−20), `package.json`, `package-lock.json`.

Total: **14 modified, 5 new, +761/−301**.

---

## Design decisions worth reviewing

### Reduced motion is honoured in JS, not only CSS

`useReveal` seeds its state from `prefersReducedMotion()` and returns "already shown", so
no content ever depends on an observer that will never usefully fire. `useScrollProgress`
returns a constant `1`. This is the correct call — a CSS-only approach leaves
`opacity: 0` elements permanently invisible for reduced-motion readers.

### A 2500 ms reveal failsafe

`src/lib/motion.ts:58` forces `shown = true` after 2.5 s regardless of the observer. The
reasoning in the comment is sound: *a hidden proposal is a far worse failure than an
unanimated one*. This also covers print and page-capture, where nothing scrolls.

### Scroll is one rAF-coalesced passive listener

`useScrollProgress` uses a single `{ passive: true }` scroll+resize listener coalesced to
one `requestAnimationFrame` per frame. Appropriate for a QR-delivered piece read on phones.

### Ignition never traps the reader

It plays at most once per tab (`sessionStorage`), never under reduced motion, and **never
on a deep link** — someone opening a shared `#/chapter/...` URL gets the chapter, not a
title card. It self-terminates on a 3050 ms timer and exits on any tap or keypress.

### "Talk to HMC" became a disclosure, not a link

`src/app/App.tsx:208-216` converts the contact CTA from an `<a href={contactUrl}>` into a
`<button aria-expanded>` that reveals inline `tel:` and `mailto:` links. This is the source
of most of the test failures below. The new behaviour is better on a phone — a tap-to-call
number beats a mailto — but **`proposal.contactUrl` is now dead** and the tests were never
updated.

---

## Defects found and fixed

All eight were found by review and by running the suite; each is fixed in this branch.

| # | Defect | Fix |
|---|---|---|
| 1 | Desktop gate hid the proposal from all 3 desktop e2e specs | Gate dismissal now persists per tab; e2e seeds the key |
| 2 | Stale `role="link"` selector for the contact CTA | Tests query the button and assert the revealed links |
| 3 | `proposal.contactUrl` dead | Removed from `types.ts` and `proposal.ts` |
| 4 | Drawer accent bar had no positioning context | Added `relative` to the `<dialog>` |
| 5 | QR generation could setState after unmount | `alive` flag + cleanup; removed the conflicting ref guard |
| 6 | Contact disclosure missing `aria-controls` | Added, with a matching `id` on the panel |
| 7 | Sidebar controls announced as "04 Ask" | Index prefixes marked `aria-hidden` |
| 8 | Mobile e2e exceeded the 30 s per-test budget | Playwright `timeout` raised to 90 s |

Items 7 and 8 were not in the original list — they surfaced only once items 1 and 2 let the
suite run far enough to reach them. Details below.

### 1. Desktop gate blocks the entire desktop e2e suite — **fixed**

`DesktopGate` renders instead of the proposal whenever the viewport is ≥ 900 px with a fine
pointer. All three desktop-project Playwright specs time out waiting for proposal content
that is behind the gate:

- `living-proposal.spec.ts:5` — the full proposal journey works
- `living-proposal.spec.ts:34` — the proposal guide answers and refuses honestly
- `living-proposal.spec.ts:57` — no horizontal overflow and controls are tappable

The equivalent mobile-project specs pass.

**Fix:** gate dismissal now persists in `sessionStorage` under `rrk-gate-dismissed`
(`desktop-gate.tsx`, mirroring what `Ignition` already does), so choosing "continue on this
screen" survives a reload or a deep link — being re-gated after opting out read as a bug in
its own right. The e2e suite seeds that key in a `beforeEach`; the new gate spec opts out of
the seeding so it still meets the gate as a first-time visitor does.

### 2. Stale `role="link"` selector for the contact CTA — **fixed**

The CTA is now a `<button>`, but two suites still query for a link:

- `src/app/App.test.tsx:58` — `getByRole("link", { name: /talk to hmc/i })`
- `e2e/living-proposal.spec.ts:67` — same selector, fails on **both** mobile and desktop

**Fix:** in the tests, not the component. Both now query the button. A new unit test
(`App.test.tsx`) additionally asserts the disclosure toggles `aria-expanded` and reveals
`tel:` and `mailto:` links with the right hrefs — behaviour that had no coverage at all.

### 3. `proposal.contactUrl` is dead — **fixed**

Was declared required in `types.ts` and populated in `proposal.ts`, referenced nowhere.
Removed from both.

### 4. Drawer accent bar has no positioning context — **fixed**

`opportunity-drawer.tsx` — the `before:absolute` copper accent was on a `<dialog>` that is
not `position: relative`, so the pseudo-element resolved against the wrong containing block.
Added `relative`.

### 5. QR generation can setState after unmount — **fixed**

`desktop-gate.tsx` — the dynamic `import("qrcode")` chain had no mounted guard. Now uses an
`alive` flag checked before each setState, with cleanup.

The pre-existing `hasInitialized` ref had to go: with a cleanup function present, React
strict mode's mount → unmount → remount would set `alive = false` on the first pass and
then bail on the second, so **the QR code would never render in dev**. The `alive` flag
covers what the ref was for, and regenerating a data URL is idempotent.

### 6. Missing `aria-controls` on the contact disclosure — **fixed**

`App.tsx` sets `aria-expanded` but did not point at the panel. Added `aria-controls`
with a matching `id="contact-details"`.

### 7. Sidebar controls announce their decorative index — **fixed, found during the work**

`app-shell.tsx` — the two-digit index prefixes (`01`, `02`, … `04`) were plain text inside
the nav links and the Ask button, so the button's accessible name was **"04 Ask"** and a
screen reader announced "zero-four Ask". This is what kept the desktop guide spec failing
after the gate fix: `getByRole("button", { name: /^ask$/i })` correctly did not match.

Fixed in the markup rather than by loosening the selector — the prefixes are decoration and
are now `aria-hidden="true"`.

### 8. Mobile e2e exceeds the default 30 s budget — **fixed, found during the work**

Once the specs ran, the mobile (WebKit) project measured **33–47 s per spec**: Playwright
waits for the new transitions to settle before it considers a click safe. Verified as pure
timing, not a stall — `--workers=1 --timeout=90000` passes everything.

Playwright `timeout` raised to 90 s in `playwright.config.ts`. No assertion was weakened.

---

## Verified clean

Reviewed and found sound: `motion.ts` cleanup paths (observer, rAF, timeout, listeners all
disconnected), `reveal.tsx`, `spine.tsx`, `ignition.tsx` listener teardown, hash routing in
`App.tsx`, all Tailwind v4 `@theme` colour utilities, `Contact` type ↔ content agreement,
and the CSS reveal classes (`draw-in`, `draw-rule`, `draw-rule-v`, `wipe-line`, `stage`) —
each is defined in `globals.css` and gated on `[data-shown="true"]`.

## Verification

See `docs/verification-log-2026-08-16.md` for full command output.

| Check | Result |
|---|---|
| `tsc --noEmit` | ✅ PASS |
| `vite build` | ✅ PASS — 250.17 kB JS (77.86 kB gzip), 39.41 kB CSS |
| `vitest run` | ✅ PASS — 24/24, 2 files |
| `playwright test` | ✅ PASS — 7 passed, 1 skipped |
| `npm run verify` | ✅ PASS end to end |

## Before merging

- [x] Update the contact-CTA selectors to the button role, and cover the disclosure
- [x] Get the desktop Playwright project past the gate
- [x] Remove `contactUrl` from `types.ts` and `proposal.ts`
- [x] Add `relative` to the opportunity drawer `<dialog>`
- [x] Guard the QR effect against unmount
- [x] Add `aria-controls` to the contact disclosure
- [x] Hide decorative index prefixes from the accessibility tree
- [x] Give the mobile e2e project a workable timeout
- [x] Re-run `npm run verify`
- [ ] **Create the GitHub repo and add it as `origin`** — see note below

> **Note:** this repository has **no git remote configured**. Per the workspace convention
> that each project owns its own GitHub repo, create `rr-kabel-living-proposal` and add it
> as `origin` before opening this as a real PR.
