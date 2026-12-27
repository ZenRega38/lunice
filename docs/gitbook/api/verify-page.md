---
description: >-
  The page that tells a person if a payment is valid, with a PDF receipt.
icon: circle-check
---

# The verify page

`https://lunice.vercel.app/verify/<hash>` · free

The API answers software. This page answers people: is this payment valid? Every `POST /paid` answer for a transaction on the ledger links to it in `verifyUrl`.

<a href="https://lunice.vercel.app/verify/d0083806aaee79a542cc7b0db01820e324a3ca23b9a660927fc410af796dad46" class="button primary">Open a real mainnet payment</a>

## What it says

| Sign | Meaning |
| --- | --- |
| Green check | The transaction is on the ledger and succeeded |
| Red cross | It failed, this network has no such transaction, or the ID is malformed |
| Yellow dash | The ledger could not be read, so the page claims nothing. Reload to try again |

<figure><img src="../.gitbook/assets/verify-valid.gif" alt="The verify page with a green check and the words Transaction valid"><figcaption><p>Green check: a payment of 0.01 USDC on mainnet.</p></figcaption></figure>

<figure><img src="../.gitbook/assets/verify-invalid.gif" alt="The verify page with a red cross and the words Transaction invalid"><figcaption><p>Red cross: Stellar has no transaction with this ID.</p></figcaption></figure>

<figure><img src="../.gitbook/assets/verify-unknown.gif" alt="The verify page with a yellow dash and the words Not verified yet"><figcaption><p>Yellow dash: the ledger could not be read, so nothing is claimed.</p></figcaption></figure>

## The details

Scroll down for the receipt: amount, time, sender, receiver, ledger and the verification ID, which is the transaction hash. USDC that was not issued by Circle is marked, and so is a payment on the test network.

<figure><img src="../.gitbook/assets/verify-scroll.gif" alt="The verify page scrolling from the green check down to the receipt"><figcaption><p>Scroll down, or choose <strong>See the details</strong>, for the receipt.</p></figcaption></figure>

The page is in English and Indonesian. Add `?lang=en` or `?lang=id` to choose; without it, the browser's language decides.

## The PDF

The button under the receipt opens the print dialog, where you can preview it or save it as a PDF. The PDF carries a small QR code. Scan it or click it to open the verify page again, so whoever holds the PDF can check it against the ledger.

<figure><img src="../.gitbook/assets/receipt-pdf.png" alt="A PDF receipt with a QR code" width="315"><figcaption><p>A receipt as a PDF.</p></figcaption></figure>

## Your name on the receipt

Send `brand` and `site` with your request:

```json
{ "tx": "<64-hex transaction hash>", "brand": "Example Coffee", "site": "coffee.example.com" }
```

Your name goes at the top and "Powered by Lunice" at the bottom. The receipt also says that Lunice checked the payment and not the name, because anyone can send any name. The QR code opens the page without your name on it.

<figure><img src="../.gitbook/assets/receipt-pdf-brand.png" alt="A PDF receipt headed Example Coffee, with Powered by Lunice at the bottom" width="315"><figcaption><p>The same payment with a made-up service name.</p></figcaption></figure>

## Nothing is stored

The hash is the ID and the ledger is the record. The browser reads the ledger each time the page opens and makes the PDF when someone asks for it. A link carries only the hash, the language and the optional name, so it cannot show a made-up payment. An edited PDF can, which is why the QR code is there.
