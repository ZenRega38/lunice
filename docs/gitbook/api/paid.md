---
description: >-
  Ask for a receipt. $0.01 USDC over x402.
icon: receipt
---

# POST /paid

`POST https://lunice.vercel.app/paid` · $0.01 USDC · x402 v2

## Request

```json
{ "tx": "<64-hex transaction hash>", "lang": "en" }
```

| Field | Required | |
| --- | --- | --- |
| `tx` | yes | Stellar transaction hash, 64 hex characters |
| `lang` | no | `en` (default) or `id`, for the `summary` sentence |
| `brand` | no | Your service's name, up to 40 characters: the heading of the `verifyUrl` page |
| `site` | no | Your site under that name, as a host name such as `shop.example.com`. Needs `brand` |

## Response `200`

This is a real receipt, for the payment Wasit made to Lunice during its own test run.

```json
{
  "status": "PAID",
  "network": "stellar:testnet",
  "hash": "fc01e437…02bd",
  "ledger": 6360039,
  "closedAt": "2026-12-21T03:30:51Z",
  "source": "GC6CSXBV4C6RL3HEDTW57KXYXSSXKAWKGYDEOSATXM3XNKXSR2VRYN3K",
  "fee": "11853",
  "memo": null,
  "transfers": [
    {
      "from": "GCF2GJ6GBOJ6B4T7ZTN5E5MUV4PNAQLS6PKUMJNYYJGVQSQIGPCF2GIW",
      "to": "GADFSZLKV2GCNPHMAM66736HITPNX2Y4JHULOQLA7YCA27XQ2Z7O643V",
      "amount": "0.0100000",
      "asset": "USDC:GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5"
    }
  ],
  "explorer": "https://stellar.expert/explorer/testnet/tx/fc01e4371cdb8e29ca61e99ca78f1aef236f5324d1f852e95c3fa9626f4102bd",
  "summary": "Paid. Ledger 6360039 recorded 0.0100000 USDC at 2026-12-21T03:30:51Z.",
  "verifyUrl": "https://lunice.vercel.app/verify/fc01e437…02bd?lang=en"
}
```

`verifyUrl` opens the same receipt as a page for people, in English or Indonesian, with a button that saves it as a PDF. The page reads the ledger itself, so a link cannot show a made-up payment. It is `null` when the status is `NOT_FOUND`. More in [The verify page](verify-page.md).

With `brand` and `site`, the page carries your name at the top and "Powered by Lunice" at the bottom. It also says that Lunice checked the payment and not the name, because anyone can send any name.

| `status` | Meaning |
| --- | --- |
| `PAID` | On the ledger and successful |
| `FAILED` | On the ledger, failed, nothing moved |
| `NOT_FOUND` | This network has no transaction with this hash |

## Other answers

| Code | When | Charged |
| --- | --- | --- |
| `402` | No payment, or an invalid one | no |
| `400` | `tx` is not a 64-hex hash, `lang` unknown, `brand` or `site` malformed, body not JSON | no |
| `413` | Body over 16 KB | no |
| `503` | Horizon unreachable | no |
