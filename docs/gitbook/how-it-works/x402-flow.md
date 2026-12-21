# The x402 flow

One request, paid on the second try.

| Step | Who | What happens |
| --- | --- | --- |
| 1. Ask | agent → Lunice | `POST /paid {"tx": "…"}` with no payment. Nothing is charged. |
| 2. The bill | Lunice → agent | `402 Payment Required`, terms in the `PAYMENT-REQUIRED` header. |
| 3. Pay | agent → Lunice → facilitator | The agent signs a Soroban authorization for $0.01 USDC and resends the request with a `PAYMENT-SIGNATURE` header. The facilitator verifies it. |
| 4. Receipt | Lunice → agent | Lunice looks the hash up and answers `200` with the receipt. The facilitator settles on Stellar and pays the network fee. |

## When you are not charged

The payment middleware settles only answers below `400`. Lunice checks the request after the payment is verified, which means

- a `tx` that is not 64 hex characters gets `400`, and the payment is not settled;
- an unreachable Horizon gets `503`, and the payment is not settled.

A hash the ledger has never seen still costs a cent. `NOT_FOUND` is an answer too, since it tells you the payment did not land.

Wasit's check X402-11 proves this on every run. It sends a valid payment with a request Lunice must refuse, then watches the chain until the authorization expires.
