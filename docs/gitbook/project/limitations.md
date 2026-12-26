---
description: >-
  What Lunice does not do.
icon: triangle-exclamation
---

# Limitations

- **Horizon is the only source.** If Horizon is down, Lunice answers `503` and does not charge. There is no second provider yet.
- **Custom Soroban tokens are not listed.** Transfers are read from classic operations and Stellar Asset Contract events.
- **The receipt reports, it does not judge.** Lunice says what the ledger recorded. Whether that matches an invoice is the buyer's call.
- **The name on a receipt is not checked.** Anyone can send any `brand`, so the receipt says that Lunice checked the payment and not the name.
- **The verify page is public.** Anyone who has a transaction hash can open its page, as on any Stellar explorer.
- **The cache is per instance.** A cold serverless start reads Horizon again.
- **A hash on the other network is `NOT_FOUND`.** The mainnet seller does not look at testnet.
