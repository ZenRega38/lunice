---
description: >-
  Did the payment really land? Lunice reads the Stellar ledger and answers with
  a receipt, for software and for people.
icon: moon
cover: .gitbook/assets/cover.png
coverY: 0
layout:
  cover:
    visible: true
    size: hero
  title:
    visible: true
  description:
    visible: true
  tableOfContents:
    visible: true
  outline:
    visible: true
  pagination:
    visible: true
---

# Lunice

Send Lunice a Stellar transaction hash and pay one cent in USDC over [x402](https://developers.stellar.org/docs/build/agentic-payments/x402). It reads the ledger and returns a receipt that says `PAID`, `FAILED` or `NOT_FOUND`, along with the ledger number, the time it closed and the transfers inside it.

In plain words, it is like asking a bank whether a transfer cleared, except the bank is a public ledger, the one asking is software, and the answer costs a cent.

<a href="https://lunice.vercel.app/verify/d0083806aaee79a542cc7b0db01820e324a3ca23b9a660927fc410af796dad46" class="button primary">See a real receipt</a> <a href="https://lunice.vercel.app" class="button secondary">Open Lunice</a>

## Start here

<table data-view="cards"><thead><tr><th></th><th></th><th></th><th data-hidden data-card-target data-type="content-ref"></th></tr></thead><tbody>
<tr><td><h3><i class="fa-user">:user:</i></h3></td><td><strong>For everyone</strong></td><td>Check a payment with a link, or make a PDF receipt.</td><td><a href="how-to-use/everyone.md">everyone.md</a></td></tr>
<tr><td><h3><i class="fa-code">:code:</i></h3></td><td><strong>For developers</strong></td><td>Check payments from your own service, in four steps.</td><td><a href="how-to-use/developers.md">developers.md</a></td></tr>
<tr><td><h3><i class="fa-bolt">:bolt:</i></h3></td><td><strong>Quickstart</strong></td><td>Your first paid receipt in one file of Node.</td><td><a href="quickstart.md">quickstart.md</a></td></tr>
<tr><td><h3><i class="fa-circle-check">:circle-check:</i></h3></td><td><strong>The verify page</strong></td><td>What people see, the PDF, and your own name on it.</td><td><a href="api/verify-page.md">verify-page.md</a></td></tr>
<tr><td><h3><i class="fa-arrows-rotate">:arrows-rotate:</i></h3></td><td><strong>The x402 flow</strong></td><td>How a request is paid, and when you are not charged.</td><td><a href="how-it-works/x402-flow.md">x402-flow.md</a></td></tr>
<tr><td><h3><i class="fa-shield-check">:shield-check:</i></h3></td><td><strong>Proof it works</strong></td><td>11 of 11 on mainnet, with transactions you can open.</td><td><a href="project/proof.md">proof.md</a></td></tr>
</tbody></table>

## Who it is for

{% columns %}
{% column width="50%" %}
### <i class="fa-robot">:robot:</i> Agents that get paid

Before an agent ships a file, unlocks a service or releases an escrow, it can check that the money arrived.

### <i class="fa-book">:book:</i> Bookkeeping bots

One call turns a hash into a structured, readable receipt, in English or Indonesian.
{% endcolumn %}

{% column width="50%" %}
### <i class="fa-users">:users:</i> Services with human customers

Each receipt has a [page people can check](api/verify-page.md) and save as a PDF, with your service's name on it.

### <i class="fa-plug">:plug:</i> x402 sellers

x402 settles through Stellar Asset Contract transfers, which a plain payment feed misses. Lunice reads them.
{% endcolumn %}
{% endcolumns %}

<figure><img src=".gitbook/assets/verify-valid.png" alt="The verify page with a green check and the words Transaction valid"><figcaption><p>What a person sees when they open a receipt.</p></figcaption></figure>

{% hint style="info" %}
The receipt is for the payment you asked about, not for the cent you paid Lunice. If Budi pays a coffee shop 5 USDC and the shop asks Lunice, the receipt shows those 5 USDC.
{% endhint %}

## At a glance

| | |
| --- | --- |
| Endpoint | `POST https://lunice.vercel.app/paid` |
| Price | $0.01 USDC per receipt |
| For people | `https://lunice.vercel.app/verify/<hash>`, free |
| Protocol | x402 v2, scheme `exact` |
| Network | `stellar:pubnet` (mainnet) |
| Not charged | malformed hash (`400`), Horizon unreachable (`503`) |
| Source | [github.com/ZenRega38/lunice](https://github.com/ZenRega38/lunice) |

## The name

*Lunas* is Indonesian for "paid in full", the word a shopkeeper stamps on your receipt once you've settled. Lunice is the international spelling of that stamp.

Lunice was built for Wasit Labs' *Build a Mini Agent* program on Stellar (December 2026), on the [Wasit starter](https://github.com/wasit-labs/wasit-starter), and checked with [Wasit](https://github.com/wasit-labs/wasit).
