# Product differentiation — PQC Migrate v0.1.0 (benchmark v3)

**Review date (UTC):** 2026-11-30  
**HEAD:** `c63336da0dda0596e1e980f62e97c62edd79e443`  
**Constraint:** Documentation assessment only. Package remains `0.1.0`. No production code changes.  
**Bases:** [`competitive-landscape.md`](./competitive-landscape.md) · [`competitive-capability-matrix.md`](./competitive-capability-matrix.md) · [`production-orchestration-gap-analysis.md`](./production-orchestration-gap-analysis.md) · [`competitive-benchmark-v3-summary.md`](./competitive-benchmark-v3-summary.md)

---

## Recommended market statement

> **PQC Migrate provides vendor-neutral cryptographic migration intelligence, policy enforcement, and evidence-backed migration validation** — locally, honestly, and without requiring organizations to replace their scanner, CA, or sensor stack.

This is **more differentiated** than positioning as another PQC scanner.

---

## What “differentiation” means here

A **reproducible reason** to run PQC Migrate for a job peers do not already own — or to run it **alongside** them. Unsupported superiority, certification, and “production orchestration” claims are refused.

---

## Differentiator scorecard

| Proposed differentiator | Implementation evidence | Tests | Competitive alternatives | Customer value | Limitations | To make defensible |
|-------------------------|-------------------------|-------|--------------------------|----------------|-------------|--------------------|
| Vendor-neutral migration intelligence | Providers, inventory→assess→plan, CBOM modules, adapters | gates, unit, estate | MAT/CBOMkit (inventory), commercials (platforms) | Plan without lock-in | Discovery depth trails CodeQL | Keep composing CBOM/probes |
| Policy-controlled classical/hybrid/PQ | `PHASE_META`, `enforceNegotiation*`, readiness 22/22 | readiness demo, hybrid tests | Commercial policy (**DS**); sparse OSS | Safe transition without silent weaken | Policy version not evidence-bound | Bind policyVersion digests |
| Evidence-backed validation | External independent verifier strong; readiness evidence **partial** | interop verifier tests | Commercial audit claims (**DS/M**) | Auditor-usable proofs | Demo evidence incomplete | **Investment #1** |
| Provider abstraction | noble default; openssl/hsm/kms modules; OQS detection≠execution | oqs-boundary, gates | OQS as library; vendor stacks | Swap backends | Optional PQ exec soft-skip | Fault-injection suite |
| Rollback-aware migration | In-memory restore **IV**; orchestrator/recovery **IN** | readiness + recovery code | Mostly claims elsewhere | Recover from failed cutover | Demo not durable | **Investment #2** |
| CBOM interoperability | export/ingest/validate **IN** + CLI | `tests/unit/interop/cbom.test.ts` | MAT, CBOMkit, Explorer, DigiCert, SAQ | Interchange | Not readiness backbone; limited golden cross-tool IV | Deepen golden round-trips |
| Local-first reproducibility | CLI, reference estates, evidence dirs | pilot/estate tests | SaaS gravity of commercials | Regulated on-prem | Runtime alpha | Keep |

---

## Explicit answer

**Is differentiation from implementation or from architecture/direction?**

**Both — with an honesty split:**

- **Implemented today:** hybrid phase execution, anti-downgrade policy, honesty gates, CBOM modules, adapters, reproducible readiness demo (synthetic estate).  
- **Directional / incomplete:** production-grade evidence binding, durable rollback on the demo path, provider mid-flight failure resistance, live application orchestration.

Implementation already exceeds “slideware,” but the product identity (**evidence-backed validation**) is only **partially earned** until Investments #1–#3 land.

---

## Target customer

Security/architecture teams that must **plan and validate** NIST PQC transition **locally**, keep classical compatibility during hybrid phases, and produce **auditable** migration evidence — without buying a full CA/sensor platform on day one.

---

## Where peers remain ahead

| Gap | Ahead (public) |
|-----|----------------|
| Deep AST/network CBOM production | PQC-MAT, CBOMkit, IBM Explorer |
| Perimeter PQC probing | pqcscan |
| PQ protocol primitives | OQS |
| Enterprise remediation ticketing / CA ops | DigiCert, IBM, SandboxAQ |

Close via **interop**, not clones.

---

## Top three investments (reassessed)

1. Operation-bound migration evidence + independent verification.  
2. Durable rollback/recovery on the readiness path.  
3. Provider-failure & downgrade-resistance hardening (fail-closed; no weaker fallback).  

Prior “CBOM first” opportunity is **downgraded from greenfield #1** because export/ingest already shipped — deepen, don’t restart.

Detail: [`competitive-executive-summary.md`](./competitive-executive-summary.md).

---

## Explicit non-goals

| Non-goal | Reason |
|----------|--------|
| Become primary CodeQL/network scanner | Wrong job; ingest CBOM/probes |
| Replace DigiCert CA remediation | Neighbor via CBOM/tickets |
| Match SandboxAQ multi-sensor fabric | Out of scope capital |
| Claim production orchestration from 22/22 demo | Violates evidence standard |
| Claim FIPS / third-party certification | Forbidden without validation |

---

## Final partner-facing statement

> PQC Migrate is competitive as a **local, vendor-neutral migration intelligence, policy, and evidence-validation layer**, with a reproducible readiness demonstration (classical/hybrid/PQ, anti-downgrade, executable demo rollback). It is **not** a production orchestration platform yet: evidence binding, durable rollback, and provider-fault resilience remain the hard gates. It is behind specialists on deep CBOM discovery and commercial remediation breadth — and should **interoperate** with them rather than imitate them.
