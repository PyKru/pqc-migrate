# Operational migration readiness — independent verification

**Verifier role:** benchmarking / independent reproduction (not the demo author claim)  
**Command verified:** `npm run demo:migration-readiness`  
**Guide inspected:** [`operational-readiness-demo.md`](./operational-readiness-demo.md)  
**Implementation inspected:** `migration/readiness/run-demo.ts`, `migration/rollback/index.ts`, `examples/migration-demo-app/`  
**Package:** `0.1.0` · **Commit at verification:** `e5070ed`  
**Independent run ids:** `4ed1e0ed-0fa1-48af-95a2-73fcb32ae923` (initial verification) · **`d1582f54-6a87-4cb7-8832-53c781c097c0`** (benchmark v3 re-run at `c63336d`, also **22/22**)  
**Review date (UTC):** 2026-11-30  

---

## Verdict on the user-provided claim

| Claim | Independent result |
|-------|--------------------|
| 22/22 steps completed | **Reproduced** — 22 passed, 0 failed, 0 skipped |
| All five operational-readiness areas pass | **Reproduced** |
| Legacy RSA/ECDSA/ECDH inventory | **Partial truth** — discovered from **synthetic** estate fixtures via real scanner; ECDSA/ECDH often labeled `ECC/ECDH` / `*-API` (inferred) |
| Migration through policy + provider layers | **Reproduced** for in-process policy negotiation + noble default provider |
| Classical / hybrid / PQ paths | **Reproduced** — real encrypt/decrypt for `rsa-legacy`, `hybrid-dual`, `pq-primary`, `pq-only` |
| Evidence, rollback, no silent downgrade | **Reproduced with caveats** (see below) |

**Classification:** This is a **reproducible executable demonstration** of migration *behaviors* on a synthetic consuming app. It is **not** production-ready migration orchestration: no persistent operational state store, no live third-party application integration, and evidence binding is incomplete relative to a full assurance case.

---

## What each of the 22 steps proves

| # | Step id | Area | Proves | Behavior class |
|---|---------|------|--------|----------------|
| 1 | `inv-discover-estate` | migration-inventory | Scanner finds RSA/ECC-like deps under `examples/migration-demo-app` (12 deps; rsa=4) | **Actual discovery** on **demo fixtures** |
| 2 | `inv-assessment-score` | migration-inventory | Risk assessment scores discovered assets (org score observed 47) | **Actual assessment** on demo inventory |
| 3 | `hybrid-phase-rsa-legacy` | hybrid-transition | Classical-only envelope encrypt+decrypt succeeds | **Actual crypto** |
| 4 | `hybrid-phase-hybrid-dual` | hybrid-transition | Dual RSA+PQ wrap round-trip succeeds | **Actual crypto** |
| 5 | `hybrid-phase-pq-primary` | hybrid-transition | PQ-primary phase round-trip succeeds | **Actual crypto** |
| 6 | `hybrid-phase-pq-only` | hybrid-transition | PQ-only phase round-trip succeeds | **Actual crypto** |
| 7 | `hybrid-no-silent-downgrade` | hybrid-transition | `enforceNegotiation` refuses ML-KEM-768 → RSA-OAEP-SHA256 | **Actual policy enforcement** |
| 8 | `hybrid-emergency-downgrade-refused` | hybrid-transition | Emergency posture refuses unaudited downgrade | **Actual policy enforcement** |
| 9 | `hybrid-exclusive-paths` | hybrid-transition | Exclusive `prefer: rsa` and `prefer: pq` both recover plaintext | **Actual crypto** |
| 10 | `life-generate` | key-lifecycle | In-memory hybrid keyring generated on noble | **Actual keygen** (ephemeral) |
| 11 | `life-rotate-rewrap` | key-lifecycle | `migrateLegacyBlob` rewraps RSA demo blob → hybrid-dual | **Actual migration helper** on synthetic blob |
| 12 | `life-retire-pq-only` | key-lifecycle | Unauthorized `pq-only` blocked; authorized completes | **Actual authz gate** |
| 13 | `life-backup-recovery` | key-lifecycle | Checkpoint + `restoreFromCheckpoint` recovers plaintext | **Actual executable rollback** (in-memory) |
| 14 | `proto-app-envelope-modes` | protocol-interoperability | `simulateNewWrite` across three phases | **Actual crypto** named “simulate” — not a live HTTP app |
| 15 | `proto-dual-sign` | protocol-interoperability | RSA-PSS + ML-DSA dual verify | **Actual crypto** |
| 16 | `proto-hybrid-kem-session` | protocol-interoperability | X25519+ML-KEM shared secret agreement | **Actual crypto** |
| 17 | `proto-provider-selection` | protocol-interoperability | Active provider remains `noble-post-quantum` | **Actual provider inventory** |
| 18 | `fail-unsupported-alias` | failure-recovery | Kyber768 refused as substitute for ML-KEM-768 | **Actual policy enforcement** |
| 19 | `fail-malformed-envelope` | failure-recovery | Corrupt PQ wrap fails closed | **Actual fail-closed crypto** |
| 20 | `fail-optional-provider-outage` | failure-recovery | Default stays noble when optional providers listed | **Illustrative / weak** — does not inject an outage |
| 21 | `fail-rollback-downgrade-attempt` | failure-recovery | ML-DSA-65 → RSA-PSS-SHA256 refused | **Actual policy enforcement** |
| 22 | `fail-authorized-rollback` | failure-recovery | Second checkpoint restore succeeds | **Actual executable rollback** (in-memory) |

**Counts:** Actual crypto/policy/discovery ≈ **20** · Weak/illustrative ≈ **1** (`fail-optional-provider-outage`) · Naming admits simulation ≈ **1** (`simulateNewWrite`, still real crypto).

---

## Map to five operational-readiness areas

| Area | Steps | Independent status |
|------|-------|--------------------|
| 1. Migration inventory | 1–2 | **pass** |
| 2. Hybrid transition | 3–9 | **pass** |
| 3. Key lifecycle | 10–13 | **pass** |
| 4. Protocol interoperability | 14–17 | **pass** |
| 5. Failure recovery | 18–22 | **pass** (step 20 weak) |

---

## Rollback: executable or documentation?

| Mechanism | Finding |
|-----------|---------|
| `createMigrationCheckpoint` / `restoreFromCheckpoint` | **Executable** — RSA-OAEP unwrap + AES-GCM decrypt; hash check against checkpoint; optional hybrid decrypt proof |
| `rollbackGuidance` | Documentation strings only |
| Persistence | Checkpoints live **in process memory** for the demo; not written as an operational durable store keyed to production systems |
| Destructive retirement | Explicitly non-destructive (legacy blob retained) — correct safety posture |

**Conclusion:** Rollback is **executable for demo material**, not merely documented — but it is **not** proven as fleet-wide operational rollback orchestration.

---

## Silent downgrade / unsupported / failure

| Scenario | Result |
|----------|--------|
| ML-KEM-768 → RSA-OAEP-SHA256 | Refused (**RV**) |
| Emergency unaudited downgrade | Refused (**RV**) |
| ML-DSA-65 → RSA-PSS-SHA256 | Refused (**RV**) |
| Historical Kyber768 alias | Refused as weaker/unknown (**RV**) |
| Malformed PQ wrap | Throws / fail-closed (**RV**) |
| Optional provider “outage” | **Not truly simulated** — only asserts noble remains default |

---

## Evidence binding

| Bound to | Present? | Notes |
|----------|----------|-------|
| Migration operation | **Partial** | Step ids + some jobId/checkpointId; only **1** `recordOperationEvidence` entry for whole demo |
| Policy | **Partial** | Downgrade steps embed audit/refusal text; not a full policy snapshot hash per op |
| Provider | **Yes (weak)** | `life-generate` / `proto-provider-selection` record noble id |
| Resulting cryptographic state | **Partial** | Phase encryptOk flags; **no** envelope content digests / key fingerprints in report |
| Demo/run identity | **Yes** | `demoId`, `commitSha`, `createdAt`, package `0.1.0` |

Evidence is **sufficient for a demo reproducibility report**, not a complete cryptographic attestation binding every operation to policy+provider+ciphertext state.

---

## Inventory source

| Question | Answer |
|----------|--------|
| Real scanner? | **Yes** — `discoverCryptoEstate` walks the estate |
| Real production application? | **No** — synthetic `examples/migration-demo-app` authored for the demo |
| Asset types found | Cert PEM, pub PEM refs, nginx TLS config, properties, TypeScript API constants |
| ECDSA vs ECDH precision | **Coarse** — often `ECC/ECDH` or `ECDSA-API` / `ECDH-API` inferred from text |

---

## Competitor comparison (operational migration workflow)

Seven peers from [`competitive-landscape.md`](../competitive-landscape.md): **PQC-MAT, OQS, pqcscan, DigiCert Quantum Central, IBM Quantum Safe, SandboxAQ AQtive Guard, CycloneDX CBOM/CBOMkit**.

| Workflow element | PM demo (RV this run) | Closest peer posture (public) |
|------------------|----------------------|-------------------------------|
| Local hybrid encrypt path classical→PQ | **Y** executable demo | OQS: protocol hybrids (**SV**); commercials: remediation journeys (**DS**) |
| Policy refuse silent downgrade | **Y** in-process | Commercial policy engines claimed (**DS/M**); not head-to-head executed here |
| Inventory → migrate loop in one OSS tree | **Y** synthetic estate | PQC-MAT: inventory→CBOM→score, **not** provider migration (**SV**) |
| Executable rollback checkpoint | **Y** in-memory | Mostly **NO**/claims elsewhere; SAQ orchestration **DS/M** |
| CBOM interchange | **—** still absent | MAT/CBOMkit/IBM/DC/SAQ ahead (**SV/DS**) |
| Live app / multi-sensor orchestration | **—** not demonstrated | SAQ/IBM/DC (**DS**) |
| Network PQC probe | **—** not this demo | pqcscan / MAT network (**SV**) |

**Do not classify PM as production migration orchestrator** relative to DigiCert/IBM/SandboxAQ without live integration evidence. **Do** credit PM with an uncommon OSS **reproducible hybrid transition + anti-downgrade + checkpoint restore** demo (**RV**).

---

## Reproduction commands used

```bash
OUT=$(mktemp -d)
npm run demo:migration-readiness -- --estate examples/migration-demo-app --out "$OUT"
# Observed: ok=true; passed=22; failed=0; all five areas pass
```
