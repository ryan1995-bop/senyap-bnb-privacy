# Senyap — Private Payroll with Selective-Disclosure Receipts

**BNB Chain Privacy Hackathon · AnomaPay track: Onchain Privacy Made Easy**

Payroll on a public chain exposes every salary to competitors, coworkers, and scammers. Fully private payroll creates the opposite problem: employees cannot prove income to a bank, landlord, or tax office.

Senyap solves both. The employer shields USDT into the AnomaPay pool (**mint**), pays each employee shielded (**transfer** — amount and parties hidden on-chain), and anchors one commitment root per payroll batch on BNB Smart Chain. Each employee receives a **selective-disclosure receipt**: opening only their own commitment (amount + salt + Merkle proof) proves their income against the anchored root, revealing nothing about coworkers or total payroll. Employees unshield when they choose (**burn**).

## How it maps to AnomaPay
| Senyap step | AnomaPay operation |
|---|---|
| Employer funds payroll | Mint: EVM → shielded pool (Permit2 → forwarder) |
| Salary payment | Transfer: shielded → shielded, ZK proof, change note automatic |
| Employee cashes out | Burn: shielded pool → EVM wallet |
| Income proof | Commitment opening vs anchored Merkle root (SenyapAnchor.sol) |

## What stays private / visible
- **Hidden:** salary amounts, who got paid, total payroll, other employees.
- **Visible:** batch commitment root, employee count, shield/unshield addresses (same boundary AnomaPay documents).
- **Selective:** an employee reveals only their own amount + salt to a verifier.

## Run it (Node ≥ 18, zero dependencies)
```bash
npm test    # 10 tests: commitments, nullifier double-spend, receipts, tamper
npm run demo
npm start   # web UI on localhost:3000
```

## Honest status & roadmap
This prototype simulates the shielded pool locally (commitments, nullifiers, Merkle receipts are real cryptography; the pool is not yet the live AnomaPay backend). Next: integrate `@anomaorg/anoma-app-sdk` (`TransferBuilder`, `TransferBackendClient`) on BNB Smart Chain, deploy `SenyapAnchor` to BSC testnet, add employer dashboard + employee receipt wallet. Built LLM-assisted, as the AnomaPay track explicitly welcomes.
