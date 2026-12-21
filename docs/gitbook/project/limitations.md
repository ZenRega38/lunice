# Limitations

- **Horizon is the only source.** If Horizon is down, Lunice answers `503` and does not charge. There is no second provider yet.
- **Custom Soroban tokens are not listed.** Transfers are read from classic operations and Stellar Asset Contract events.
- **The receipt reports, it does not judge.** Lunice says what the ledger recorded. Whether that matches an invoice is the buyer's call.
- **The cache is per instance.** A cold serverless start reads Horizon again.
- **A hash on the other network is `NOT_FOUND`.** The mainnet seller does not look at testnet.
