---
description: >-
  The parts of Stellar that Lunice uses, and what each one does.
icon: cubes
---

# Stellar components

| Component | Role in Lunice |
| --- | --- |
| **USDC** (Circle) | The price. Mainnet asset `USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN`, contract `CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75`. |
| **Soroban authorization** | What the buyer signs: one `transfer` of $0.01, valid for 60 seconds. |
| **Stellar Asset Contract** | Moves the USDC when the payment settles. |
| **OpenZeppelin Channels** | The x402 facilitator. It verifies and settles each payment and pays the network fee, so Lunice holds no secret key. |
| **Horizon** | Where Lunice reads transactions and their transfers. |
| **CAIP-2 network ids** | `stellar:pubnet` and `stellar:testnet`, as x402 v2 requires. |
