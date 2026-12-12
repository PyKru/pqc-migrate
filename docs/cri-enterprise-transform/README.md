# CRI-ENTERPRISE-TRANSFORM-01

| Field | Value |
|---|---|
| Mission | Comprehensive CRI enterprise transformation (one PR) |
| Branch | `feat/cri-enterprise-transformation` |
| Baseline tip | recorded in [REVIEW_MAP.md](./REVIEW_MAP.md) |
| Delivery | One coherent PR — human merge only |

## Emphases

1. Enterprise readiness = cryptographic semantics, asset identity, evidence, authorization, operational controls — not SSO/K8s/dashboard/microservice theater.
2. Do not claim all six maturity exits from green CI.
3. One PR delivery boundary with review map + continuous tests.

## Waves in this PR

| Wave | Focus |
|---|---|
| W1 | RI applicability → lab priority ranking feed (Exit 3) |
| W2 | Multi-posture discover→assess→plan golden (Exits 3–4) |
| W3 | Policy anti-silent-downgrade × posture × RI feed |
| W5 | Maturity-exit claim verifier (honesty locks; Exits 5–6 not sealed) |
| Docs | ADR 0002 ranking amendment + this pack |

## Test commands

```bash
npm run test:enterprise-transform
npm run test:discovery-ri-binding
npm run test:platform-golden-path
```

## Holds preserved

SoftHSM ≠ hardware · JWKS Phase 3 STOPPED · invent stream CLOSED · ADR 0002 A/B · no READY seal · no remotes/live cloud/K8s without auth · never export secrets · never self-merge · file-disjoint from CBOM-EX-030 / PR #161 convert surface.
