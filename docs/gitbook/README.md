# Lunice

**Did the payment really land?** Lunice answers that for software.

Send it a Stellar transaction hash and pay one cent in USDC over [x402](https://developers.stellar.org/docs/build/agentic-payments/x402). Lunice reads the ledger and returns a receipt that says `PAID`, `FAILED` or `NOT_FOUND`, along with the ledger number, the time it closed and every transfer inside it.

In plain words, it is like asking a bank whether a transfer cleared, except the bank is a public ledger, the one asking is software, and the answer costs a cent.

## Who it is for

- **Agents that get paid.** Before an agent ships a file, unlocks a service or releases an escrow, it can check that the money arrived.
- **Bookkeeping bots.** One call turns a hash into a structured, readable receipt, in English or Indonesian.
- **Services with human customers.** Each receipt has a [page people can check](api/verify-page.md) and save as a PDF, with your service's name on it.
- **x402 sellers.** x402 settles through Stellar Asset Contract transfers, which a plain payment feed misses. Lunice reads them.

## Start here

- [For everyone](how-to-use/everyone.md): check a payment with a link, free.
- [For developers](how-to-use/developers.md): check payments from your own service.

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
