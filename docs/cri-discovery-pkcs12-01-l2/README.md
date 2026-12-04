# CRI-DISCOVERY-PKCS12-01 — L2 Adversarial Canaries

| Field | Value |
|---|---|
| Mission | Close Phase B IR **L2** budget/CRL canary gaps |
| Base | `origin/main` tip `5d4c88b7f7f42075d1efe30997c9a87aad4f5ef7` |
| Prior IR | [`../cri-discovery-pkcs12-01-phase-b/independent-review.md`](../cri-discovery-pkcs12-01-phase-b/independent-review.md) — **VERIFIED_WITH_LIMITATIONS** (L2/L3 open) |
| Scope | Adversarial fixtures + tests + wipe-honesty docs — **no collector redesign** |
| IR status | **VERIFIED_WITH_LIMITATIONS** — tip `9a69067…`; residual **L-WALL** (Date.now mock) |
| Holds | CRI-00 · Phase 3 · BENCH · JWKS queue · no live integrations — **unchanged** |

## Pack

| Doc | Role |
|---|---|
| [`implementation-report.md`](./implementation-report.md) | What landed; tip SHA; verification |
| [`canary-matrix.md`](./canary-matrix.md) | L2 canary catalog vs gate §6 |
| [`wipe-honesty.md`](./wipe-honesty.md) | Accurate S6 / pkijs heap residual (L3) |

## Non-goals

- Password brute force / provider shipping  
- Private-key extraction or secret persistence  
- Assurance semantic changes / historical verdict rewrite  
- JKS / JWKS product  
- Redesigning bag doctrine or parser pin  
