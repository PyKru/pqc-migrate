# Competitive executive summary — PQC Migrate `0.1.0` (benchmark v3)

**Date (UTC):** 2026-11-30  
**HEAD assessed:** `c63336da0dda0596e1e980f62e97c62edd79e443`  
**Demo independently reproduced:** `demoId` `d1582f54-6a87-4cb7-8832-53c781c097c0` — **22/22** (exit 0)  
**Full report:** [`competitive-benchmark-v3-summary.md`](./competitive-benchmark-v3-summary.md) · gaps: [`production-orchestration-gap-analysis.md`](./production-orchestration-gap-analysis.md)

---

## Positioning (recommended)

> **PQC Migrate: vendor-neutral cryptographic migration intelligence, policy enforcement, and evidence-backed migration validation.**

This is more differentiated than “another PQC scanner.” Scanners (pqcscan), CBOM inventory tools (PQC-MAT, CBOMkit), primitive libraries (OQS), and commercial remediation suites (DigiCert, IBM, SandboxAQ) remain **ecosystem neighbors** — not interchangeable categories.

---

## What is true today (repo-backed)

| Strength | Grade |
|----------|-------|
| Local-first discover → assess → plan loop | **IV/IN** |
| Classical / hybrid / PQ crypto phases in readiness demo | **IV** (22/22) |
| Silent downgrade refusal | **IV** |
| Honesty gates / LIMITATIONS / provider truth matrix | **IV** |
| CBOM export / ingest / validate | **IN** (implemented + unit tests; not readiness-demo backbone) |
| Optional adapters (pqcscan / OQS detection) | **IN** |
| Executable in-memory checkpoint restore in demo | **IV** |
| Durable recovery/orchestrator modules exist | **IN** (not what the readiness demo proves) |

## What is not true today

| Weakness | Grade |
|----------|-------|
| Production migration orchestration | **Not established** |
| Operation-bound, independently verifiable readiness evidence | **Partial** |
| Durable rollback on the partner-facing demo path | **Not established** |
| Provider mid-flight failure suite | **Weak / partial** |
| Live customer-app integration | **Not established** (synthetic estate) |
| FIPS / third-party certification | **Not claimed** |

---

## Competitive advantages (defensible)

1. **Policy-enforced hybrid transition evidence** that runs locally and refuses silent downgrades (**IV**).  
2. **Honesty-first product surface** (gates, LIMITATIONS, SoftHSM≠HSM) uncommon among brochure platforms.  
3. **Architecture for vendor-neutral validation** (providers + CBOM modules + adapters) without owning CA/sensor stacks.

## Competitive weaknesses (defensible)

1. **Evidence binding** on migration runs lags the marketing of “evidence-backed.”  
2. **Durable recovery** exists in modules but the flagship demo is still in-memory.  
3. **Discovery depth** trails CodeQL/network CBOM specialists; must **compose**, not out-scan them.  
4. Commercial suites lead multi-source remediation workflow (**DS**).

---

## Top three investments (reassessed)

Previous #1 CBOM is **no longer greenfield** (export/ingest shipped). Re-prioritized:

### 1. Operation-bound migration evidence + independent verification — **High complexity**

| | |
|--|--|
| **Problem** | Readiness demo evidence is not bound to policy version, provider version, asset digests, and crypto state in a way an independent verifier can attest |
| **Gap** | External interop verifier is stronger than readiness path |
| **Scope** | Canonical digests per op; bind runId/policy/provider/alg/key id/checkpoint; independent verify CLI; tamper/stale fixtures |
| **Out of scope** | Certified ledgers; FIPS claims |
| **Acceptance** | Independent verifier PASS on clean run; FAIL on tamper/stale/mismatched runId; zero secrets in artifacts |
| **Tests** | Unit + integration fixtures mirroring external evidence harness |

### 2. Durable rollback/recovery on the readiness path — **High complexity**

| | |
|--|--|
| **Problem** | Partners exercise in-memory checkpoints while disk recovery modules sit unused |
| **Gap** | Demo IV ≠ durable orchestration |
| **Scope** | Persist authenticated checkpoints; crash/resume tests; wire demo/report to recovery manifests |
| **Out of scope** | Mutating customer production CAs/apps |
| **Acceptance** | Kill process mid-stage → resume or safe rollback with matching evidence digests |
| **Tests** | Crash injection; corrupted checkpoint rejection |

### 3. Provider-failure & downgrade-resistance hardening — **Medium–high complexity**

| | |
|--|--|
| **Problem** | `fail-optional-provider-outage` is illustrative; mid-flight faults unproven |
| **Gap** | Downgrade policy strong; fault model weak |
| **Scope** | Fault-injection suite (unavailable, malformed, unsupported params); fail-closed; evidence of refusal; **no weaker classical fallback** |
| **Out of scope** | Silent fallback to RSA “for availability” |
| **Acceptance** | Every injected fault → non-pass outcome + evidence; noble default unchanged unless explicit opt-in |
| **Tests** | Negative harness with recorded outcomes |

### Supporting (not top-three greenfield)

- Deepen CBOM interchange with PQC-MAT/CBOMkit golden files.  
- Expand pqcscan/OQS adapter evidence cells.

### Roadmap phases

| Phase | Focus |
|-------|-------|
| Immediate | Evidence schema for migration ops + verifier MVP |
| Next milestone | Durable checkpoints + crash/resume |
| Longer-term | Provider fault matrix + selective production integrations |

---

## Strategic product decision

**Become:** vendor-neutral migration **intelligence + policy + evidence-validation** layer.  
**Do not become (near term):** primary scanner, CA platform, or full infrastructure mutator.  
**Integrate:** CBOM producers, pqcscan, OQS, later ticketing/remediation systems.

---

## Assurance boundary

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.
