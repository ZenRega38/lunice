# Lunas: project brief

> *Lunas* is Indonesian for "paid in full / settled". Lunas is a small x402 seller on Stellar. An agent sends it a
> transaction hash, pays $0.01 in USDC, and gets back a receipt read from the chain itself: did this payment really
> land, from whom, to whom, how much, and when.

Written 2026-12-21 from the planning conversation, so later sessions (and teammates) start from the same place.

## The program

**Workshop and Build a Mini Agent** by Wasit Labs (an Instawards project from the Stellar Ambassador Indonesia
chapter), on Rise In: https://www.risein.com/programs/wasit-mini-agent/

- Stated goal: *"builders who want to make AI agents that can pay and get paid on Stellar, and prove the payment
  really landed on-chain."*
- Solo: one builder, one project, one report.
- Everything in English: repository, README, report issue. Every link must be public.
- Reward: up to 10 best builders get Rp 250,000 each, plus priority for follow-ups with Wasit Labs. The reward is
  claimable after the paid mainnet run and approved final feedback.

### Dates (WITA = UTC+8)

| When | What |
| --- | --- |
| Mon 21 Dec, 19.00 | Workshop (Google Meet) |
| Tue 22 Dec | **Last day to apply** on Rise In |
| 22 to 24 Dec | Build |
| **Thu 24 Dec, 23.59 (15.59 UTC)** | Report issue open with sections 1 to 3 filled in; its link is the one thing submitted |
| Mon 28 Dec, 23.59 | Best builders only: the paid mainnet run (section 4) added to the issue |
| Wed 30 Dec | Program ends |

### What has to be delivered (from the report issue template)

The template is `hackathon-report.yml` in https://github.com/wasit-labs/wasit (open it via *New issue* and pick
*Workshop and Build a Mini Agent report*). Title: `Mini Agent report: Lunas`. Required fields:

1. Public repo link, plus one or two sentences on what it sells and to whom.
2. **UX session**: a recording or notes of my own Wasit session, from the first run to the result, with no key on screen.
3. The Wasit version (starter pins `0.8.0`).
4. **Section 1**: `wasit run --read-only` on **mainnet** (X402-01 to 05), the full output and the UTC time.
5. **Section 2**: `wasit run` on **testnet** with a test-only payer (X402-01 to 11), the full output.
6. **Section 3, CI**: three links. A PR showing the "Wasit (testnet)" check and its comment; an Actions run of the
   testnet payment checks (`testnet-full`, secret `WASIT_TESTNET_PAYER`); an Actions run of "Wasit (mainnet,
   read-only)" (secret `OZ_MAINNET_API_KEY`). Also the Action version and what the check showed.
7. Free-text feedback on what was confusing in the CLI and in CI. **Wasit Labs wants real feedback about their tool,
   so write down friction as it happens, not afterwards.**
8. Tick boxes: English, only ran Wasit on a service I operate, no secrets pasted.

### What the checks test (docs/CHECKS.md in wasit-labs/wasit)

- **X402-01**: an unpaid request gets exactly `402`.
- **X402-02**: a `PAYMENT-REQUIRED` (or `X-Payment`) header is present.
- **X402-03**: the header decodes (base64 to JSON).
- **X402-04**: each `accepts` option has `scheme`, `network`, `amount`, `asset`, `payTo`, `maxTimeoutSeconds` (v2 names).
- **X402-05**: the network is valid CAIP-2. Mainnet is **`stellar:pubnet`** (not `stellar:mainnet`).
- **X402-06 to 11**: a real payment settles and is checked on-chain. X402-06's line ends with the tx hash. X402-11
  sends the `reject` request and proves a refused request is not charged.

## Why this project

- The program asks for a mini agent *"or paid service from a ready starter"*. The official starter,
  https://github.com/wasit-labs/wasit-starter, is exactly that: an Express seller with one paid route (`POST /paid`,
  $0.01). Its README says to *"replace the route with your own service"*. So the build is the seller side, and what
  the route sells is the project.
- The program's mission line is "prove the payment really landed". Lunas sells exactly that, as a service other
  agents can buy: a bookkeeping, escrow or donation bot pays a cent to check a payment before it acts on it.
- The name is local and fits Wasit (Indonesian for "referee"): the referee checks the service, the service says
  *lunas*.
- It builds on intereliJ experience: Stellar, USDC, Soroban authorization signing, Vercel.

Projects considered and dropped: extending Tanuki (a personal tracker with no blockchain, so no fit); a USDC-to-IDR
quote seller (a good fallback, since it reuses intereliJ's `/api/rate`); an Indonesian data feed for BMKG or
holidays (the data is free upstream, so "why pay?" is weak).

### Corrections to the earlier plan

- The Wasit repo is **wasit-labs/wasit** (the old `wasit-dev/Wasit` URL redirects there). The npm package is
  `@wasit-dev/cli`.
- The base is **wasit-labs/wasit-starter**, not `oceans404/1-shot-stellar`.
- The read-only mainnet run is `wasit run --read-only --env mainnet`. No "mainnet flag" is needed for read-only;
  `--mainnet` is only for the paid run.
- The facilitator is OpenZeppelin Channels, as planned. The testnet key comes from
  `curl https://channels.openzeppelin.com/testnet/gen` (no login). The mainnet key comes from
  https://channels.openzeppelin.com/gen (GitHub login). Testnet and mainnet keys are not interchangeable.
- A testnet paid run (X402-06 to 11) **is required**. Earlier I said only 01 to 05 were.

## Design

### The route

```
POST /paid   {"tx": "<64-hex tx hash>", "lang": "en" | "id"}     $0.01 USDC, maxTimeoutSeconds 60
  unpaid             -> 402 + PAYMENT-REQUIRED
  paid, valid hash   -> 200 {
                          "status": "LUNAS" | "FAILED" | "NOT_FOUND",
                          "network": "stellar:pubnet",
                          "hash", "ledger", "closedAt",
                          "transfers": [{ "from", "to", "asset", "amount" }],
                          "memo", "explorer": "https://stellar.expert/explorer/public/tx/<hash>",
                          "summary": "<one human sentence, en or id>"
                        }
  paid, bad body     -> 400 (malformed or missing hash): not settled, which is the X402-11 reject case
```

### Decisions and constraints

- **"Not found" is a paid 200, not a 404.** Wasit sends one fixed `body` from `wasit.config.json` to both testnet
  and mainnet, and `@x402/express` settles only answers below 400. A 404 for a hash that is unknown on one network
  would make X402-06 fail there. The buyer pays for the *lookup*, and "this payment never landed" is a real answer.
- **Reject case** = a body whose `tx` is not 64 hex characters, so 400 after the payment middleware (keep the check
  *inside* the handler, as the starter does, or X402-11 is skipped).
- **Data source**: Horizon (`horizon.stellar.org` / `horizon-testnet.stellar.org`), via `/transactions/{hash}` and
  `/transactions/{hash}/operations` (or `/payments`). Horizon keeps full history; Soroban RPC `getTransaction` only
  keeps a short window. To check during the build: x402 payments themselves are **SAC transfers** (an
  `invoke_host_function`), not classic `payment` operations. Read them from the operation's `asset_balance_changes`
  so Lunas can verify an x402 payment, including the X402-06 tx Wasit itself makes, which makes a good demo.
- Keep `PRICE = "$0.01"` (on mainnet the paid run spends my own or Wasit Labs' funds).
- The seller holds **no Stellar secret key**. Only `payTo` and `OZ_API_KEY`.

### Stretch, only once all required items are green

- A tiny buyer script (`scripts/buy.mjs`) that pays Lunas over x402 and prints the receipt. That makes it "pay *and*
  get paid".
- Deploy on Vercel (`HOST=0.0.0.0`, Deployment Protection off), then the `mainnet-deployed` environment for the
  paid run, if picked as a best builder.

## Plan

**Today, 21 Dec:** apply on Rise In if not done; attend the workshop at 19.00 WITA.

**22 Dec**
1. Create the public GitHub repo `lunas-x402` from this folder:
   `gh repo create lunas-x402 --public --source . --remote origin --push`.
2. Make two testnet accounts (payer + receiver) with a USDC trustline (`npx -y @wasit-dev/cli@0.8.0 wallet create
   --role x402 --fund`, Stellar Lab, faucet.circle.com). The payer must be **test-only**, never an address with
   mainnet funds.
3. Starter Steps 2 to 4 *unchanged* first (`payTo`, read-only, then the testnet paid run) to see a green baseline.
   **Start the UX recording here.** Note every point of friction.
4. Replace the route with the Lunas receipt; update `wasit.config.json` (`body`, `reject`) and `test/routes.test.mjs`.

**23 Dec**
5. Re-run testnet 01 to 11 → `testnet-run.txt`.
6. Mainnet receiving address (XLM + USDC trustline), mainnet OZ key, then Step 6: `X402_NETWORK=stellar:pubnet npm
   start` + `wasit run --read-only --env mainnet` → `mainnet-read-only.txt`.
7. CI: repo secrets `WASIT_TESTNET_PAYER` and `OZ_MAINNET_API_KEY`; open a PR (for the testnet check + comment); push
   to `main`; run `testnet-full` and `mainnet-read-only` by hand. Collect the three run links.
8. **Open the report issue now**, with whatever is green, and edit it later.

**24 Dec (deadline 23.59 WITA)**
9. README in English (what it sells, for whom, how to run, example receipt). Check every link while logged out.
10. Finish the issue (sections 1 to 3, UX link, version, feedback), paste its link in the Rise In submission.

## Safety rules (from the starter)

- Keys live only in the shell (`read -rs`) or in GitHub secrets, never in files, the issue or on screen.
- Do not run the `curl .../gen` key commands while recording.
- The mainnet payer secret goes only in the shell or in the GitHub *environment* `wasit-mainnet`, never in a
  repository secret.
- Windows: the starter's commands are for bash, so run them in **Git Bash** (`read -rs`, `export` and `tee` work there).
