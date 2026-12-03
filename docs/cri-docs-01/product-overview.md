# Product overview — CRI / pqc-migrate

## One sentence

**CRI — Cryptographic Resilience Intelligence** is the platform vision for staying resilient as cryptographic assumptions change; **`pqc-migrate`** is the open-source, local-first package that ships usable discovery, assessment, planning, and assurance engines today.

## Names

| Name | What it is |
|------|------------|
| **CRI** | Platform / lifecycle identity across resilience domains |
| **CRI-RI** | Research-intelligence capability *inside* CRI (lab/partial on tip) |
| **`pqc-migrate`** | npm package + CLI name (`0.1.0`, `"private": true`) — **rename deferred** |

Do not narrate a completed product rename. Do not treat CRI-RI as the whole platform.

## What you can do on tip (synthetic / local)

1. Discover cryptographic assets in a local estate or Model B discovery lab.  
2. Assess and prioritize with an operator-selected risk posture (`baseline` \| `elevated` \| `emergency`).  
3. Plan hybrid → PQ waves with custody honesty (SoftHSM fixture, no auto cert replace).  
4. Export / validate CycloneDX 1.6 CBOM.  
5. Run certificates filesystem discovery with shared evidence provenance overlay (≠ certification).  
6. Prove local migration readiness (**26/26**) and assurance fail-closed demos (**5/5**).

Evidence: [`captures/SUMMARY.json`](./captures/SUMMARY.json) · truth matrix: [`documentation-truth-matrix.md`](./documentation-truth-matrix.md).

## What this is not

- Drop-in RSA replacement or “RSA-2048 is classically broken today”  
- FIPS 140-3 / Common Criteria / enterprise certification  
- Production threat-intel feed or org-authoritative CONFIRMED alerts (CRI-00 **EXTERNAL_HOLD**)  
- Automatic production certificate or key replacement (**FORBIDDEN**)  
- Fleet production orchestration or continuous-ingestion-ready  
- Cloud collectors or complete enterprise discovery  

## Where to go next

| Audience | Start here |
|----------|------------|
| Operator | [`quick-start.md`](./quick-start.md) → [`end-to-end-walkthrough.md`](./end-to-end-walkthrough.md) |
| Contributor | [`developer-onboarding.md`](./developer-onboarding.md) |
| Architect | [`architecture.md`](./architecture.md) · [`../design/architecture.md`](../design/architecture.md) · [`../../CONTRACTS.md`](../../CONTRACTS.md) |
| Compliance / holds | [`../external-holds/`](../external-holds/) · [`../../LIMITATIONS.md`](../../LIMITATIONS.md) |
