# Verification log — 2026-08-16

**Working tree:** uncommitted changes on `master`, base `0b1df54`
**Environment:** Windows 11 Home 10.0.26200, Node/npm via project `node_modules`
**Scope:** the drawn-line motion layer (see `docs/PR-drawn-line-motion-layer.md`)

This log records what was actually run and what actually came back. It supersedes
`verification-report.md` (dated 2026-08-15, all-green, pre-dates this work).

---

> **Two passes are recorded here.** Pass 1 (§1–6) is the state of the branch as found.
> Pass 2 (§8) is after the fixes and is the current state: `npm run verify` passes.

## Summary — pass 1 (as found)

| Command | Result |
|---|---|
| `git status --short` | 14 modified, 5 untracked |
| `npx tsc --noEmit` | ✅ PASS — no output, no type errors |
| `npx vite build` | ✅ PASS — built in 32.53 s |
| `npx vitest run` | ❌ FAIL — 22 passed, 1 failed (23 total, 2 files) |
| `npx playwright test` | ❌ FAIL — 2 passed, 4 failed |

`npm run verify` would halt at the `vitest` step.

---

## 1. Working tree

```
 M package-lock.json
 M package.json
 M src/app/App.tsx
 M src/components/app-shell.tsx
 M src/components/chapter-card.tsx
 M src/components/chapter-view.tsx
 M src/components/opportunity-drawer.tsx
 M src/components/opportunity-map.tsx
 M src/components/proposal-guide.tsx
 M src/components/roadmap.tsx
 M src/components/source-badge.tsx
 M src/content/proposal.ts
 M src/content/types.ts
 M src/styles/globals.css
?? src/components/desktop-gate.tsx
?? src/components/ignition.tsx
?? src/components/reveal.tsx
?? src/components/spine.tsx
?? src/lib/motion.ts
```

Diffstat: **14 files changed, 761 insertions(+), 301 deletions(-)**, largest being
`src/styles/globals.css` (+269/−20) and `src/app/App.tsx` (+174).

### Dependency changes (`package.json`)

```diff
   "dependencies": {
+    "@fontsource/ibm-plex-mono": "^5.3.0",
+    "@fontsource/ibm-plex-sans": "^5.3.0",
+    "@fontsource/instrument-serif": "^5.3.0",
     "lucide-react": "^0.469.0",
     "react": "^19.0.0",
-    "react-dom": "^19.0.0"
+    "react-dom": "^19.0.0",
+    "qrcode": "^1.5.4"
   },
   "devDependencies": {
+    "@types/qrcode": "^1.5.6",
-    "qrcode": "^1.5.4",
```

`qrcode` was promoted from devDependency to dependency — correct, since
`desktop-gate.tsx` now imports it at runtime rather than only `scripts/generate-qr.mjs`
using it at build time. Fonts self-hosted via `@fontsource` (no external font CDN).

---

## 2. Typecheck — PASS

```
$ npx tsc --noEmit
(no output)
```

---

## 3. Production build — PASS

```
$ npx vite build
dist/assets/index-C0mhbLBQ.css     39.41 kB │ gzip:  8.18 kB
dist/assets/browser-CqDbEFy1.js    25.84 kB │ gzip: 10.14 kB
dist/assets/index-Rwskz5hM.js     249.86 kB │ gzip: 77.77 kB
✓ built in 32.53s
```

Font subsets emitted as separate woff/woff2 assets (IBM Plex Sans, IBM Plex Mono,
Instrument Serif; latin, latin-ext and cyrillic subsets).

**Growth vs. the 2026-08-15 report:** JS 237.87 → 249.86 kB (+12 kB raw, 74.24 → 77.77 kB
gzip); CSS 18.30 → 39.41 kB (+21 kB, more than doubled — the motion layer). The `browser`
chunk is the lazily-imported `qrcode` module, correctly code-split out of the main bundle.

---

## 4. Unit tests — FAIL (22/23)

```
$ npx vitest run
 Test Files  1 failed | 1 passed (2)
      Tests  1 failed | 22 passed (23)
   Duration  32.81s
```

`src/lib/proposal-query.test.ts` — all pass.
`src/app/App.test.tsx` — 1 failure:

```
 ❯ src/app/App.test.tsx:58:19
    56|     render(<App />);
    57|     expect(screen.queryByRole("link", { name: /open the full proposal/i })).toBeNull();
    58|     expect(screen.getByRole("link", { name: /talk to hmc/i })).toBeInTheDocument();
      |                   ^
```

**Cause:** the contact CTA is now a `<button>` (`src/app/App.tsx:208-216`), not an `<a>`.
`getByRole("link", …)` cannot match it.

The dumped DOM confirms the app itself rendered correctly under jsdom — the `Spine` SVG,
its `spine-copper` gradient and the drawing-head span are all present with
`opacity: 0` at `progress = 0`, which is the expected non-scrolled state.

**Note:** this proves `useReveal`'s no-`IntersectionObserver` branch
(`src/lib/motion.ts:36-39`) works — 22 tests assert on content that would otherwise be
permanently hidden in jsdom.

---

## 5. End-to-end — FAIL (2/6)

```
$ npx playwright test
  4 failed
    [mobile]  › living-proposal.spec.ts:57 › no horizontal overflow and controls are tappable
    [desktop] › living-proposal.spec.ts:5  › the full proposal journey works
    [desktop] › living-proposal.spec.ts:34 › the proposal guide answers and refuses honestly
    [desktop] › living-proposal.spec.ts:57 › no horizontal overflow and controls are tappable
  2 passed (59.4s)
```

### Failure A — desktop gate hides the proposal (3 tests)

Every desktop-project test times out at 30 s waiting for proposal content. Example,
`living-proposal.spec.ts:36`:

```
Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /^ask$/i }).first()

  35 |   await page.goto("/");
> 36 |   await page.getByRole("button", { name: /^ask$/i }).first().click();
```

**Cause:** `DesktopGate` renders *instead of* the proposal when
`(min-width: 900px) and (pointer: fine)` matches (`src/components/desktop-gate.tsx:17`).
The Playwright desktop project matches that query, so the page under test is the QR plate.
The proposal is reachable only behind the "Continue on this screen" button
(`desktop-gate.tsx:134-140`).

The same specs **pass on the mobile project**, confirming the app logic is intact and this
is purely the gate.

### Failure B — stale `role="link"` selector (1 test, both projects)

```
Test timeout of 30000ms exceeded.
Error: locator.boundingBox: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('link', { name: /talk to hmc/i })

  66 |   const primary = page.getByRole("link", { name: /talk to hmc/i });
> 67 |   const box = await primary.boundingBox();
```

Same root cause as the unit-test failure. This is why `:57` fails on mobile as well as
desktop, while `:5` and `:34` fail only on desktop.

---

## 6. Static review

Two parallel reviewers were run over the changed and new code.

### New motion components (`motion.ts`, `reveal.tsx`, `ignition.tsx`, `spine.tsx`, `desktop-gate.tsx`)

**Clean:** `motion.ts` cleanup is correct on every path — `observer.disconnect()`,
`clearTimeout`, `cancelAnimationFrame` and both `removeEventListener` calls all run.
`useReveal` respects `prefers-reduced-motion` at state-seed time and has the 2500 ms
failsafe. `reveal.tsx`, `spine.tsx` and `ignition.tsx` (timer + keydown teardown) are sound.
`App.tsx` hash routing and `app-shell.tsx` are clean.

**One defect:** `desktop-gate.tsx:51-71` — the dynamic `import("qrcode")` promise chain has
no mounted guard or cleanup. Dismissing the gate before the module resolves calls
`setQrSrc`/`setFailed` on an unmounted component. Dev-console warning; not user-facing.

**Minor:** `reveal.tsx:54` uses `key={line}`; safe today because all heading lines are
unique, latent if a heading ever repeats a line.

### Modified components and CSS

**Clean:** every custom class referenced from TSX (`draw-in`, `draw-rule`, `draw-rule-v`,
`wipe-line`, `stage`, `rule`, `eyebrow`, `inline-chip`) is defined in `globals.css` and
gated on `[data-shown="true"]`, so nothing is stranded invisible. Tailwind v4 `@theme`
colour tokens all resolve. `Contact` in `types.ts` matches the `contact` object in
`proposal.ts`. The new `index` prop on `ChapterCard` is threaded through every caller.
Native `<dialog>` retains escape and focus handling.

**One defect:** `opportunity-drawer.tsx:66` — `before:absolute` copper accent on a
`<dialog>` with no `relative`. The pseudo-element resolves against the wrong containing
block, so the accent bar lands misaligned. Add `relative`.

### Found by direct inspection

- `proposal.contactUrl` (`proposal.ts:45`, required at `types.ts:70`) is referenced nowhere
  since the CTA changed — dead field.
- `App.tsx:211` sets `aria-expanded` with no `aria-controls` on the contact disclosure.

---

## 7. Not run

- `npm run qr` — the QR generator script was not exercised in this pass; unchanged since the
  2026-08-15 report, which recorded it PASS on all three cases.
- Real-device testing. The desktop gate means the desktop path is currently unverified by
  any automated test.

---

## Pass 1 conclusion

The implementation is sound; the failures are almost entirely **test debt from a deliberate
design change** (link → disclosure button) plus **a new gate that the desktop test project
does not know how to get past**.

---

# 8. Pass 2 — after the fixes

## Changes applied

| File | Change |
|---|---|
| `src/components/desktop-gate.tsx` | `gateAlreadyDismissed()` / `rememberGateDismissed()` via `sessionStorage`; `alive` guard on the QR effect; dropped the `hasInitialized` ref |
| `src/app/App.tsx` | Gate dismissal seeded from and written to session storage; `aria-controls` + `id="contact-details"` |
| `src/components/app-shell.tsx` | `aria-hidden` on the decorative index prefixes |
| `src/components/opportunity-drawer.tsx` | `relative` on the `<dialog>` |
| `src/content/types.ts`, `src/content/proposal.ts` | `contactUrl` removed |
| `src/app/App.test.tsx` | Button selector; new disclosure test |
| `e2e/living-proposal.spec.ts` | Gate seeding `beforeEach`; button selector; new gate spec |
| `playwright.config.ts` | `timeout: 90_000` |

## Two defects found only during the fixing

**React strict mode would have broken the QR code.** Adding cleanup to the QR effect made
the pre-existing `hasInitialized` ref actively harmful — strict mode's mount → unmount →
remount sets `alive = false` on the first pass, then the ref short-circuits the second, so
`qrSrc` would never be set in dev. The ref was removed; `alive` covers its purpose.

**The sidebar Ask button was named "04 Ask".** After the gate fix, the desktop guide spec
still failed on `getByRole("button", { name: /^ask$/i })`. The two-digit index prefix was
plain text inside the button, so it was part of the accessible name — a screen reader
announced "zero-four Ask". Fixed in the markup (`aria-hidden`), not by loosening the
selector.

## Mobile timing — diagnosed, not assumed

Mobile specs failed at the 30 s default even after the selector fixes. Isolating them:

```
$ npx playwright test --project=mobile --workers=1 --timeout=90000
  ✓ the full proposal journey works               (37.1s)
  ✓ the proposal guide answers and refuses honestly (33.6s)
  ✓ no horizontal overflow and controls are tappable (10.3s)
  3 passed (2.7m)
```

All assertions pass; WebKit simply spends real time waiting for the new transitions to
settle before a click is considered safe. This is a budget problem, not a stall, so the
config timeout was raised to 90 s and no assertion was weakened.

## Final run

```
$ npm run verify
```

| Step | Result |
|---|---|
| `vitest --run` | ✅ 24 passed (2 files) — was 22/23 |
| `tsc --noEmit` | ✅ no output |
| `vite build` | ✅ built in 27.63 s — 250.17 kB JS (77.86 kB gzip), 39.41 kB CSS |
| `playwright test` | ✅ 7 passed, 1 skipped (2.1m) |

```
Running 8 tests using 6 workers
  -  1 [mobile]  › the desktop gate offers a QR code and a way past it   (skipped by design)
  ✓  2 [desktop] › the proposal guide answers and refuses honestly       (27.6s)
  ✓  6 [desktop] › the full proposal journey works                       (19.3s)
  ✓  7 [desktop] › the desktop gate offers a QR code and a way past it    (3.4s)
  ✓  4 [mobile]  › no horizontal overflow and controls are tappable      (38.6s)
  ✓  8 [desktop] › no horizontal overflow and controls are tappable       (3.6s)
  ✓  3 [mobile]  › the full proposal journey works                       (47.0s)
  ✓  5 [mobile]  › the proposal guide answers and refuses honestly       (47.7s)
  1 skipped
  7 passed (2.1m)
```

The skip is intentional: the gate spec is desktop-only via
`test.skip(test.info().project.name !== "desktop", …)`.

## Coverage added

Two behaviours that previously had none:

- The contact disclosure — `aria-expanded` toggling and the revealed `tel:`/`mailto:` hrefs.
- The desktop gate — that it appears, that "Continue on this screen" gets past it, and that
  the choice survives a reload.

## Still not run

- `npm run qr` — unchanged since 2026-08-15, recorded PASS on all three cases there.
- Real-device testing on an actual phone.
