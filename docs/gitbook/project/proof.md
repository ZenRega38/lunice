---
description: >-
  Wasit's checks on mainnet and testnet, with transactions you can open yourself.
icon: shield-check
---

# Proof it works

Lunice is checked with [Wasit](https://github.com/wasit-labs/wasit), the x402 conformance tool, from the terminal and in [GitHub Actions](https://github.com/ZenRega38/lunice/actions).

| | |
| --- | --- |
| **11 of 11** | Paid checks passed on Stellar mainnet |
| **11 of 11** | Paid checks passed on Stellar testnet |
| **$0.01** | Settled on mainnet, for one paid request |

## Stellar mainnet, paid checks: 11 of 11

X402-01 to X402-11 all pass against `https://lunice.vercel.app`. Wasit 0.8.0, 2026-12-27 (WITA). X402-06 settled one payment of 0.01 USDC: [verify page](https://lunice.vercel.app/verify/d0083806aaee79a542cc7b0db01820e324a3ca23b9a660927fc410af796dad46), [stellar.expert](https://stellar.expert/explorer/public/tx/d0083806aaee79a542cc7b0db01820e324a3ca23b9a660927fc410af796dad46).

For this run the seller's receiving address was Wasit Labs' own, as they asked of their mainnet testers. The full output is in [the report issue](https://github.com/wasit-labs/wasit/issues/105#issuecomment-8099430655), and the run was [recorded](https://youtu.be/AZxqr_Q3qh8) (in Indonesian, with subtitles).

## Stellar testnet, paid checks: 11 of 11

| Check | Result |
| --- | --- |
| X402-01 402 Response Status | PASS |
| X402-02 Payment Header Present | PASS |
| X402-03 Header Payload Decodable | PASS |
| X402-04 Required Fields Present | PASS |
| X402-05 Network Identifier Valid | PASS |
| X402-06 Signature Resubmit Accepted | PASS |
| X402-07 Invalid Signature Rejected | PASS |
| X402-08 Payment Replay Rejected | PASS |
| X402-09 Underpayment Rejected | PASS |
| X402-10 Expired Authorization Rejected | PASS |
| X402-11 Rejected Request Not Settled | PASS |

Wasit 0.8.0, 2026-12-21. X402-06 settled one payment of 0.01 USDC: [stellar.expert](https://stellar.expert/explorer/testnet/tx/fc01e4371cdb8e29ca61e99ca78f1aef236f5324d1f852e95c3fa9626f4102bd).

## Wasit checks Lunice, Lunice checks Wasit

*Wasit* is Indonesian for referee. To test Lunice on testnet, Wasit paid it a test cent. That payment is a Stellar transaction like any other, so Lunice wrote a receipt for it. It is the example in [POST /paid](../api/paid.md).

## Stellar mainnet, read-only checks

X402-01 to X402-05 against the mainnet seller pass, 5 of 5, from the terminal on 2026-12-21 and in the job "Wasit (mainnet, read-only)" of the [Actions tab](https://github.com/ZenRega38/lunice/actions).
