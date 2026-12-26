---
description: >-
  Your first paid receipt in one file of Node, and how to see the price without paying.
icon: bolt
---

# Quickstart for agents

You need a Stellar account with a USDC trustline and a little USDC. No XLM is needed for fees, because the facilitator pays them.

## Node

```bash
npm install @x402/fetch @x402/stellar
```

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
  body: JSON.stringify({ tx: "<64-hex transaction hash>", lang: "en" }),
});
console.log(await res.json());
```

The answer has a `verifyUrl`: a page you can give to a person, with a receipt they can save as a PDF. See [The verify page](api/verify-page.md).

{% hint style="warning" %}
Keep the secret key in the environment, never in code or a repository.
{% endhint %}

## See the bill without paying

```bash
curl -i -X POST https://lunice.vercel.app/paid \
  -H 'content-type: application/json' -d '{"tx":"<hash>"}'
```

The answer is `402 Payment Required`, with the terms in the `PAYMENT-REQUIRED` header as base64 JSON:

```json
{
  "x402Version": 2,
  "accepts": [{
    "scheme": "exact",
    "network": "stellar:pubnet",
    "amount": "100000",
    "asset": "CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75",
    "payTo": "G…",
    "maxTimeoutSeconds": 60
  }]
}
```

`amount` is in base units. USDC has 7 decimals, so `100000` is $0.01.
