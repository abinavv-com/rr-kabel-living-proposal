# QR codes

`rr-kabel-living-proposal.svg` and `.png` are **generated**, not hand-edited.

They encode whatever was in `PROPOSAL_URL` at generation time, so they must be
regenerated whenever the deployment URL changes — otherwise the printed code
points at the old host.

```powershell
$env:PROPOSAL_URL='https://your-deployed-url'
npm run qr
```

The generator rejects a missing URL, a non-URL, and any non-HTTPS host except
`http://localhost` / `http://127.0.0.1` for local testing.
