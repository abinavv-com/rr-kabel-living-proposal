# Verification report

**Date:** 2026-08-15
**Commit:** see `git log` on `master`
**Environment:** Windows 11, Node v22.16.0, npm 11.5.2

## Commands run and results

| Command | Result |
|---|---|
| `npm run verify:content` | PASS — 11 assertions, content integrity clean |
| `npm test -- --run` | PASS — 23 tests, 2 files (`proposal-query.test.ts`, `App.test.tsx`) |
| `npm run lint` (`tsc --noEmit`) | PASS — no type errors |
| `npm run build` | PASS — 1589 modules, 237.87 kB JS (74.24 kB gzip), 18.30 kB CSS |
| `npm run test:e2e` | PASS — 6 tests, 2 projects |
| `npm run verify` (all of the above) | PASS |

### QR generator

| Case | Expected | Result |
|---|---|---|
| `PROPOSAL_URL` unset | exit 1 | PASS — exit 1, "PROPOSAL_URL environment variable is required" |
| `PROPOSAL_URL=ftp://nope` | exit 1 | PASS — exit 1, "must use https (or http://localhost for development)" |
| `PROPOSAL_URL=http://localhost:4173` | exit 0, two files | PASS — SVG 1722 B, PNG 8948 B, error correction H, margin 4, PNG width 1200 |

## Viewports tested

Playwright, against the production build served by `vite preview`:

- **Mobile** — WebKit, `devices["iPhone 13"]` (390 × 844)
- **Desktop** — Chromium, 1440 × 900

Covered in both: cover, chapter navigation, **direct refresh of a hash route**, opportunity
detail open/close, proposal guide matched and unmatched answers, Escape dismissal, all four
roadmap phases, horizontal overflow on four routes, and a 44 px primary control.

## Visual inspection

Full-page screenshots captured at 390 × 844 and 1440 × 900 across home, chapter,
opportunities and roadmap, then inspected. Issues found and fixed:

1. **Constellation nodes overlapped on mobile** — five pairs collided at 390 px. Replaced the
   radial mobile arrangement with a two-column table sized so a 9 rem node cannot collide or
   overflow at 360 px.
2. **The constellation carried no information the list did not** — added theme colour dots to
   both the nodes and the list headings so the map conveys grouping rather than decorating.
3. **"Prepared for RR Kabel" rendered twice** — removed the duplicate from the home cover; the
   header already carries it.
4. **Roadmap step badge overflowed its container on mobile** — badge was positioned at
   `-left-8` outside the list item; re-anchored to the connector line.
5. **Roadmap cards had ragged heights on desktop** — cards now stretch to the row.
6. **Related-note pills put the link icon after wrapped text** — moved it to the front.

Also fixed during testing, both real defects rather than test artefacts:

7. **`scrollIntoView` was called unguarded**, crashing the whole React tree in any environment
   that does not implement it (including jsdom). Now an optional call.
8. **Duplicated interactive controls** — every opportunity existed twice as a button with an
   identical accessible name. The constellation is now `aria-hidden` with `tabIndex={-1}`
   nodes; the grouped list is the single accessible path to the same data and the same handler.

## Limitations — read before presenting

- **No physical device testing.** Mobile verification is Playwright's WebKit iPhone 13
  emulation only. No real iOS or Android hardware was used, and no real camera has scanned
  the generated QR code.
- **The public source URLs in `src/content/proposal.ts` were not fetched or verified.** They
  point at `rrkabel.com` pages (products, certifications, research & innovation, investors)
  chosen as stable landing pages. **Confirm each URL resolves before sending this to RR
  Kabel.** No figures were copied from any RR Kabel document.
- **No RR Kabel internal data was used.** Every quantitative or projected claim is labelled
  `Illustrative`; every judgement is labelled `HMC point of view`. There are no invented
  financial figures presented as fact.
- **`proposalUrl` is not configured**, so the "Open the full proposal" action is intentionally
  absent. Set it in `proposal.ts` when a full proposal document exists.
- **The QR codes currently encode `http://localhost:4173`.** They must be regenerated against
  the real deployment URL before printing — see README.
- **Not yet deployed.** No production URL exists, so nothing has been verified against a live
  static host, including the `vercel.json` rewrite behaviour.
- The proposal guide is a deterministic keyword lookup over four curated questions. It is not
  a language model and does not analyse anything at runtime.
