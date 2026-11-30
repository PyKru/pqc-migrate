# Competitive benchmark v3 — summary

**Date (UTC):** 2026-11-30  
**Branch / HEAD:** `main` / `c63336da0dda0596e1e980f62e97c62edd79e443`  
**Package:** `0.1.0` (unchanged)  
**Node:** v22.23.4  
**Working tree for this assessment:** clean at start; **docs-only** updates in this assignment  
**Gates:** four progressive gates green (`npm run test:gates`)  
**Code/deps/API changes:** **none**

---

## 1. Repository baseline

| Item | Value |
|------|-------|
| Prior competitive docs | `cf238d3` benchmark + later CBOM implementation `05b357c` + readiness demo `e5070ed` + verification `c63336d` |
| CBOM status correction | Export/ingest/validate **implemented** with unit tests — prior “no CBOM” claims are **stale** |
| Readiness demo | `migration/readiness/*`, `examples/migration-demo-app`, `npm run demo:migration-readiness` |
| Related hard paths | External evidence verifier; orchestrator/recovery modules; RBAC; policy engine |

---

## 2. Demo reproduction (independent)

```bash
npm run demo:migration-readiness -- --estate examples/migration-demo-app --out /tmp/v3-mig-PdJiCc
```

| Field | Result |
|-------|--------|
| Exit status | `0` |
| `ok` | `true` |
| **demoId** | `d1582f54-6a87-4cb7-8832-53c781c097c0` |
| Steps | **22 passed / 0 failed / 0 skipped** |
| Areas | All five **pass** |
| Report commitSha | `c63336da0dda0596e1e980f62e97c62edd79e443` |
| Diff vs prior claim `4ed1e0ed…` | New run id (expected); **same 22/22 outcome** |

Limitations preserved: synthetic estate; in-memory keyrings/checkpoints; partial evidence binding; weak provider-outage step; **not** production orchestration.

Full step map remains in [`migration/operational-readiness-verification.md`](./migration/operational-readiness-verification.md) (behavior classes unchanged under re-run).

---

## 3. Competitive position (job-aware)

PQC Migrate is **not** competing as “another scanner.” Peers occupy different jobs:

| Job | Leaders (public) | PM fit |
|-----|------------------|--------|
| Deep code/network → CBOM | PQC-MAT, CBOMkit, IBM Explorer (**SV/DS**) | Compose via CBOM (**IN**) |
| PQ primitives | OQS (**SV**) | Consume via providers |
| Perimeter PQC probe | pqcscan (**SV**) | Adapter present |
| Enterprise remediation / CA | DigiCert, IBM CM, SandboxAQ (**DS**) | Neighbor, not clone |
| **Migration intelligence + policy + evidence validation** | **Sparse OSS** | **PM primary job** |

---

## 4. Demonstrated differentiation (implementation vs direction)

| Differentiator | Implementation today | Direction |
|----------------|----------------------|-----------|
| Vendor-neutral providers + honesty gates | **Strong (IV/IN)** | Keep |
| Policy refuse silent downgrade | **Strong (IV)** | Keep |
| Classical/hybrid/PQ executable paths | **Strong in demo (IV)** | Keep |
| Evidence-backed validation | **Partial** — external path stronger than readiness demo | **Must harden** |
| Rollback-aware migration | **Demo IV + durable modules IN unused by demo** | **Must wire/harden** |
| CBOM interoperability | **Implemented (IN)** — deepen integrations | Continue |
| Local-first reproducibility | **Strong** | Keep |

**Answer:** Differentiation is **partly implemented** (policy, hybrid phases, honesty, CBOM modules, demo) and **partly architectural promise** (production evidence binding, durable rollback, provider-fault resilience). It is **not** marketing-only — but it is **not** yet a finished orchestration platform.

---

## 5. Known limitations (non-negotiable honesty)

- Synthetic consuming app fixtures.  
- In-memory readiness checkpoints.  
- Readiness evidence not fully operation-bound / independently verifiable.  
- Provider-outage step weak.  
- No FIPS / third-party certification claims.  
- Independent cross-provider hybrid interop **not claimed**.

---

## 6. Top three investments (reassessed — not carried forward blindly)

Prior v2 opportunities (CBOM, scanner/provider integrations, evidence packaging) are **re-scored** after CBOM landed and readiness demo verified.

| Rank | Investment | Why now |
|------|------------|---------|
| **1** | **Operation-bound evidence + independent verification for migration runs** | Core identity: evidence-backed validation; largest trust gap vs demo |
| **2** | **Durable rollback/recovery wired to the readiness path** | Modules exist; demo still in-memory — hard gate to production trust |
| **3** | **Provider-failure & downgrade-resistance hardening** | Closes weakest demo step without allowing weaker classical fallback |

**Follow-up (same package `0.1.0`):** Production-Grade Migration Assurance lands under `migration/assurance/*` — operation-bound evidence, independent verify after restart, **child-process crash injection + durable resume/rollback**, provider outage fail-closed, weaker-fallback rejection, tamper/stale/mismatch rejection, no secrets in exports. See [`migration/production-grade-assurance.md`](./migration/production-grade-assurance.md). This is **not** a full orchestration platform.

CBOM and scanner adapters remain **important supporting work** (Phase deepen), not the #1 greenfield gap.

Acceptance criteria sketches: [`competitive-executive-summary.md`](./competitive-executive-summary.md) · gap detail: [`production-orchestration-gap-analysis.md`](./production-orchestration-gap-analysis.md).

---

## 7. Recommended product direction

**Primary:** Vendor-neutral **migration intelligence, policy enforcement, and evidence-validation layer** (direction 4).

| Direction | Decision |
|-----------|----------|
| 1. Scanner | Reject as primary — crowded; compose instead |
| 2. CBOM inventory platform | Supporting capability — already started; not the whole product |
| 3. End-to-end orchestration of customer infra | Reject as near-term primary — highest liability; requires durable evidence/rollback first |
| **4. Intelligence + policy + evidence validation** | **Select** — matches repo strengths and differentiation |

**Build internally:** policy, hybrid validation, evidence binding/verification, honesty gates, durable checkpoints.  
**Integrate externally:** PQC-MAT/CBOMkit/Explorer CBOMs, pqcscan probes, OQS providers, commercial remediation ticketing later.

---

## 8. Deliverables touched

| File | Action |
|------|--------|
| `docs/competitive-landscape.md` | Updated |
| `docs/competitive-capability-matrix.md` | Updated |
| `docs/product-differentiation.md` | Updated |
| `docs/cbom-interoperability-roadmap.md` | Updated |
| `docs/competitive-executive-summary.md` | Updated |
| `docs/production-orchestration-gap-analysis.md` | **Created** |
| `docs/competitive-benchmark-v3-summary.md` | **Created** (this file) |

---

## 9. Unverified / unresolved

- Live commercial depth of DigiCert / IBM / SandboxAQ (**DS/M** only — no paid trial).  
- Crash-injection durability of orchestrator/recovery under kill -9 (**IN**, not IV).  
- Cross-tool CBOM round-trip with a real PQC-MAT/CBOMkit artifact in this run (**not executed**).  
- Claims that could not be independently verified: any vendor “orchestration” brochure language without public technical procedure.
