---
description: >-
  Where a receipt comes from, and which transfers it lists.
icon: book-open
---

# Reading the ledger

Lunice reads [Horizon](https://developers.stellar.org/docs/data/apis/horizon), which keeps the full history of the network. Soroban RPC keeps only a short window, so an older payment could not be confirmed from it.

For each hash Lunice asks for:

1. `GET /transactions/{hash}`. A `404` means `NOT_FOUND`; otherwise `successful` decides `PAID` or `FAILED`.
2. `GET /transactions/{hash}/operations` for the transfers.

## Which transfers count

| Operation | Read from |
| --- | --- |
| `payment`, path payments | `from`, `to`, `amount`, asset |
| `create_account` | `funder`, `account`, `starting_balance` (XLM) |
| `invoke_host_function` | `asset_balance_changes` of type `transfer` |

The last row matters for x402. A payment settles as a Stellar Asset Contract `transfer` inside a contract call, not as a classic `payment` operation, and Horizon exposes it in `asset_balance_changes`.

A failed transaction moves nothing, so its receipt has no transfers. Found transactions never change, so Lunice keeps the last 500 in memory.
