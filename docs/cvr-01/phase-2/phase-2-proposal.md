# CVR-01 Phase 2 Proposal — Research Ingestion, Claim Normalization & Technical Scope

**Document type:** Documentation-only preparation review  
**Status:** `PHASE_2_PROPOSAL_READY_FOR_AUTHORIZATION`  
**Phase 2 implementation:** **NOT AUTHORIZED**  
**Baseline:** Phase 1 `PHASE_1_VERIFIED_WITH_LIMITATIONS` @ `50cbab6` / review `d4e69c8` / scope decision `87b817d`  
**Package:** `0.1.0` (preserve)

This proposal is the **implementation contract** once a separate project decision authorizes Phase 2.  
It does **not** authorize coding, new runtime entities, research ingestion, or CLI work.

Companion docs: [phase-2-reuse-map.md](./phase-2-reuse-map.md) · [phase-2-threat-model.md](./phase-2-threat-model.md) · [phase-2-test-strategy.md](./phase-2-test-strategy.md)

---

## 1. Exact Phase 2 boundaries

### In scope (pipeline only)

```
Disclosure → Source Provenance → Claim Extraction → Claim Normalization
  → Research Assessment → Technical Scope
```

Phase 2 produces **structured cryptographic research intelligence** bound to a Phase 1 `VulnerabilityResponseCase`.

It answers only:

1. What is claimed?  
2. Who published it, and what is the provenance?  
3. Which primitive / construction / parameter set / implementation / assumption is in scope?  
4. What attack model and resources are required?  
5. Is the result theoretical, experimental, practical, or demonstrated against a deployment?  
6. What is known, unknown, and requires expert review?

### Out of scope (explicit)

| Excluded | Owner |
|---|---|
| Organizational asset matching / applicability | Phase 3+ |
| Exposure determination / CONFIRMED vulnerability alerts | Phase 3+ |
| Risk scoring / prioritization | Phase 3+ |
| Migration recommendations / hybrid selection | Phase 3–4 |
| Response plans / approval beyond Phase 1 foundations | Phase 1 (existing) / Phase 4 |
| Migration execution / orchestration | migration-assurance (later) |
| Cryptanalytic engines / automated proof verification | Never in CVR Phase 2 |
| Unrestricted crawling / open remote fetch | Never |
| New evidence-integrity, custody, trust-anchor, or case-store engines | Forbidden — reuse |
| Parallel hash-chain “admin-proof” integrity | Forbidden — Phase 1 limitation stands |
| Closing R2-09c unless separately decided | Tracked observation only |

**Architectural separations (non-negotiable):**  
Source authenticity ≠ scientific validity ≠ extraction confidence ≠ technical applicability ≠ organizational exposure ≠ operational risk.

---

## 2. Dependencies on Phase 1

| Dependency | Requirement |
|---|---|
| Durable case aggregate (`cvr/`) | All Phase 2 records live inside an existing case; cross-case rejection retained |
| Entities already modeled | `VulnerabilityDisclosure`, `CryptographicClaim`, `ResearchAssessment`, `CryptographicScope` — **extend fields / services**, do not fork parallel types |
| Service + store invariants | `CvrCaseService` mutations + `CvrCaseStore.save` with mandatory `expectedRevision`, genesis `case_created`, supersession acyclicity |
| History | Append-only hash chain (store trust boundary only — accepted limitation) |
| Approval binding | Phase 2 must not weaken `PlanApprovalBinding`; new assessments that touch approved plans continue to invalidate (Phase 1 rule) |
| Scope decision `87b817d` | Hash-chain limitation accepted; R2-09c retained; historical tracks independent; Phase 2 needs deliberate auth |

If Phase 2 needs schema fields beyond Phase 1 types, the authorized implementation must version the domain schema carefully and keep package `0.1.0` unless a separate versioning decision is made.

---

## 3. Proposed entities and relationships

### 3.1 Reuse / extend Phase 1 entities

| Entity | Phase 2 role |
|---|---|
| `VulnerabilityDisclosure` | Ingested source artifact identity + authenticity + correction/retraction links |
| `CryptographicClaim` | Normalized claim; evidence refs; extraction method/confidence; supersession |
| `ResearchAssessment` | Versioned scientific assessment separate from authenticity |
| `CryptographicScope` | Technical scope record (exact/bounded/unknown) — **not** organizational exposure |

### 3.2 Proposed additive fields / supporting records (implementation only after auth)

Documented here for authorization review — **not implemented in this proposal**:

| Addition | Purpose |
|---|---|
| Disclosure: artifact path, content-type, retrieval method, source category, ingestion warnings, parser version, original-bytes location | Provenance completeness |
| Claim: extraction origin enum (`DIRECTLY_STATED` / `STRUCTURALLY_EXTRACTED` / `MODEL_ASSISTED` / `HUMAN_REVIEWED` / `UNKNOWN`); field-level evidence bindings; outcome category; explicit unknowns | Honest extraction |
| Scope: scope-confidence enum (`EXACT` / `BOUNDED` / `BROAD_THEORETICAL` / `UNKNOWN` / `REQUIRES_EXPERT_REVIEW`); explicit out-of-scope notes | Prevent silent broadening |
| Optional `ClaimFieldEvidence` / provenance side-table or payload digests | Trace claim field → source span/digest |
| Link fields to intelligence finding IDs | Compose with `intelligence/` without forking |

Authenticity vocabulary: align Phase 1 `AuthenticityAssessment` with intelligence `SourceAuthenticity`, extending only if required (`AUTHENTICATION_FAILED` / `REQUIRES_REVIEW` style states) via **documented mapping**, not a second authenticity system.

### 3.3 Relationships

```
Case 1—* Disclosure 1—* Claim 1—* ResearchAssessment
                Claim 1—* CryptographicScope
Disclosure/Claim/Assessment/Scope: acyclic supersession graphs (Phase 1 invariant)
Claim.evidenceReferences → artifact digests / paths verified via existing integrity APIs
```

---

## 4. Persistence and integrity requirements

| Requirement | Approach |
|---|---|
| Case-scoped persistence | Reuse `CvrCaseStore` + `expectedRevision` CAS + P0.1 path helpers |
| Original artifacts | Store under contained case artifact directory; never overwrite; corrections = new disclosure/version |
| Digests | SHA-256 of exact bytes; empty digest only with `unavailable` authenticity |
| History | Every ingest/extract/assess/scope/correction appends history; genesis remains `case_created` |
| Evidence verification | Call authoritative re-hash / PASS-ADV-15 paths — never trust mutable INTACT alone |
| Custody | Where inventory/artifact custody applies, pass INV-CUST receipts — do not mint a parallel scheme |
| Fail closed | Missing evidence, path escape, digest mismatch, cross-case refs, supersession cycles → error |

**Standing limitation:** Phase 1 history hash chain is **not** an external trust anchor (`87b817d` §2).

---

## 5. Trust boundaries and failure modes

See [phase-2-threat-model.md](./phase-2-threat-model.md). Summary:

- Local fixtures + explicit allowlist only for first slice; remote adapters remain disabled until separately authorized.  
- No execution of research artifacts; no secret extraction; bounded size/parse.  
- HTTPS / allowlist ≠ scientific validity.  
- Model-assisted extraction never labeled as independently verified fact.  
- Failures: auth fail, truncate, oversized, unsupported type, malformed metadata, symlink/traversal, evidence substitution, stale assessment treated as current.

---

## 6. Subphases after authorization (implementation order)

| Subphase | Deliverable |
|---|---|
| 2A | Source registry, allowlisting, artifact ingest, authenticity, integrity binding, duplicates/versions |
| 2B | Claim extraction (multi-claim, evidence refs, extraction method/confidence, unknowns) |
| 2C | Normalization (taxonomy, parameter-set precision, outcome categories, attack model) |
| 2D | Research assessment versioning, expert-review states, corrections/retractions |
| 2E | Technical scope (exact/bounded/unknown; out-of-scope; reassessment signals) |
| 2F | Adversarial suite + full historical regressions + synthetic demo + docs/handoff |

Stop between subphases if integrity or data-model defects remain open.

Suggested CLI (post-auth only):  
`pqc cvr research {ingest,list,show,demo}` · `pqc cvr claims {list,show,assess,verify-evidence}` · `pqc cvr scope show`

---

## 7. Acceptance criteria (definition of done after auth)

Target status: **`PHASE_2_IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`**  
Not `VERIFIED` / `PRODUCTION_READY` / certification claims.

Done only when:

1. Sources ingest under explicit trust boundaries.  
2. Original artifacts + provenance preserved.  
3. Claims extracted/normalized without unsupported scope expansion.  
4. Parameter-set distinctions held (e.g. ML-KEM-512 ⇏ 768/1024).  
5. Authenticity and scientific confidence remain separate.  
6. Corrections/retractions preserve history.  
7. Technical scope is explainable and evidence-backed.  
8. Adversarial tests (strategy §) pass; full historical regressions reported with actual results.  
9. Synthetic sensational-vs-technical demo is reproducible.  
10. Documentation + independent-review handoff complete.

---

## 8. Explicit exclusions (repeat for gate clarity)

No organizational exposure, risk, migration, orchestration, cryptanalysis engines, unrestricted crawl, new integrity/custody/trust-anchor systems, FIPS/certification claims, or Phase 3+ work.

---

## 9. Risks requiring expert cryptographic review

| Risk | Why expert review |
|---|---|
| Mapping paper language → parameter sets | Easy to over-generalize or invent precision |
| Distinguishing reduced-round vs full construction | Common source of false alarms |
| Separating mathematical breaks vs implementation side-channels | Different operational responses |
| Hybrid constructions (KEM vs signature roles) | Taxonomy errors create wrong later matching |
| Model-assisted extraction confidence | Overclaiming “human-reviewed” or “verified” |
| Conflicting papers / retractions | Downstream must not collapse conflicts |

Phase 2 automates structure and provenance — **not** independent establishment of novel cryptanalytic truth.

---

## 10. Gaps requiring narrowly scoped changes (not silent replacements)

| Gap | Proposed handling after auth |
|---|---|
| Phase 1 disclosure/claim fields thinner than Phase 2 needs | Extend `cvr/types` + service APIs; map to intelligence types |
| Intelligence authenticity enum vs CVR authenticity | Explicit bidirectional mapping table in impl docs |
| Remote NIST/CISA/NVD/IACR adapters registered but disabled | Keep disabled; Phase 2A local fixtures first |
| Emergency `intelligence/cvr` lab spine | Compose/reference; do not replace Phase 1 durable store |
| R2-09c stale approvalStatus at rest | Out of Phase 2 unless separate decision; do not weaken binding checks |

---

## 11. Stop condition (this document)

**STOP.** Await explicit project authorization naming Phase 2 implementation against this proposal (and baseline commits).  
Any material scope change after authorization requires a new approval before coding continues.
