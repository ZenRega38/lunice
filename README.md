<p align="center">
  <a href="https://lunice.vercel.app"><img src="docs/gitbook/.gitbook/assets/cover.png" alt="Lunice. Did the payment really land?"></a>
</p>

<p align="center">
  <a href="https://github.com/ZenRega38/lunice/actions/workflows/wasit.yml"><img src="https://github.com/ZenRega38/lunice/actions/workflows/wasit.yml/badge.svg?branch=main" alt="Wasit checks"></a>
</p>

<p align="center">
  <a href="https://lunice.vercel.app"><b>Website</b></a> ·
  <a href="https://lunice.gitbook.io/docs"><b>Docs</b></a> ·
  <a href="https://lunice.vercel.app/verify/d0083806aaee79a542cc7b0db01820e324a3ca23b9a660927fc410af796dad46"><b>See a real receipt</b></a> ·
  <a href="https://lunice.vercel.app/openapi.json"><b>OpenAPI</b></a> ·
  <a href="https://lunice.vercel.app/llms.txt"><b>llms.txt</b></a>
</p>

# Lunice

**Did the payment really land?** Receipts for agent payments on Stellar, sold over x402.

Send a Stellar transaction hash and pay $0.01 in USDC. Lunice reads the ledger and returns a receipt that says
`PAID`, `FAILED` or `NOT_FOUND`, with the ledger, the time it closed and every transfer inside it.

<p align="center">
  <a href="https://lunice.vercel.app"><img src="docs/images/landing.png" alt="The Lunice landing page with an example receipt" width="860"></a>
</p>

The name comes from *lunas*, Indonesian for "paid in full", the word a shopkeeper stamps on your receipt.

## How it works

```mermaid
sequenceDiagram
    participant A as Your agent
    participant L as Lunice
    participant S as Stellar
    A->>L: POST /paid with a transaction hash
    L-->>A: 402 and the price
    A->>L: Same request, signed for $0.01 USDC
    L->>S: Read the ledger
    L-->>A: 200 and the receipt
```

A facilitator verifies and settles the payment. The [full flow](https://lunice.gitbook.io/docs/how-it-works/x402-flow)
is in the docs.

## A receipt anyone can check

Every receipt for a transaction on the ledger has a `verifyUrl`: a free page that says if the payment is valid, with a
PDF to save. The page reads the ledger itself, so a link cannot show a made-up payment.

<p align="center">
  <img src="docs/gitbook/.gitbook/assets/verify-scroll.gif" alt="The verify page scrolling from a green check to the receipt" width="720">
</p>

| Not a valid payment | Could not be checked just now | The PDF, with your name on it |
| :---: | :---: | :---: |
| <img src="docs/gitbook/.gitbook/assets/verify-invalid.gif" alt="Red cross: Transaction invalid" width="300"> | <img src="docs/gitbook/.gitbook/assets/verify-unknown.gif" alt="Yellow dash: Not verified yet" width="300"> | <img src="docs/gitbook/.gitbook/assets/receipt-pdf-brand.png" alt="A PDF receipt headed Example Coffee, powered by Lunice" width="130"> |

## Try it

```bash
curl -i -X POST https://lunice.vercel.app/paid \
  -H 'content-type: application/json' \
  -d '{"tx":"4ef50abcafe27312aec5f7697bdce7fd89dd8c7a4d8a68a78fe58c2f0d87df7f"}'
```

You get `402 Payment Required` with the terms in the `PAYMENT-REQUIRED` header. Pay with any x402 client:

```js
import { wrapFetchWithPaymentFromConfig } from "@x402/fetch";
import { createEd25519Signer } from "@x402/stellar";
import { ExactStellarScheme } from "@x402/stellar/exact/client";

const signer = createEd25519Signer(process.env.STELLAR_SECRET_KEY, "stellar:pubnet");
const pay = wrapFetchWithPaymentFromConfig(fetch, {
  schemes: [{ network: "stellar:pubnet", client: new ExactStellarScheme(signer) }],
});
const res = await pay("https://lunice.vercel.app/paid", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ tx: hash, lang: "en" }),
});
console.log(await res.json());
```

Guides: [for everyone](https://lunice.gitbook.io/docs/how-to-use/everyone),
[for developers](https://lunice.gitbook.io/docs/how-to-use/developers).

A malformed hash (`400`) or an unreachable Horizon (`503`) is never charged.

## Proof

Checked with [Wasit](https://github.com/wasit-labs/wasit) 0.8.0:

- Stellar mainnet, paid checks X402-01 to X402-11: **11 of 11 pass**. X402-06 settled 0.01 USDC:
  [mainnet tx](https://stellar.expert/explorer/public/tx/d0083806aaee79a542cc7b0db01820e324a3ca23b9a660927fc410af796dad46), [verify page](https://lunice.vercel.app/verify/d0083806aaee79a542cc7b0db01820e324a3ca23b9a660927fc410af796dad46).
- Stellar testnet, paid checks X402-01 to X402-11: **11 of 11 pass**. X402-06 settled 0.01 USDC:
  [testnet tx](https://stellar.expert/explorer/testnet/tx/fc01e4371cdb8e29ca61e99ca78f1aef236f5324d1f852e95c3fa9626f4102bd).
- Stellar mainnet, read-only checks X402-01 to X402-05: in [Actions](https://github.com/ZenRega38/lunice/actions),
  job "Wasit (mainnet, read-only)".

Wasit means referee in Indonesian. To test Lunice it paid for a request, and Lunice returns `PAID` for that very
payment. More in [Proof it works](https://lunice.gitbook.io/docs/project/proof).

## Run it

Node 22 or later.

```bash
npm ci
npm test
npm run preview          # landing page + a real 402 on http://127.0.0.1:4410, nothing can settle
npm start                # testnet seller on 127.0.0.1:4413 (public facilitator, no key)
X402_NETWORK=stellar:pubnet OZ_API_KEY=... npm start   # mainnet seller on 127.0.0.1:4414
```

The receiving address is `pinned.payTo` in `wasit.config.json`. The seller holds no Stellar secret key:
OpenZeppelin Channels verifies and settles payments and pays the fee.

| Path | What it is |
| --- | --- |
| `src/receipt.mjs` | Horizon lookup, transfers (classic and Stellar Asset Contract), the receipt |
| `src/routes.mjs` | `POST /paid` behind the x402 middleware, `/verify/<hash>`, `/health`, `/openapi.json`, `/llms.txt` |
| `src/verify.html` | The verify page; its script, styles and QR library are in `public/` |
| `public/` | Landing page |
| `wasit.config.json` | Wasit environments (testnet, mainnet) and the `reject` case for X402-11 |
| `.github/workflows/wasit.yml` | Wasit in CI: testnet on every PR, mainnet read-only on push to `main` |
| `docs/gitbook/` | The documentation site |

Built for Wasit Labs' *Build a Mini Agent* program on Stellar, on the
[Wasit starter](https://github.com/wasit-labs/wasit-starter) (its original README is in
[docs/STARTER-README.md](docs/STARTER-README.md)). MIT license.
