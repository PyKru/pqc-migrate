# CRI-ENGINEERING-14 — CRI-01/02 Capability Closure & Enterprise Readiness Assessment

| Field | Value |
|---|---|
| Assignment | `CRI-ENG-14` |
| Mode | **Assessment only** — no implementation authorization |
| Assessment tip | `9502380ad909c6767d41fc845a9754c45f13ca81` (ENG-13 report publish) |
| Capability tip (logic) | `3fdbcaeab9f78b88b2c9e4f53b2bdb4fcecb8fb3` (ENG-12) |
| Schema | **`cri-srm-1.5.0`** |
| Scope | **CRI-01 / CRI-02 only** |
| Status | **`CRI_01_02_CAPABILITY_ASSESSMENT_COMPLETE`** |

## Verdict: **`CRI_01_02_CAPABILITY_COHERENT_WITH_LIMITATIONS`**

CRI-01/02 now form a **coherent, operationally usable research-to-asset-impact capability** under laboratory / analyst-driven conditions: shared research model, evidence-gated applicability, multi-asset explainable impact, and independently reviewed mutation invalidation.

It is **not** an unqualified enterprise-ready production service. Missing continuous ops (scheduled reconcile, stale alerts, SoD, retention/DR, capacity evidence) are the binding constraints on any enterprise claim—not absence of further scientific feature work.

**Not issued:** “enterprise ready” · third-party/regulatory certification · Phase 3 · CRI-00 disposition progress · CRI-03/04/05 authorization.

---

## 1. Verified baseline (lineage preserved)

| Slice | Commit (approx.) | Schema | Independent / implementer status | Disposition |
|---|---|---|---|---|
| ENG-05 trust remediation | pre-598d003 | ≤1.2 | `VERIFIED_WITH_LIMITATIONS` — **F-H1/F-H2 closed** | Preserved |
| ENG-06 foundation/complexity | `598d003` | 1.2 | Implemented pending IR | Superseded by ENG-07/08/09 |
| ENG-07 IR | — | 1.2 | `VERIFIED_WITH_LIMITATIONS` — opened **L-FA1/L-CX1** | Preserved |
| ENG-08 remediation | `8182df2` | 1.3 | Pending IR → ENG-09 | — |
| ENG-09 IR | `8182df2` | 1.3 | `VERIFIED_WITH_LIMITATIONS` — **L-FA1/L-CX1 closed** | Preserved |
| ENG-10 multi-asset impact | `90f4216` | 1.4 | Implemented pending IR | — |
| ENG-11 IR | `90f4216` | 1.4 | `VERIFIED_WITH_LIMITATIONS` — opened **M-IMPACT-01** | Preserved |
| ENG-12 mutation invalidation | `3fdbcae` | 1.5 | Pending IR → ENG-13 | — |
| ENG-13 IR | `3fdbcae` (+ docs `9502380`) | 1.5 | `VERIFIED_WITH_LIMITATIONS` — **M-IMPACT-01 closed** | Preserved |
| CVR / Phase-2 TBEAR | historical | — | Trust-boundary assurance dependency | Untouched |
| CRI-00 | external hold | — | `CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION` | **Unchanged** |

Historical verdict documents were **not** rewritten for this assessment. Tip suite snapshot at assessment time: `npm run test:cri` **82/82**, `npm run test:cvr:all` **144/144**.

---

## 2. End-to-end capability trace

Representative path (Module-LWE / ML-KEM inventory fixture + CIRG-style demos):

| # | Stage | Implementation | Independent verification | Join / gap |
|---|---|---|---|---|
| 1 | Source ingestion & provenance | `ingestResearchSource` → digests, artifact paths, QUARANTINED default | ENG-01…05 adversarial | **Joined** |
| 2 | Evidence integrity & eligibility | `verifySourceIntegrity`, `handleIntegrityFailure`, trust elevation explicit | **F-H1/F-H2** re-probed through ENG-13 | **Joined** |
| 3 | Claim extraction & scientific classification | `extractClaims`, dimensions, no auto-promote theory→practical | ENG-06…09 | **Joined** |
| 4 | Parameter-aware scope | Catalog ParameterSets, family fail-closed | ENG-01/11 matrices | **Joined** |
| 5 | Attack complexity & resources | Foundation analysis + `AttackResourceAssumptions` | **L-FA1/L-CX1** ENG-09/13 | **Joined** (structuring ≠ math proof) |
| 6 | Asset inventory matching | `evaluateApplicability` + fixture inventory | ENG-11 | **Joined**; soft FP if consumers ignore `matchQuality` (**L-IMPACT-02**) |
| 7 | Multi-asset impact | `analyzeResearchToAssetImpact` six outcomes + explanations | ENG-11 | **Joined**; CONFIRMED path verified |
| 8 | Invalidation & reconciliation | Lifecycle hooks + `correctClaimContent` + `reconcileStaleImpactAgainstClaims` | ENG-13 **M-IMPACT-01 closed** | **Joined** on API; **L-MUT-02** out-of-band needs reconcile |
| 9 | Reassessment & history | `reassessResearchToAssetImpact`; INVALIDATED retained | ENG-12/13 | **Joined** |
| 10 | Human/machine outputs | CLI JSON (`cri impact`, `status`, `correct-claim`, `reconcile-impact`, …) | ENG-10/11/13 CLI probes | **Joined**; no operator alert surface |

**Unsupported automation claims (explicit non-joins):** no auto vulnerability declaration, no org exposure (Phase 3), no crypto replacement/migration, no continuous feed ingestion.

**Ambiguous ownership:** CRI-00 decision owners remain `OWNER_UNKNOWN` (external). Title/summary are presentation-only (**L-MUT-01**) — UI ownership must not treat them as science.

---

## 3. Capability matrix (implemented / verified / limited / missing)

| Capability | State |
|---|---|
| Shared research model (SRM) through `cri-srm-1.5.0` | **Implemented + independently reviewed** (incremental IRs) |
| Provenance + integrity fail-closed | **Implemented + verified** (F-H1) |
| Quarantine / SOURCE_ASSERTION practical gates | **Implemented + verified** (F-H2) |
| Foundation / structure consistency | **Implemented + verified** (L-FA1) |
| Attack resource assumption model | **Implemented + verified** (L-CX1) |
| Parameter-specific multi-asset impact | **Implemented + verified** (ENG-11) |
| Claim mutation → impact invalidation | **Implemented + verified** (ENG-13 / M-IMPACT-01) |
| Deterministic CLI + machine-readable impact | **Implemented + partially verified** |
| Explicit reassessment | **Implemented + verified** |
| Scheduled / continuous research ingestion | **Not implemented** |
| Automatic out-of-band edit detection (watchdog) | **Not implemented** (manual `reconcile-impact` / assess-time reconcile only) |
| Stale-ACTIVE operator alerts / dashboards | **Not implemented** |
| Enterprise-scale performance evidence | **Limited** (ENG-11 probes n≤200; not capacity/SLA) |
| RBAC / SoD / production identity for CRI store | **Not implemented** in CRI slice (CVR identity is separate lineage) |
| Deployment / upgrade / backup / retention runbooks for CRI store | **Not implemented** as verified ops evidence |
| Monitoring / observability (metrics, pages) | **Not implemented** |
| Stable versioned public API (beyond CLI/library) | **Limited** (in-repo CLI + TS module; no published API contract/versioning program) |

---

## 4. Operational readiness (distilled)

| Dimension | Evidence | Judgment |
|---|---|---|
| Scheduled / continuous ingestion | No cron/webhook/feed in `cri/` | **Missing** — and **should not** lead until reconcile/alerts exist |
| Out-of-band edit detection | Digest + reconcile; no FS/DB watcher | **Partial** — heal exists; detection is opt-in |
| Stale-result visibility | History + CLI; no alert | **Partial / gap** |
| Failure recovery & replay | Invalidation + reassess; restart preserves INVALIDATED (ENG-13) | **Implemented (lab)** |
| Auditability / reproducibility | Append-only history, digests, fingerprints | **Implemented (lab)** |
| Performance beyond n=12 | Independent n=50/200 timings | **Limited evidence** — not enterprise scale |
| Monitoring / ownership | None for CRI ops | **Missing** |
| Access control / SoD | Not in CRI slice | **Missing** for enterprise claim |
| Deploy / upgrade / DR | File-backed JSON store; no verified DR | **Missing** |
| API/CLI stability | Working CLI; no compatibility policy | **Limited** |

---

## 5. Enterprise claim–evidence matrix

| Claim | Supporting evidence | Limitations | Additional verification needed before enterprise language |
|---|---|---|---|
| Research intelligence correctness | SRM + CIRG/Module-LWE demos; ENG-06…09 IRs | Structuring ≠ independent math validation | External cryptanalysis attestation (out of CRI-01/02 scope) |
| Parameter-level applicability | ENG-01/11 matrices | Soft POTENTIAL on PARTIAL_PARAMS | Operator UX tests that `matchQuality` is enforced in workflows |
| Practical exploitability classification | F-H2; theory≠CONFIRMED | Explicit elevation still human | Policy that elevation requires dual control |
| Multi-asset impact accuracy | ENG-11 IR + CONFIRMED positive control | Duplicate assetId handling weak | Inventory identity governance |
| Evidence provenance & integrity | F-H1; digest-bound artifacts | Lab file store | Production object storage + signing |
| Decision invalidation & reassessment | ENG-12/13; M-IMPACT-01 closed | L-MUT-02 transient window | **Scheduled reconcile + stale alerts** |
| Operational resilience | Restart/idempotency probes | No HA/DR evidence | Deploy/DR exercise |
| Scale & performance | n≤200 single-host | No SLA / multi-tenant | Capacity plan only after ops MVP |
| Security & identity | CVR lineage separate | CRI store unauthenticated | Bind CRI ops to existing identity **after** ops MVP, not instead of it |
| Deployment & supportability | `npm`/CLI local | No support runbook | Ops packaging |

**Unqualified “enterprise ready” is not supported** by this evidence.

---

## 6. Residual-risk register (prioritized)

| ID | Sev | Risk | Why it matters now | Disposition |
|---|---|---|---|---|
| **R-OPS-01** | **High (ops)** | Stale ACTIVE impact after out-of-band claim edits until reconcile (**L-MUT-02**) | In any multi-writer or scripted environment, authority can briefly lie | **Next milestone** — operational reconciliation |
| R-OPS-02 | Medium | No stale/alert surface; operators may never run `reconcile-impact` | Silent reliance on happy-path APIs | Include in next milestone |
| R-UX-01 | Medium | `POTENTIAL` + PARTIAL_PARAMS soft over-inclusion (**L-IMPACT-02**) | Misread as exposure | Policy/UX; not a new science engine |
| R-UX-02 | Low | Title/summary can narrate breaks (**L-MUT-01**) | Social-engineering via metadata | Documentation + UI binding rules |
| R-UX-03 | Low | Quarantine hidden if only `outcome` read on NA (**L-IMPACT-01**) | Incomplete triage | Consumer contract |
| R-SCALE-01 | Low→Med later | Only n≤200 probe evidence | Premature capacity work | **Defer** until ops MVP |
| R-INGEST-01 | Low now | No continuous ingestion | Feed without reconcile amplifies R-OPS-01 | **Defer** |
| R-ORG-01 | External | CRI-00 hold / Phase 3 unauthorized | Blocks org exposure automation | External; not CRI-01/02 engineering |

---

## 7. What is *not* the next gap

| Candidate | Why not next |
|---|---|
| **Continuous ingestion** | Would increase mutation/feed rate into a system that still lacks mandatory stale detection/alerts. Amplifies R-OPS-01. |
| **Scale validation program** | Scientific path is coherent at demonstrated sizes; lacking SLA/ops ownership makes scale work speculative backlog. |
| **More algorithm taxonomy / Phase 3 exposure** | Unauthorized; does not fix operational authority of existing conclusions. |
| **Endless soft-UX polish** (heuristics, duplicate IDs) | Real but secondary; does not determine whether confirmations remain trustworthy in ops. |

---

## 8. Smallest justified next engineering milestone

### **ENG-15 (recommended): Operational Reconciliation & Stale-Impact Visibility MVP**

**Goal:** Make “current authoritative impact” trustworthy under real operator/script use—without ingest pipelines or scale programs.

**In scope (minimal):**

1. Store health: detect ACTIVE impacts whose `claimContentDigest` ≠ live claim (surface count + ids).  
2. Scheduled or boot/CLI-enforced reconcile with machine-readable report (`staleFound`, `invalidated`, `unresolved`).  
3. Fail-closed `cri status` (or equivalent) flag when stale ACTIVE confirmations exist.  
4. Operator-facing note: authoritative mutations must use `correctClaimContent`; reconcile is mandatory after any raw store edit.  
5. Adversarial tests for stale detection without waiting for next assess; preserve ENG-13 invariants.

**Out of scope:** continuous research feeds, enterprise capacity benches, Phase 3, CRI-00, new crypto families, UI productization beyond CLI/status.

**Success criterion:** Independent review can show **no ACTIVE CONFIRMED** remains when claim decision content has drifted—without requiring a full reassessment run to notice the drift.

---

## 9. Verdict rationale

| Option | Application |
|---|---|
| **`CRI_01_02_CAPABILITY_COHERENT_WITH_LIMITATIONS`** | **Selected.** End-to-end research→impact path is joined and independently reviewed through ENG-13; residuals are operational/consumer, not a broken scientific core. |
| `CRI_01_02_CAPABILITY_INCOMPLETE` | Not selected — core CRI-01/02 objectives (model, evidence gates, parameter impact, invalidation) are present and reviewed. |
| `INSUFFICIENT_EVIDENCE` | Not selected — lineage + tip regressions + IR reports provide adequate assessment evidence. |

---

## Completion

**`CRI_01_02_CAPABILITY_ASSESSMENT_COMPLETE`**

Stop after this assessment. No implementation in ENG-14.
