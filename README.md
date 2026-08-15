# RR Kabel — living proposal

A mobile-first, QR-accessible digital proposal prepared for RR Kabel by HMC.
Static React app, no backend, no API keys, no live RR Kabel systems.

## Run it

```powershell
npm install
npm run dev            # http://localhost:5173
```

## Edit the proposal

**All editable proposal copy lives in one file: `src/content/proposal.ts`.**
Components never hardcode proposal body copy — change the content module, not the UI.

It holds the recipient, the cover thesis, the four chapters, the linked notes, the ten
opportunities, the 90-day roadmap, and the four curated guide questions.

### Provenance rules

Every note and opportunity must carry at least one provenance entry:

| Kind | Meaning | Requirement |
|---|---|---|
| `public` | A verifiable RR Kabel source | must have an `https://` URL, rendered as an external link |
| `illustrative` | Projected, modelled or imagined | label must be exactly `Illustrative` |
| `proposal` | HMC's judgement | rendered as "HMC point of view" |

**Every number in this proposal today is either public or illustrative.** Nothing was
derived from RR Kabel's internal systems. `validateProposal()` enforces the rules above and
is covered by unit tests, so a broken link or an unsourced claim fails the build.

## Verify

```powershell
npm run verify:content   # content integrity (ids, note links, provenance)
npm test -- --run        # unit + component tests
npm run lint             # typecheck
npm run build            # production build
npm run test:e2e         # Playwright, iPhone 13 + 1440x900
npm run verify           # all of the above in sequence
```

Playwright needs its browsers once: `npx playwright install chromium webkit`.

## Deploy

Static host, any provider. `vercel.json` is included with an SPA rewrite to `/index.html`
(so `#/chapter/...` survives a direct refresh), immutable caching on `/assets/*`, and no
long caching on the shell.

```powershell
npm run build
vercel deploy --prod --yes
```

## Regenerate the QR code — required after every deploy

The QR codes encode whatever `PROPOSAL_URL` was set to when they were generated. **If the
deployment URL changes and you do not regenerate, the printed code points at the old host.**

```powershell
$env:PROPOSAL_URL='https://your-deployed-url'
npm run qr
```

Outputs `public/qr/rr-kabel-living-proposal.svg` (print) and `.png` (1200 px, screens).
Both are gitignored because they are generated artefacts. The generator refuses a missing
URL, a malformed URL, and any non-HTTPS host except `localhost`.

## What this is not

No live ERP, CRM, MES or RR Connect integration. No authentication. No generative chat —
the proposal guide is a deterministic lookup over the curated questions in
`proposal.ts` and says so plainly when a question falls outside them.
