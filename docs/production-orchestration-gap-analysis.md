# Production-orchestration gap analysis

**Honesty tip (CRI-EXIT5-OPS-GAP-RECOVERY-FLOOR-01 / CYCLE-029):** production orchestration gap remains open · Exit 5 Not Met · Exit 6 Not Met · SoftHSM ≠ hardware · `closesProductionOrchestrationGap === false` · invent CLOSED · this document does not grant fleet orchestration.

**Assessment date (UTC):** 2026-11-30 (historical IV method) · **Tip refresh:** TRANSFORM-05 baseline `main` @ `5f2c7d44a6d8fde143234377c7b29b22adf30459`  
**Package:** `0.1.0`  
**Method:** Implementation inspection + independent `demo:migration-readiness` reproduction (`demoId` `d1582f54-6a87-4cb7-8832-53c781c097c0`, 22/22).  
**Constraint:** Honesty densification only — does **not** close the production orchestration gap or seal Exit 5/6 Met.

**Central standard:** Distinguish what the **readiness demo proves** from what **modules exist** and from what **production orchestration would require**.

Classifications used below:

| Label | Meaning |
|-------|---------|
| **IV** | Implemented and independently verified in this assessment |
| **IN** | Implemented in repo; not proven as production orchestration |
| **P** | Partial |
| **D** | Documented / planned |
| **A** | Absent |
| **n/a** | Not applicable to stated product job |

---

## A. Cryptographic inventory and asset discovery

| Capability | Class | Evidence |
|------------|-------|----------|
| Discover RSA / ECC-like usage from filesystem estate | **IV** | `discoverCryptoEstate` on synthetic + sample estates; demo step `inv-discover-estate` |
| Fine ECDSA vs ECDH typing | **P** | Often `ECC/ECDH` or `*-API` inferred from text |
| Application / dependency manifests | **P** | Manifest/API-usage scanners exist; depth ≠ AST/CodeQL |
| Certificates | **IV/IN** | Inventory module + demo finds `api.crt`; not full CA lifecycle |
| Certificate chains | **P** | Inspect/inventory; not enterprise chain orchestration |
| TLS / SSH configs | **IN** | Assessors present; readiness demo covers TLS config in estate |
| Crypto libraries / APIs | **P** | Regex/API hints + runtime maps alpha |
| Cloud / container / HSM / KMS discovery | **P** | SoftHSM fixture, AWS adapter, cloud KMS assess — not LIVE soak in this run |
| Asset ownership / provenance | **P** | Evidence refs + confidence; ownership model limited |
| Inventory persistence / refresh | **P** | Reports on disk; no continuous inventory service |
| CBOM generate / ingest / validate | **IN** | `core/interop/cbom/*` + unit tests + CLI; **not** exercised by readiness demo |

**Gap:** Discovery is real for local estates, but the readiness demo’s “application” is **synthetic fixtures**. No claim of discovering arbitrary production applications.

---

## B. Policy enforcement and migration decisions

| Capability | Class | Evidence |
|------------|-------|----------|
| Policy-driven negotiation strength checks | **IV** | `enforceNegotiation` / posture variants refuse weaker algs in demo |
| Unsupported / historical alias rejection | **IV** | Kyber768 refused vs ML-KEM-768 |
| Deterministic provider selection (default noble) | **IV** | Demo `proto-provider-selection` |
| Distinct classical / hybrid / PQ phases | **IV** | Four phase encrypt/decrypt paths |
| Reproducible decisions (same inputs → same refuse/allow) | **IN** | Policy functions are pure-ish; no signed policy versioning |
| Policy violations prevent execution | **IV/P** | Unauthorized `pq-only` blocked; not all migrations go through one policy gate |
| Policy versioning / traceability | **A/P** | No durable `policyVersion` bound into readiness evidence |
| Downgrade detection | **IV** | Multiple refuse paths; silent downgrade never allowed (`allowsSilentDowngrade() === false`) |

**Gap:** Policy works for **negotiation strength** and **authz gates**, but readiness evidence does not bind a versioned policy snapshot to each crypto operation.

---

## C. Evidence binding and auditability (hard test)

### Required bindings vs readiness demo

| Binding target | Required for trust | Demo / current state |
|----------------|--------------------|----------------------|
| Migration operation id | Yes | Partial — some `jobId` / step ids; only **1** `recordOperationEvidence` call in readiness demo |
| Source asset / config | Yes | Inventory snapshot separate; not hashed into each crypto step |
| Policy + policy version | Yes | Refusal text present; **no policy version hash** |
| Provider + provider version | Yes | Provider **id** recorded; library version not systematically bound per op |
| Algorithm + parameter set | Yes | Often in step detail; not canonical content-digest of envelope |
| Key identity (non-secret) | Yes | `keyringId` sometimes; no stable public key fingerprint in evidence |
| Before/after crypto state | Yes | Phase flags; **no envelope contentSha256** in readiness report |
| Execution result | Yes | Step `status` / `detail` |
| Rollback checkpoint | Partial | `checkpointId` only; checkpoint object not persisted with digests |
| Timestamp + run id | Yes | `demoId`, `createdAt`, `commitSha` |

### Tamper / stale / mismatch

| Threat | Status |
|--------|--------|
| Independent external evidence verifier (interop path) | **IN/IV** for external interop artifacts (`independent-verify`) — **not wired** to readiness demo |
| Stale runId / artifact substitution | Handled in **external** evidence path; readiness report has no sibling integrity verifier |
| Altered evidence without detection | Readiness JSON is rewriteable; no mandatory content digest verifier for the demo report |
| Replay | Demo ids are random; no anti-replay ledger for ops |
| Secrets in evidence | Hard-denied in `recordOperationEvidence` (**IN**) |

**Verdict:** Evidence-backed validation is a **product direction with partial machinery**. The readiness demo does **not** yet produce independently verifiable, operation-bound migration attestations comparable to the hardened external-interop evidence path.

**Update (Production-Grade Migration Assurance):** `migration/assurance/*` now produces durable, operation-bound evidence with independent on-disk verification (tamper/stale/mismatch/secret checks). The readiness demo path remains separate; assurance is a focused milestone — **not** full production orchestration.

**Update (MIG-ASSURE-READINESS-BIND):** `npm run demo:migration-readiness` now nests a durable assurance run under `<outDir>/assurance/` and records `assuranceBinding` (operationId, contentSha256, policy fingerprint, `verifyAssuranceStore` outcome) on the readiness report. Fail-closed negatives for wrong content pin / wrong operationId / weaker negotiation are exercised in-demo. This closes the **demo ↔ assurance wiring** gap for **local-first single-op** evidence — it does **not** claim fleet orchestration or auto production replace. **Update (ASSURE-P01 tip honesty):** P0.1 containment IR disposition is **PASS_WITH_LIMITATIONS** (tip: `docs/migration/p0-1-independent-reverification-disposition.md`); limitations travel with any citation; Bench v4 remains not started / not complete.

---

## D. Rollback and recovery (hard test)

| Scenario | Class | Notes |
|----------|-------|-------|
| In-memory checkpoint restore (demo blob) | **IV** | `restoreFromCheckpoint` executes RSA unwrap + AES-GCM |
| Durable orchestrator job serialize/resume | **IN** | `migration/orchestration/orchestrator.ts` exists |
| Disk recovery backups under `.pqc-migrate/recovery` | **IN** | `migration/recovery` + on-disk dirs observed; not used by readiness demo |
| Partial migration failure mid-flight | **P** | Orchestrator stages model progress; not fully proven under crash injection here |
| Failure after key generation / distribution | **A/P** | No production key-distribution subsystem verified |
| Failure after config change to live app | **A** | Demo does not mutate external apps |
| Process interruption / restart | **IN** | Recovery helpers exist; readiness demo is single-process |
| Corrupted / missing checkpoint | **P** | Hash mismatch fails restore; no systematic negative suite in readiness demo |
| Duplicate execution / idempotency | **P** | Not proven for readiness path |
| Rollback failure handling | **P** | Guidance strings; limited automated remediation |
| Provider failure during rollback | **A** | Not covered by weak outage step |

**Production-safe rollback would require:** durable encrypted checkpoint store, keyed to asset+run, authenticated policy binding, crash-consistent stages, tested restore after kill -9, and explicit non-secret key identifiers — **none of which the readiness demo establishes**.

**Update:** `migration/assurance` demonstrates durable checkpoints + **real child-process crash** (exit 77) with resume/rollback and independent verify. Still single-operation / local-first — not fleet orchestration or kill -9 of arbitrary OS processes beyond the assurance worker.

---

## E. Provider failure and downgrade resistance (hard test)

| Negative scenario | Class | Notes |
|-------------------|-------|-------|
| Weaker algorithm negotiation | **IV** | Refused |
| Unauthorized pq-only | **IV** | Blocked |
| Malformed PQ wrap | **IV** | Fail-closed |
| Historical alias (Kyber) | **IV** | Refused |
| Provider unavailable before migration | **P** | Soft-skip patterns elsewhere; readiness “outage” step **weak** (checks default remains noble) |
| Provider unavailable mid-migration | **A** | Not simulated in demo |
| Malformed provider output / invalid signature | **P** | Crypto fail-closed locally; not provider-fault injected |
| Unsupported parameters from provider | **P** | Unsupported outcomes exist in interop harness |
| Hybrid or PQ provider unavailable | **P** | Optional OQS path soft-skips; noble remains default |
| Fallback to weaker classical | **IV** (refused when negotiated weaker) | Must remain fail-closed — **do not** add silent classical fallback |

**Verdict:** Downgrade **policy** is strong. Provider **fault injection / mid-flight failure** is the weakest operational area and must not be papered over with insecure fallbacks.

**Update:** Assurance milestone injects provider outage before/during execution and refuses weaker classical fallback; weaker negotiation attempts remain rejected under default policy (`npm run test:assurance`).

---

## F. Operational readiness

| Concern | Class | Notes |
|---------|-------|-------|
| Durable state | **P** | Some recovery dirs + evidence files; readiness path ephemeral |
| Secrets management | **P** | Keyring seal / HSM-KMS adapters; demo uses in-memory keys |
| Access control | **IN** | RBAC + `requireAuthorization` exist |
| Audit logs | **P** | Policy auditLog + operation evidence trail (in-memory capped) |
| Observability | **P** | Logging module; no ops SLOs |
| Idempotency / retry | **P** | Not readiness-proven |
| Multi-environment | **P** | CLI local-first |
| Human approval / change control | **P** | Explicit `--authorize` patterns |
| CI / gates | **IV** | Four gates green in this assessment |
| Pipeline integration for app deploys | **A/P** | Planning outputs; not deploy mutators |

---

## Summary: what blocks “production orchestration”

1. ~~**Evidence not operation-bound** at demo quality bar for independent verification.~~ **Partial close (MIG-ASSURE-READINESS-BIND):** readiness demo now emits verifiable `migration/assurance` artifacts for a **single local op** — still not fleet-wide attestations.  
2. **Rollback not durable** in the full partner-facing readiness path beyond the nested assurance run (in-memory checkpoint steps remain for classic demo areas).  
3. **Provider failure model incomplete** in the classic readiness outage step (assurance suite covers mid-flight outage separately via `test:assurance`).  
4. **Inventory demo ≠ customer production discovery** (fixtures).  
5. **CBOM exists but is not the readiness evidence backbone** yet.

These remain the gates between a compelling reproducible demo and a trustworthy **production orchestration** platform. The assurance bind does not authorize Phase 3, BENCH-03/04, continuous ingest/scale, or automatic production cert/key replace.

---

## Honesty close (CYCLE-029)

| Claim | Status |
|-------|--------|
| Production orchestration gap status | Remains open (`closesProductionOrchestrationGap === false`) |
| Exit 5 / Exit 6 | Exit 5 Not Met · Exit 6 Not Met (hard-false seals) |
| SoftHSM vs hardware HSM | SoftHSM ≠ hardware |
| Lab recovery backup/restore integrity | Lab drills only — not production recovery / fleet cutover |
