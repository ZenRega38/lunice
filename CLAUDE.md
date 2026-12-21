# Lunice

An x402 seller on Stellar for the Wasit Labs "Workshop and Build a Mini Agent" program. `POST /paid` takes a
Stellar tx hash, charges $0.01 USDC and returns an on-chain receipt. The name comes from *lunas* (Indonesian:
paid in full). The base is `wasit-labs/wasit-starter` (git remote `upstream`); GitHub repo `ZenRega38/lunice` is not
created yet (the name is free). Deploy target `lunice.vercel.app` (looked free on 2026-12-21).

`docs/BRIEF.md` holds the program rules, the report issue fields and the research (written when the working name
was "Lunas"; everything in it applies to Lunice).

## Rules

- Everything in English: code, README, commits, report issue.
- **Deadline: the report issue filled in by 2026-12-24 23.59 WITA (15.59 UTC).** Apply on Rise In by 2026-12-22.
- Never write a key to a file or print one. `wasit.config.json` holds public addresses only.
- Paid route: 200 for every lookup result (`PAID` / `FAILED` / `NOT_FOUND`), 400 only for a malformed body
  (the X402-11 reject case), 503 if Horizon cannot be reached (>=400 is never settled, so the buyer is not charged).
- Run `npm test` after changing `src/routes.mjs`; `npm run test:template` is expected to fail once the route changes.
- No code comments; clean code. Save tokens: build, do not explain.

## Design rules (landing page and any UI)

- Dark ink `#0b0c0e`, paper text `#edebe4`, muted `#8b887f`, one accent: stamp red `#ff5a36`; live/OK green `#b8f36b`.
- Fonts: Bricolage Grotesque (display) + IBM Plex Mono (everything else).
- No boxes: no cards, no card grids, no bordered panels, no glassmorphism, no gradient blobs, no purple-blue
  gradients, no emoji icons. Separate with whitespace, 1px rules, dotted leaders and the dotted perforation line.
- Web3 comes from real chain data, not decoration: the live ledger ticker, hashes, CAIP-2 ids, the hash barcode,
  the red PAID stamp (brand is always "Lunice"; "lunas" appears only in the footer etymology).
- Motion (elegant, never in the way): Lenis smooth scroll, hero headline rises line by line, perspective dot field
  that ripples on every new ledger (SSE from Horizon), receipt prints row by row then the PAID stamp lands, live
  ops-per-ledger chart, sticky flow diagram with a travelling packet, blur-fade reveals, footer letters rise, film
  grain. Everything off under prefers-reduced-motion.
- Copy: short and concrete, numbers over adjectives. Banned: seamless, empower, unlock, revolutionize, leverage,
  cutting-edge, game-changer, supercharge, effortless, robust, delve, "in today's...", "not X but Y", forced triads,
  exclamation marks. Run the `humanizer` skill on README and page copy before shipping.

## Implementation plan

Status: [x] done, [ ] to do.

### Phase 0: landing page (current)
- [x] `public/index.html`, `public/styles.css`, `public/app.js`: hero + PAID stamp, example receipt read live
      from Horizon (tx `4ef50abc...87df7f`, a real mainnet USDC to XLM swap), live 402 "bill" decoder, wire
      transcript, agent snippet, "Wasit checks Lunice" loop, footer.
- [x] `scripts/preview.mjs`: serves `public/` + the real x402 middleware with a stand-in facilitator on
      http://127.0.0.1:4410 (no keys, nothing settles). Run `node scripts/preview.mjs`.
- [ ] Screenshot QA at 375 / 768 / 1440 px; fix overlaps (the stamp over the receipt on small screens).

### Phase 1: the receipt route (offline, no keys)
- [ ] `src/horizon.mjs`: `lookup(hash, network)` via Horizon `/transactions/{hash}` + `/transactions/{hash}/operations`.
      404 -> `NOT_FOUND`; `successful:false` -> `FAILED`; else `PAID`. Transfers from `payment` ops and from
      `invoke_host_function` `asset_balance_changes` (type `transfer`: `from`, `to`, `amount`, `asset_code`,
      `asset_issuer`). Base `horizon.stellar.org` / `horizon-testnet.stellar.org`, override `HORIZON_URL`.
      8 s timeout; network error -> throw so the route answers 503. Small in-memory cache for found txs.
- [ ] `src/receipt.mjs`: `{status, network, hash, ledger, closedAt, memo, transfers[], explorer, summary}`;
      `summary` in `en` or `id` (`lang`, default `en`). Explorer `stellar.expert/explorer/{public|testnet}/tx/<hash>`.
- [ ] `src/routes.mjs`: replace the `topic` handler. Validate `tx` = /^[0-9a-f]{64}$/i inside the handler (after the
      payment middleware) -> 400 otherwise. Keep `/health`. Add `GET /openapi.json` (OpenAPI 3.1, advisory
      `x-payment-info`) and `GET /llms.txt`, both before the middleware. Expose headers
      `PAYMENT-REQUIRED, PAYMENT-RESPONSE` for cross-origin agents.
- [ ] `server.mjs`: `app.use(express.static("public"))` before the routes (Vercel serves `public/` itself).
- [ ] `wasit.config.json`: body `{"tx":"4ef50abcafe27312aec5f7697bdce7fd89dd8c7a4d8a68a78fe58c2f0d87df7f","lang":"en"}`
      (PAID on mainnet, NOT_FOUND on testnet, both 200), reject body `{"tx":"not-a-hash"}`.
- [ ] Tests: update `test/routes.test.mjs` (body/reject), add `test/receipt.test.mjs` with recorded Horizon JSON
      fixtures (payment, SAC transfer, failed, 404). `npm test` green. `package.json` name -> `lunice`.

### Phase 2: testnet (user's keys, user's terminal, Git Bash)
- [ ] Two testnet accounts with a USDC trustline (payer test-only; receiver -> `environments.testnet.pinned.payTo`).
- [ ] OZ testnet key: `curl https://channels.openzeppelin.com/testnet/gen` (not while recording).
- [ ] Start the UX recording. `npx -y @wasit-dev/cli@0.8.0 run --read-only --start`, then the paid run
      -> `testnet-run.txt` (X402-01..11). Log every point of friction in `docs/FRICTION.md` (feeds the report).
- [ ] Feed Wasit's X402-06 tx hash to Lunice; show it in the "Wasit checks Lunice" section and the README.

### Phase 3: GitHub + CI
- [ ] `gh repo create lunice --public --source . --remote origin --push` (ask the user first).
- [ ] Secrets `WASIT_TESTNET_PAYER`, `OZ_MAINNET_API_KEY` (the user adds them). Open a PR -> "Wasit (testnet)" check
      + comment. Run `testnet-full` and `mainnet-read-only` by hand. Keep the three run links.

### Phase 4: mainnet read-only + deploy
- [ ] Mainnet receiver (XLM + USDC trustline) -> `environments.mainnet.pinned.payTo`; OZ mainnet key from
      https://channels.openzeppelin.com/gen.
- [ ] `X402_NETWORK=stellar:pubnet npm start` + `npx -y @wasit-dev/cli@0.8.0 run --read-only --env mainnet`
      -> `mainnet-read-only.txt`.
- [ ] Vercel project `lunice` (HOST=0.0.0.0, X402_NETWORK=stellar:pubnet, OZ_API_KEY; Deployment Protection off).

### Phase 5: submit (by Dec 24, 23.59 WITA)
- [ ] `scripts/buy.mjs`: buyer agent (@x402/fetch + createEd25519Signer) that pays Lunice, then asks Lunice for a
      receipt of the payment it just made ("pay and get paid"). Testnet unless funded.
- [ ] README in English (humanizer pass), every link checked while logged out.
- [ ] Report issue in wasit-labs/wasit, template "Workshop and Build a Mini Agent report", title
      `Mini Agent report: Lunice`. Paste its link in the Rise In submission.

### Later (best builders only, by Dec 28)
- [ ] Paid mainnet run (`mainnet-deployed` environment, GitHub environment `wasit-mainnet`), starter README Step 7.

## Tools worth installing before Phase 1

- `/plugin marketplace add stellar/stellar-dev-skill` then `/plugin install stellar-dev@stellar-dev`
- `claude mcp add --transport http --scope user stellar-docs https://developers.stellar.org/mcp`
- `/plugin install frontend-design@claude-plugins-official`, `/plugin install playwright@claude-plugins-official`
  (screenshot QA), `/plugin install context7@claude-plugins-official` (current library docs)
- Already there: `humanizer` / `humanize-writing` skills, gh CLI (ZenRega38), Vercel CLI 63, the Vercel connector.
