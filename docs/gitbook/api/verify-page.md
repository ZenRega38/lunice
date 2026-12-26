# The verify page

`https://lunice.vercel.app/verify/<hash>` · free

The API answers software. This page answers people: is this payment valid? Every `POST /paid` answer for a transaction on the ledger links to it in `verifyUrl`.

[Open the page for a real mainnet payment](https://lunice.vercel.app/verify/d0083806aaee79a542cc7b0db01820e324a3ca23b9a660927fc410af796dad46).

## What it says

| Sign | Meaning |
| --- | --- |
| Green check | The transaction is on the ledger and succeeded |
| Red cross | It failed, this network has no such transaction, or the ID is malformed |
| Yellow dash | The ledger could not be read, so the page claims nothing. Reload to try again |

Scroll down for the receipt: amount, time, sender, receiver, ledger and the verification ID, which is the transaction hash. USDC that was not issued by Circle is marked, and so is a payment on the test network.

The page is in English and Indonesian. Add `?lang=en` or `?lang=id` to choose; without it, the browser's language decides.

## The PDF

The button under the receipt opens the print dialog, where you can preview it or save it as a PDF. The PDF carries a small QR code. Scan it or click it to open the verify page again, so whoever holds the PDF can check it against the ledger.

## Your name on the receipt

Send `brand` and `site` with your request:

```json
{ "tx": "<64-hex transaction hash>", "brand": "Example Coffee", "site": "coffee.example.com" }
```

Your name goes at the top and "Powered by Lunice" at the bottom. The receipt also says that Lunice checked the payment and not the name, because anyone can send any name. The QR code opens the page without your name on it.

## Nothing is stored

The hash is the ID and the ledger is the record. The browser reads the ledger each time the page opens and makes the PDF when someone asks for it. A link carries only the hash, the language and the optional name, so it cannot show a made-up payment. An edited PDF can, which is why the QR code is there.
