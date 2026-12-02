# CVR-01 Phase 2 — Reuse Map

**Status:** Documentation only — Phase 2 **not authorized**  
**Baseline tip context:** Phase 1 verified @ `50cbab6`; scope decision `87b817d`  
**Rule:** Consume existing APIs. Do **not** create parallel evidence, custody, persistence, history, trust-receipt, asset-identity, or migration-assurance engines.

---

## 1. Phase 1 durable CVR domain (primary home for Phase 2 records)

| Item | Detail |
|---|---|
| Location | `cvr/` — `types`, `service`, `store`, `history`, `invariants`, `approval-binding`, `state-machine`, `ids`, `errors` |
| Public API | `CvrCaseService`, `CvrCaseStore`, `assertAggregateInvariants`, `verifyHistoryChain`, `computePlanApprovalBinding`, ID helpers |
| Entities to extend (not fork) | `VulnerabilityDisclosure`, `CryptographicClaim`, `ResearchAssessment`, `CryptographicScope` |
| Trust guarantees | Case isolation; mandatory `expectedRevision` CAS; P0.1 path containment via `migration/assurance/paths`; exclusive `acquireStoreLock`; supersession acyclicity; genesis `case_created`; semantic RESOLVED/closure gates |
| Tests | `npm run test:cvr:phase1`; R1/R2 probe scripts under `scripts/cvr-phase1-*-probes.ts` |
| Phase 2 use | Persist all Phase 2 disclosures/claims/assessments/scopes inside the case aggregate; append history for every mutation |
| Modification policy | **Extend carefully** after auth; preserve invariants; package `0.1.0` unless separately versioned |
| Limitations | History hash chain = store trust boundary only (accepted); R2-09c observation retained |

---

## 2. Intelligence research ingestion & taxonomy

| Item | Detail |
|---|---|
| Location | `intelligence/{ingest,normalize,sources,knowledge,types}.ts` (+ `match`/`exposure`/`recommend` for **later** phases only) |
| Public API | `ingestResearchSources`, `assertNoArbitraryUrlFetch`, `createLocalFixtureAdapter`, source `REGISTRY`, `listPrimitives` / `resolvePrimitiveByName` / `resolveParameterSet`, `normalizeAlgoToken` |
| Types | `ResearchSourceReference`, `SourceAuthenticity`, `CryptographicFinding`, attack models, parameter-set references |
| Trust guarantees | Local-fixture path containment; remote URL denial in v1; max document size; duplicate content-hash detection; secondary-reporting flag; authenticity ≠ validity documented |
| Tests | `npm run test:intelligence`; misleading-disclosure adversarial |
| Phase 2 use | **Reuse** adapters/registry/taxonomy for 2A–2C; map findings into Phase 1 case entities; **do not** call `assessExposures` / inventory match as Phase 2 outputs |
| Modification policy | Prefer adapters + mappers; enable remote sources only with dedicated SSRF-safe adapters + separate auth |
| Limitations | NIST/CISA/NVD/IACR registered **disabled**; synthetic lab must stay labeled fictional |

---

## 3. Emergency CVR lab spine (pre–CVR-01)

| Item | Detail |
|---|---|
| Location | `intelligence/cvr/{workflow,strategy,types}` |
| Public API | Claim verification helpers, role-class mapping, emergency workflow stages |
| Phase 2 use | Reference for claim-role discipline (RSA transport vs signature, etc.); **not** the durable store |
| Modification policy | Do not replace `cvr/` Phase 1 persistence with emergency spine |

---

## 4. Evidence integrity (PASS-ADV-15 / E2E trust boundary)

| Item | Detail |
|---|---|
| Location | `intelligence/evidence-trust.ts`; passive-network verified snapshots; E2E review probes |
| Public API | `requiresArtifactIntegrity`, `evaluateAssetEvidenceTrust`, `reverifyPathAuthoritatively`, `recordedDigestForPath`, decisive-state gating |
| Trust guarantees | Path+digest authoritative re-hash; classification cannot waive integrity (TB-REV closures) |
| Tests | `test:e2e-exp-01`; TB-REV suites; `review:e2e-trust-boundary{,-r2,-r3}` |
| Phase 2 use | Bind disclosure/claim evidence to verified digests; reject user-supplied digest-only / mutable INTACT |
| Modification policy | **Reuse unchanged** |
| Status | Separate track — do not absorb into CVR Phase 2 “verified” claim |

---

## 5. Inventory custody (INV-CUST)

| Item | Detail |
|---|---|
| Location | `discovery/inventory-custody.ts` |
| Public API | `mintInventoryCustodyReceiptForArtifact`, `verifyInventoryCustodyReceipt`, `findCustodyReceiptForBinding`, … |
| Trust guarantees | HMAC over process-minted path+digest; not source scientific truth |
| Tests | `tests/unit/intelligence/inv-cust-inventory-custody.test.ts` |
| Phase 2 use | When Phase 2 binds artifacts that participate in custody gates, verify receipts — **reference only** |
| Modification policy | **Reuse unchanged** |
| Status | Store IR **`PASS_WITH_LIMITATIONS`** (`6a09229` / `c25e660`; tip disposition under `docs/assurance/inventory-custody/`) — **not** promoted to unqualified VERIFIED / A1 complete |

---

## 6. Path / lock containment (P0 / P0.1)

| Item | Detail |
|---|---|
| Location | `migration/assurance/paths.ts`, `migration/assurance/lock.ts` |
| Public API | `prepareContainedStoreDir`, `assertRealDirectory`, `assertNotSymlink`, `assertSafeRunId`, `openCreateNoFollowFlags`, `acquireStoreLock` |
| Trust guarantees | Symlink refusal, containment, O_EXCL/O_NOFOLLOW temps, exclusive locks |
| Tests | `npm run test:assurance:p0`, `test:assurance:p0-1` |
| Phase 2 use | Artifact directories and case store already depend on these; new artifact roots must reuse same helpers |
| Modification policy | **Reuse**; no weaker Phase 2 FS boundary |

---

## 7. Discovery / asset identity (consume later — not Phase 2 output)

| Item | Detail |
|---|---|
| Location | `discovery/` |
| Phase 2 use | **Do not** match inventory or emit exposure in Phase 2; may store opaque future asset-reference placeholders only if proposal-authorized and clearly non-decisive |
| Note | SEM negotiated-vs-offered property rules remain binding for later phases |

---

## 8. Migration assurance

| Item | Detail |
|---|---|
| Location | `migration/assurance/` |
| Phase 2 use | **None** for execution; path/lock reuse only |
| Forbidden | Second migration executor; automatic algorithm replacement |

---

## 9. Trust-guarantee summary

| Capability | Guarantee | Non-guarantee |
|---|---|---|
| Case store CAS + lock | No silent lost update when `expectedRevision` used | Not distributed consensus |
| History chain | Tamper-evident within store | Not admin-proof / external anchor |
| Evidence-trust re-hash | Detects path/digest mismatch for bound artifacts | Not publisher authenticity |
| INV-CUST HMAC | Process mint authenticity for path+digest | Not scientific validity |
| Intelligence ingest | Local allowlist + size/parse bounds | Not claim correctness |
| Knowledge registry | Stable primitive/parameter IDs for normalization | Not complete cryptanalytic ontology |

---

## 10. Forbidden parallel implementations

Do not reimplement: evidence hashing/verification, inventory custody, case persistence, history verification, trust receipts, asset identity, migration assurance, or a second exposure state machine.
