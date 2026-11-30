# Competitive executive summary — PQC Migrate `0.1.0`

**Date (UTC):** 2026-11-30  
**Audience:** design partners / technical evaluators  
**Evidence basis:** public competitor materials (**SV/DS/M**) + repo-verified PQC Migrate behavior (**RV**), including independent reproduction of `npm run demo:migration-readiness`.

Companions: [`competitive-landscape.md`](./competitive-landscape.md) · [`competitive-capability-matrix.md`](./competitive-capability-matrix.md) · [`product-differentiation.md`](./product-differentiation.md) · [`migration/operational-readiness-verification.md`](./migration/operational-readiness-verification.md)

---

## One-line position

**Local-first hybrid migration planning and honesty evidence** — competitive for that job; **not** a replacement for commercial multi-sensor/CA platforms; readiness demo is **executable but not production orchestration**.

---

## What was independently verified today

| Item | Result |
|------|--------|
| Claim: `demo:migration-readiness` 22/22 | **Reproduced** (22 pass / 0 fail) |
| Five readiness areas | All **pass** |
| Classical / hybrid / PQ crypto paths | **Actual** encrypt/decrypt (**RV**) |
| Silent downgrade refusal | **Actual** policy enforcement (**RV**) |
| Rollback | **Executable** in-memory checkpoint restore (**RV**) |
| Inventory | Real scanner on **synthetic** `examples/migration-demo-app` |
| Production orchestration? | **No** — ephemeral state; fixture estate; partial evidence binding; weak provider-outage step |

---

## Versus the seven peers (job-aware)

| Peer | Primary job | vs PM readiness demo |
|------|-------------|----------------------|
| **PQC-MAT** | Code/network → CBOM → score | Stronger CBOM/discovery depth (**SV**); weaker hybrid provider migration loop (**NO** vs PM **RV** demo) |
| **OQS** | PQ primitives / protocol integrations | Owns algorithms (**SV**); does not own estate planning demo loop |
| **pqcscan** | Network PQC support probing | Owns perimeter probes (**SV**); not hybrid rewrap/rollback |
| **DigiCert Quantum Central** | Enterprise cert/remediation platform | Broader CA/remediation (**DS**); PM does not compete as CA |
| **IBM Quantum Safe** | Explorer CBOM + Guardium CM posture | Broader enterprise ingest (**DS**); PM local planning niche |
| **SandboxAQ AQtive Guard** | Multi-sensor posture + impact | Broader runtime/sensors (**DS**); PM does not own that job |
| **CycloneDX CBOM / CBOMkit** | Interchange standard + tooling | PM still **missing** CBOM emit/ingest (**RV** gap) |

---

## Decisions for evaluators

1. **Accept** the readiness demo as proof that hybrid transition, anti-downgrade, and checkpoint restore **run in this repo**.  
2. **Reject** any reading that “22/22” equals production migration orchestration.  
3. **Prioritize** CBOM interchange next if enterprise interchange is the adoption blocker.  
4. **Compose** with pqcscan/OQS/CBOMkit rather than cloning them.

---

## Assurance boundary

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.
