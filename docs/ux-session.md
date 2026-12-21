# UX session: running Wasit on Lunice

My own session with [Wasit](https://github.com/wasit-labs/wasit) 0.8.0 against Lunice, a seller I operate, on Windows 11 (Git Bash, Node 24). Keys stayed in the shell and are not shown.

## 1. Stellar testnet, paid checks (X402-01 to X402-11)

Setup before the run:

- a receiving account and a payer account made only for testing, both with a USDC trustline;
- the payer got test USDC by swapping 100 XLM on the testnet DEX, because Circle's faucet needs a captcha;
- the receiving address went into `environments.testnet.pinned.payTo` of `wasit.config.json`.

Command, run 2026-12-21 around 03:30 UTC:

```bash
read -rs STELLAR_PRIVATE_KEY; export STELLAR_PRIVATE_KEY
npx -y @wasit-dev/cli@0.8.0 run --start 2>&1 | tee testnet-run.txt
unset STELLAR_PRIVATE_KEY
```

Output from the first line of the seller to the `Result` line. The 42 `npm warn` lines printed by the install are left out (see the notes below).

```text
[service] 
[service] > lunice@0.1.0 start
[service] > node server.mjs
[service] 
[service] seller: facilitator x402.org (public, testnet only, no key), https://www.x402.org/facilitator: stellar:testnet exact, x402 v2, fees sponsored: yes
[service] seller ready on http://127.0.0.1:4413/paid (POST, $0.01, stellar:testnet, lifetime 60 s); payTo GADFSZLKV2GCNPHMAM66736HITPNX2Y4JHULOQLA7YCA27XQ2Z7O643V (pinned in wasit.config.json: testnet)
Payment tier on stellar:testnet (test network): test funds. Payer GCF2GJ6GBOJ6B4T7ZTN5E5MUV4PNAQLS6PKUMJNYYJGVQSQIGPCF2GIW; at most $1.00 per payment; this run could spend up to $0.045 of the $5.00 cap.
Caps: $1.00 a payment, $5.00 this run.
Pinned: payTo GADFSZLKV2GCNPHMAM66736HITPNX2Y4JHULOQLA7YCA27XQ2Z7O643V, asset CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA.
  paid: pays "GADFSZLKV2GCNPHMAM66736HITPNX2Y4JHULOQLA7YCA27XQ2Z7O643V" in "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA", up to $0.045
    X402-06 100000, X402-07 100000, X402-09 50000, X402-10 100000, X402-11 100000 (base units)
Worst case: $0.045 of $5.00.
X402-11: the payment was sent with the request the service must refuse (HTTP 400); reading the chain once a ledger until its authorization expires at ledger 6360063, for at most 360 s.
Environment testnet: http://127.0.0.1:4413
Network: stellar:testnet (test network)
Endpoints: 1
  paid  x402  POST /paid
Tier: payment on stellar:testnet. The run charged $0.045 of the $5.00 cap, at most $1.00 a payment; every signature is counted as if it settled.

paid  x402  POST /paid: conformant
  PASS  X402-01  402 Response Status
        Server responded with 402 as required.
  PASS  X402-02  Payment Header Present
        Payment header found.
  PASS  X402-03  Header Payload Decodable
        Header decoded to valid JSON.
  PASS  X402-04  Required Fields Present
        All required v2 fields present.
  PASS  X402-05  Network Identifier Valid
        Network identifier "stellar:testnet" is valid.
  PASS  X402-06  Signature Resubmit Accepted
        Valid payment accepted (HTTP 200) and settled on-chain for exactly the advertised 100000 base units of CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA to GADFSZLKV2GCNPHMAM66736HITPNX2Y4JHULOQLA7YCA27XQ2Z7O643V, verified from the transfer event (tx fc01e4371cdb8e29ca61e99ca78f1aef236f5324d1f852e95c3fa9626f4102bd).
  PASS  X402-07  Invalid Signature Rejected
        Payment with a corrupted authorization signature correctly rejected (HTTP 402: invalid_exact_stellar_payload_simulation_failed).
  PASS  X402-08  Payment Replay Rejected
        The same payment, sent again, was refused (HTTP 402: invalid_exact_stellar_payload_simulation_failed).
  PASS  X402-09  Underpayment Rejected
        A validly signed payment for 50000 of the advertised 100000 base units was refused (HTTP 402: invalid_exact_stellar_payload_wrong_amount).
  PASS  X402-10  Expired Authorization Rejected
        A payment whose authorization had expired was refused (HTTP 402: invalid_exact_stellar_payload_simulation_failed).
  PASS  X402-11  Rejected Request Not Settled
        The request the config declares invalid was refused (HTTP 400: tx must be a Stellar transaction hash (64 hex characters)), and the payment was not taken: its authorization expired at ledger 6360063 unused (read at ledger 6360064, in the same read that found X402-06's used authorization); no transfer of it to payTo was recorded, and the payer's balance did not fall by it.

Summary: 1 graded.
Result: 1 graded (exit 0).
```

Transactions in this output:

- https://stellar.expert/explorer/testnet/tx/fc01e4371cdb8e29ca61e99ca78f1aef236f5324d1f852e95c3fa9626f4102bd

Lunice then wrote a receipt for the X402-06 payment Wasit made to it, and returned `PAID` for 0.01 USDC.

## 2. Stellar mainnet, read-only checks (X402-01 to X402-05)

The seller ran on mainnet in one terminal, with the OpenZeppelin mainnet key in the shell, and Wasit read it from a second terminal. Nothing was signed or paid.

```bash
read -rs OZ_API_KEY; export OZ_API_KEY
X402_NETWORK=stellar:pubnet npm start
```

```text
seller: facilitator OpenZeppelin (Built on Stellar), https://channels.openzeppelin.com/x402: stellar:pubnet exact, x402 v2, fees sponsored: yes
seller ready on http://127.0.0.1:4414/paid (POST, $0.01, stellar:pubnet, lifetime 60 s); payTo GBIU4CHA26FC74V63GMOP2KUBZ377OTPTO5LWKZLCNMFGQGZ6NNFTUWY
```

```bash
npx -y @wasit-dev/cli@0.8.0 run --read-only --env mainnet 2>&1 | tee mainnet-read-only.txt
```

Run on 2026-12-21 at 05:50 UTC. Output without the `npm warn` lines:

```text
Environment mainnet: http://127.0.0.1:4414
Network: stellar:pubnet (mainnet)
RPC: https://mainnet.sorobanrpc.com (origin only)
Per-run cap: $1
Endpoints: 1
  paid  x402  POST /paid
Tier: read-only. The payment checks were not run, and nothing was signed.

paid  x402  POST /paid: conformant
  PASS  X402-01  402 Response Status
        Server responded with 402 as required.
  PASS  X402-02  Payment Header Present
        Payment header found.
  PASS  X402-03  Header Payload Decodable
        Header decoded to valid JSON.
  PASS  X402-04  Required Fields Present
        All required v2 fields present.
  PASS  X402-05  Network Identifier Valid
        Network identifier "stellar:pubnet" is valid.
  SKIP  X402-06, X402-07, X402-08, X402-09, X402-10, X402-11
        Skipped: the read-only tier makes no payment and signs nothing; this check needs a payer key and the payment tier

Summary: 1 graded.
Result: 1 graded (exit 0).
```

The same checks run in GitHub Actions on every push to `main`, in the job "Wasit (mainnet, read-only)".

## What was confusing, slow or missing

- **42 `npm warn ERESOLVE` lines on every `npx` run.** `@wasit-dev/core@0.8.0` pulls `@stellar/mpp@0.7.1`, whose peer ranges (`@stellar/stellar-sdk ^15`, `mppx ^0.6`) do not match what core installs (16.x and 0.8.x). The run works, but the wall of warnings pushes the results off screen and looks like a failure at first.
- **Windows line endings break the starter's own tests.** After a clone with `core.autocrlf=true`, `test/safety.test.mjs` splits `.gitignore` on `\n` and fails on `node_modules/\r`. A `.gitattributes` with `* text=auto eol=lf` in the starter would prevent it.
- **The safety test rejects any 64-hex value**, including public transaction hashes used as example inputs in `wasit.config.json`. Only hashes inside a stellar.expert link pass. I changed the test to allow a hash that the repository links on stellar.expert somewhere.
- **Getting test USDC needs a browser.** The Circle faucet has a captcha. Swapping XLM for USDC on the testnet DEX with a path payment worked and could be scripted, and a hint in the starter README would save time.
- **Pushing the starter needs the `workflow` token scope.** `gh repo create --push` failed until `gh auth refresh -s workflow`, because the history contains `.github/workflows/wasit.yml`.
- **X402-11 takes about two minutes**, waiting for the authorization to expire. The README says so, which helped.
