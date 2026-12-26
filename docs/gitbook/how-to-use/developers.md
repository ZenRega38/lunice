---
description: >-
  Check payments from your own service, from the hash to the customer's receipt.
icon: code
---

# For developers

## Before you start

- Node 22 or later.
- A Stellar **mainnet** account that pays for the checks, with a USDC trustline and some USDC. Each check costs $0.01. No XLM is spent on fees, but the account needs its minimum balance.
- The secret key of that account in the environment variable `STELLAR_SECRET_KEY`. Use an account made only for this, with a small balance.

```bash
npm install @x402/fetch @x402/stellar
```

## From hash to receipt

{% stepper %}
{% step %}
### Get the transaction hash

The hash is the 64-character ID of the payment you want to check. Your customer can send it to you, or your wallet or payment code returns it after paying.
{% endstep %}

{% step %}
### Ask Lunice

```js
import { wrapFetchWithPaymentFromConfig } from "@x402/fetch";
import { createEd25519Signer } from "@x402/stellar";
import { ExactStellarScheme } from "@x402/stellar/exact/client";

const signer = createEd25519Signer(process.env.STELLAR_SECRET_KEY, "stellar:pubnet");
const pay = wrapFetchWithPaymentFromConfig(fetch, {
  schemes: [{ network: "stellar:pubnet", client: new ExactStellarScheme(signer) }],
});

export async function getReceipt(hash) {
  const res = await pay("https://lunice.vercel.app/paid", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ tx: hash, lang: "en", brand: "Example Coffee", site: "coffee.example.com" }),
  });
  if (!res.ok) throw new Error(`Lunice answered ${res.status}`);
  return res.json();
}
```

`brand` and `site` are optional. They put your name at the top of the customer's receipt.
{% endstep %}

{% step %}
### Check that it is your payment

`PAID` means the transaction succeeded. It does not mean the money came to you, or that the amount is right. Check the receiver, the asset and the amount yourself:

```js
const MY_ADDRESS = "G…";
const USDC = "USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";

export function isPaidToMe(receipt, price) {
  return receipt.status === "PAID" && receipt.transfers.some(
    (t) => t.to === MY_ADDRESS && t.asset === USDC && Number(t.amount) >= price,
  );
}
```

Two more things to do on your side:

- **Accept each hash once.** Save the hashes you have accepted, or a customer can use one payment for two orders.
- **Compare the whole asset**, not only the code. Anyone can issue a token called USDC.
{% endstep %}

{% step %}
### Give your customer the receipt

```js
const receipt = await getReceipt(hash);
if (isPaidToMe(receipt, 5)) {
  // unlock the order, then show or send this link
  console.log(receipt.verifyUrl);
}
```

`verifyUrl` opens [the verify page](../api/verify-page.md), where your customer can save the receipt as a PDF.
{% endstep %}
{% endstepper %}

## When something goes wrong

| You get | What it means | What to do |
| --- | --- | --- |
| `NOT_FOUND` | Mainnet has no such transaction (charged) | If it was just sent, wait a few seconds and ask again |
| `FAILED` | It is on the ledger but nothing moved (charged) | Ask the customer to pay again |
| `400` | The hash, `lang`, `brand` or `site` is malformed (not charged) | Fix the request. The answer says which field |
| `402` after paying | The payment was not accepted | Check the USDC balance and the trustline of the paying account |
| `503` | The ledger could not be read (not charged) | Try again later |

To see the price and terms without paying, see [the bill](../quickstart.md#see-the-bill-without-paying).
