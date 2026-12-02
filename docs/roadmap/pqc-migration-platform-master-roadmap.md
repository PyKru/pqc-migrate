# PQC Migration Platform — Master Roadmap

**As of:** December 2, 2026  
**Overall direction:** Build an evidence-driven, auditable, security-conscious platform for discovering quantum-vulnerable cryptography, assessing post-quantum migration exposure, evaluating cryptographic research, and supporting controlled migration decisions.

**ENG-16 update:** Independent review of ENG-15 operational reconciliation published at `6d8c042` — verdict **`VERIFIED_WITH_LIMITATIONS`**. Capability tip remains **`944612e`** / **`cri-srm-1.6.0`**.

**ENG-17 update:** Controlled-pilot / operational acceptance assessment complete — verdict **`CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS`**. Schema unchanged. Does **not** authorize continuous ingest, scale, Phase 3, or BENCH-03/04.

**ENG-17 IR (assessment pack + L-IR17 honesty):** Store independent review disposition **`PASS_WITH_LIMITATIONS`** — tip-facing record at `docs/cri/engineering-17/independent-review.md`. Does **not** upgrade to unqualified PASS; does **not** invent CRI-00 owners / `ACCEPTED_RISK`; tip honesty land **NOT APPROVED** (SoD).

**ENG-17 IR limitations (L-IR17-01…03):** Engineering honesty **`CRI_ENG17_IR_LIMITATIONS_HONESTY_COMPLETE`**; limitations **`CRI_ENG17_IR_LIMITATIONS_RETAINED`** (blank sponsor checkboxes; string locks ≠ ops re-probe; ENG-16 Low residuals under pilot constraints). No invented owners; no Phase 3 / BENCH / ingest / scale expansion.

**INV-CUST-IR:** Store independent review disposition **`PASS_WITH_LIMITATIONS`** — tip-facing record at `docs/assurance/inventory-custody/independent-review.md`. JSON-only DIGFORGE / REPOINT-DIG closed; L-INV-CUST-IR-01…05 retained. Does **not** invent CRI-00 owners / `ACCEPTED_RISK`; does **not** claim A1 / hybrid / agility **complete**; tip honesty land **NOT APPROVED** (SoD).

**BENCH-auth update:** Authorization-gate resolution complete — status **`BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`**. Request A/B decision-pack honesty complete — status **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** / decision state **`REQUEST_A_AND_B_APPROVED`**. BENCH-03 Request A **APPROVED** (ENG-ORCH-01 `BENCH-03-WL`); workloads under `docs/bench-03/`; store IR **`PASS_WITH_LIMITATIONS`** — tip honesty land **NOT APPROVED**. BENCH-04 Request B **APPROVED** (ENG-ORCH-01 `BENCH-04-WL`); workloads **`BENCH_04_CBOM_INTEROPERABILITY_WORKLOADS_COMPLETE`** under `docs/bench-04/`; store IR **`PASS_WITH_LIMITATIONS`** — tip honesty land **NOT APPROVED**; ≠ ADV-008 schema CI.

**OPS-HARDEN update:** ENG-ORCH-01 grant `OPS-HARDEN-BEYOND-CADENCE` — cadence monitor + same-host process lock **implemented** on tip. Store independent review disposition **`PASS_WITH_LIMITATIONS`** — tip record `docs/cri/ops-hardening/independent-review.md`. Tip honesty land **NOT APPROVED** (SoD). Does **not** authorize ingest daemon / production scale / enterprise readiness.

**Phase 3 update:** Explicit user grant `PHASE3-IMPL` recorded — product status **`PHASE_3_AUTHORIZED`** under trust class **`LAB_SYNTHETIC_EXPLICITLY_UNTRUSTED`**. Implementation **`PHASE_3_IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`** (historical machine token). Lab product tipped under `docs/cvr-01/phase-3/`. Store IR disposition **`PASS`** — tip record `docs/cvr-01/phase-3/independent-review.md`. Tip honesty land **NOT APPROVED** (SoD). CRI-00 remains **`EXTERNAL_HOLD`** / incomplete; owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0`; org-authoritative CONFIRMED **blocked**. Kickoff readiness **`PHASE_3_KICKOFF_READINESS_COMPLETE`** and residual honesty **`PHASE_3_RESIDUAL_DISPOSITION_HONESTY_COMPLETE`** remain frozen historical SoTs (kickoff digest `fb6148a25b…` not rewritten). Integrity-trusted CRI-01 readiness remains **`NOT_READY_FOR_PHASE3_AUTHORIZATION`**.

**Ingest/scale auth update:** Authorization-gate resolution complete — status **`INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`**. ENG-ORCH-01 explicit grant + Request A/B **APPROVED** — tracks **`IMPLEMENTATION_AUTHORIZED`** with product trees `docs/ops-scale/` / `docs/ops-ingest/`. Store IR disposition **`PASS`** — tip record `docs/ops-ingest/independent-review.md`. Tip honesty land **NOT APPROVED** (SoD). Do **not** emit `CONTINUOUS_INGESTION_READY`; production scale **not** established.

**Grant-slice tip IR honesty:** Store IRs mirrored on tip for PHASE3 (**PASS**), BENCH-03/04 (**PASS_WITH_LIMITATIONS**), OPS-HARDEN (**PASS_WITH_LIMITATIONS**), CONTINUOUS-INGEST/SCALE (**PASS**), CRI-03/04/05 (**PASS_WITH_LIMITATIONS**), N-CRCR7-A1 advance (**PASS_WITH_LIMITATIONS**; still **ADVANCED_NOT_COMPLETE**). Tip honesty land **NOT APPROVED** (SoD). No invented owners / `ACCEPTED_RISK`; no A1/hybrid/agility **complete** claims.

**External-hold honesty update:** Residual ranks 6–9, 11 locked under `docs/external-holds/` — status **`EXTERNAL_HOLD_HONESTY_SCAFFOLDING_COMPLETE`**. CRI-00 owners / `ACCEPTED_RISK`, BENCH-02 seal / `NON_HOLDOUT_QUALIFIED`, A1 complete, hybrid/agility complete remain **`EXTERNAL_HOLD`** (require external authority); auto production cert/key replace remains **`FORBIDDEN`**. Scaffolding ≠ holds resolved; no invented owners; tip honesty land **NOT APPROVED** (SoD).

---

## 1. Executive project status

| Workstream | Current status | Authorization / approval |
|---|---|---|
| Discovery, inventory, and intelligence foundation | Implemented; multiple assurance tracks completed | Existing project scope |
| SEM-01 / SEM-02 | Independently verified closed | Completed |
| PASS-ADV-15 | Separate assurance track closed | Completed |
| E2E trust-boundary remediation | Major findings remediated; limitations remain | Completed within existing scope |
| INV-CUST | Store IR **`PASS_WITH_LIMITATIONS`** — tip disposition under `docs/assurance/inventory-custody/independent-review.md` | Existing workstream; L-INV-CUST-IR retained; tip honesty land NOT APPROVED |
| CVR-01 Phase 0 | Complete | Approved baseline work |
| CVR-01 Phase 1 | `PHASE_1_VERIFIED_WITH_LIMITATIONS` | Scope decision accepted |
| CVR-01 Phase 2 | `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` | Explicitly authorized |
| CRI-01 | Shared research and analysis core implemented through ENG-15 | Explicitly authorized |
| CRI-02 | Multi-asset research-to-impact capability implemented through ENG-15 | Explicitly authorized |
| ENG-16 | **`VERIFIED_WITH_LIMITATIONS`** — review complete @ `6d8c042` | Review-only; no new product authorization required |
| ENG-17 | **`CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS`** — assessment complete; pack IR **`PASS_WITH_LIMITATIONS`** | Explicit per-slice grant; assessment only (no schema bump); L-IR17 retained; tip honesty land NOT APPROVED |
| OPS-HARDEN | Cadence monitor + same-host process lock implemented; store IR **`PASS_WITH_LIMITATIONS`** | Explicit ENG-ORCH-01 grant; tip honesty land NOT APPROVED; not ingest daemon / enterprise |
| Continuous ingest / scale validation | Tracks **`IMPLEMENTATION_AUTHORIZED`**; product trees tipped; store IR **`PASS`** | Explicit ENG-ORCH-01 grant; tip honesty land NOT APPROVED; no `CONTINUOUS_INGESTION_READY`; production scale not established |
| CRI-00 | Org disposition incomplete; engineering honesty + scaffolding complete | External authority still pending; no invented owners / `ACCEPTED_RISK`; not self-approved |
| External holds (6–9, 11) | **`EXTERNAL_HOLD_HONESTY_SCAFFOLDING_COMPLETE`** | Tip lock at `docs/external-holds/`; holds unresolved; auto prod cert replace **FORBIDDEN**; not self-approved |
| Phase 3 | **`PHASE_3_AUTHORIZED`** (lab/synthetic trust class); store IR **`PASS`** | CRI-00 EXTERNAL_HOLD retained; org-authoritative CONFIRMED blocked; tip honesty land NOT APPROVED |
| CRI-03 | **`CRI_03_AUTHORIZED`** epic slice; store IR **`PASS_WITH_LIMITATIONS`** | Explicit ENG-ORCH-01 grant `CRI-03`; A1 ADVANCED_NOT_COMPLETE; CRI-00 EXTERNAL_HOLD; tip honesty land NOT APPROVED |
| CRI-04 | **`CRI_04_AUTHORIZED`** epic slice; store IR **`PASS_WITH_LIMITATIONS`** | Explicit ENG-ORCH-01 grant `CRI-04`; hybrid ≠ complete; A1 ADVANCED_NOT_COMPLETE; CRI-00 EXTERNAL_HOLD; tip honesty land NOT APPROVED |
| CRI-05 | **`CRI_05_AUTHORIZED`** epic slice; store IR **`PASS_WITH_LIMITATIONS`** | Explicit ENG-ORCH-01 grant `CRI-05`; agile ≠ complete; A1 ADVANCED_NOT_COMPLETE; CRI-00 EXTERNAL_HOLD; tip honesty land NOT APPROVED |

**Overall assessment:** The research-to-impact core is coherent and independently reviewed through ENG-13. Operational reconciliation is implemented (**ENG-15**) and independently verified with limitations (**ENG-16**). Controlled-pilot operational acceptance is **conditionally** assessed (**ENG-17**). Broader enterprise readiness has **not** been established.

---

## 2. Roadmap — completed milestones

### A. Cryptographic discovery and intelligence foundation

**Objective:** Establish a reliable evidence-based foundation for discovering cryptographic assets and understanding their quantum exposure.

Completed capabilities include:

- Scoped discovery orchestration and independent collectors.
- Cryptographic inventory and asset identity.
- Quantum-risk classification.
- CycloneDX 1.6 CBOM integration.
- TLS, certificate, SSH, source, and dependency discovery.
- Passive network telemetry ingestion and normalization.
- Explicit observation provenance:
  - `DIRECTLY_OBSERVED`
  - `PARSED_FROM_CONFIGURATION`
  - `PARSED_FROM_SOURCE`
  - `INFERRED`
  - `UNKNOWN`
- Local-first, bounded collection and evidence handling.

Important safety boundaries established:

- Port 443 traffic alone does not establish TLS.
- JA3/JA4 fingerprints alone do not establish negotiated cryptography.
- TLS 1.3 cipher suites do not identify the key-exchange mechanism.
- Private SSH keys and secrets are not collected.
- Synthetic-corpus results are not production accuracy claims.

**Status:** Foundational capability implemented, with multiple assurance tracks completed and limitations retained.

### B. Discovery and trust assurance

| Track | Achievement | Status |
|---|---|---|
| SEM-01 / SEM-02 | Separated negotiated KEX, offered groups, and certificate algorithms across inventory, CBOM, and intelligence | Independently verified closed |
| PASS-ADV-15 | Artifact hashing at ingest and verification with explicit integrity outcomes | Separate assurance track closed |
| E2E trust boundary | Integrity gates, service identity separation, and immutable subject binding | Major remediation independently verified with limitations |
| INV-CUST | HMAC custody receipts for JSON-only DIGFORGE/REPOINT-DIG issues | Independently verified **`PASS_WITH_LIMITATIONS`** (L-INV-CUST-IR-01…05 retained; tip honesty land NOT APPROVED) |

PASS-ADV-15 integrity outcomes:

- `INTACT`
- `MISSING`
- `MODIFIED`
- `TRUNCATED`
- `SUBSTITUTED`

Important limitation: a matching digest establishes consistency with the recorded digest, not source authenticity, completeness, or truth.

The E2E trust-boundary work also addressed findings involving forged integrity states, passive-origin marker stripping, and subject-binding bypasses. The Round 3 review independently verified TB-REV-02-R2 closed, while retaining other inventory-custody limitations.

---

### C. CVR-01 — Cryptographic Validation and Review

**Objective:** Build a durable, auditable workflow for cryptographic validation, review, evidence, and decision history.

#### Phase 0 — Baseline and reuse mapping

- Completed at `1a89656`.
- Cross-link documentation at `2f846e9`.
- Scope was baseline and reuse mapping, not feature implementation.

**Complete.**

#### Phase 1 — Durable validation and decision history

Implementation:
- `85eb1cf`
- Residual remediation: `50cbab6`
- Independent review pack: `d4e69c8`

Capabilities:
- Durable CVR entities.
- State machine.
- Hash-chained decision history.
- Filesystem-backed store.
- Validation-pending resolution semantics.

Independent review:
- `PHASE_1_VERIFIED_WITH_LIMITATIONS`
- Five prior residuals closed.
- Hash-chain limitations retained.
- R2-09c stale `approvalStatus` through raw-store forgery remained non-blocking because authorization failed closed.

**Approval:** Scope decision `87b817d` accepted the Phase 1 verdict and limitations. Phase 2 was not automatically authorized by that decision.

**Verified with limitations; scope accepted.**

#### Phase 2 — Trust boundary elimination and authenticated review

Phase 2 was separately proposed and explicitly approved:

- Proposal: `3074b8f`
- Authorization: `8e46c73`
- Initial implementation: `dd24a62`

The initial independent review identified four High findings:
- Artifact substitution fail-open.
- Overstatement of claim scope and practicality.
- Forgeable completed expert review.
- Retraction not invalidating dependent conclusions.

Subsequent remediation addressed these and later Medium hardening findings.

The user then explicitly authorized the deeper trust-boundary assignment, including:

- Dual evidence isolation.
- Separate OS identities.
- Privileged evidence-storage broker.
- OIDC human identity.
- WebAuthn authentication.
- Reviewer authorization.
- Ed25519 review attestations.

Final reported independent verdict:

`PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS`

- Independent review commit: `ff9682c`
- 43/43 independent probes.
- Eight residual findings F-TB-IR-01 through F-TB-IR-08.

**Approval:** Phase 2 implementation and trust-boundary work were explicitly authorized. The final verdict remains limited; it is not unrestricted certification.

**Phase 2 independently verified with limitations.**

---

### D. CRI-01 / CRI-02 — Cryptographic Resilience Intelligence

**Objective:** Turn cryptographic research into parameter-aware, evidence-backed, asset-specific impact assessments.

**Authorization:** The user explicitly authorized CRI-01 and CRI-02 engineering under `CRI-ENGINEERING-01`, beginning with a shared parameter-aware research model.

This authorization did not include CRI-00, Phase 3, or CRI-03/04/05.

#### ENG-02 — Shared research model vertical slice

- Commit: `88b4bba`
- Initial ingestion-to-applicability pipeline.
- First-class `AttackAssessment`.
- Deterministic reprocessing.
- CIRG research fixture.
- Explainable CLI.

Status: `CRI_SHARED_RESEARCH_MODEL_VERTICAL_SLICE_IMPLEMENTED_PENDING_REVIEW`

#### ENG-03 — Initial independent adversarial review

Verdict: `REMEDIATION_REQUIRED`

High findings:
- F-H1: evidence integrity changes did not invalidate active applicability.
- F-H2: quarantined or `SOURCE_ASSERTION` practical claims could produce `APPLICABLE`.

#### ENG-04 / ENG-05 — Trust remediation and review

- ENG-04 remediation: `7fccae3`.
- Evidence integrity now invalidates dependent active applicability.
- Quarantined and source-assertion claims cannot independently establish practical applicability.
- ENG-05 review gate subsequently held; F-H1/F-H2 were independently re-probed on later lineage.

#### ENG-06 / ENG-07 — Mathematical foundation and attack complexity

- Schema: `cri-srm-1.2.0`.
- Foundation taxonomy and `AlgebraicStructure`.
- Mathematical foundation and attack complexity analysis.
- CLI foundation and complexity commands.
- ENG-07 verdict: `VERIFIED_WITH_LIMITATIONS`.

Residuals:
- L-FA1: parameter-structure contradictions needed stronger treatment.
- L-CX1: hardware, circuit, and parallelization assumptions were not first-class.

#### ENG-08 / ENG-09 — Foundation and complexity remediation

- ENG-08 commit: `8182df2`.
- Schema: `cri-srm-1.3.0`.
- L-FA1: consistency outcomes and contradiction handling.
- L-CX1: first-class resource assumptions, including hardware, circuits, qubits, parallelization, memory, and time.
- ENG-09 independently verified both findings closed.

Verdict: `VERIFIED_WITH_LIMITATIONS`

#### ENG-10 / ENG-11 — Multi-asset research-to-impact

- ENG-10 commit: `90f42165fe3841fa1a777327cf589dfa7cc518bb`.
- Schema: `cri-srm-1.4.0`.
- Multi-asset impact analysis.
- Six explicit impact outcomes:
  - `CONFIRMED_APPLICABILITY`
  - `POTENTIAL_APPLICABILITY`
  - `NOT_APPLICABLE`
  - `INSUFFICIENT_EVIDENCE`
  - `CONFLICTING_EVIDENCE`
  - `QUARANTINED_EVIDENCE`

ENG-11 independent review:

- Target: `90f4216`.
- Verdict: `VERIFIED_WITH_LIMITATIONS`.
- Confirmed applicability was shown to be reachable when evidence warranted it.
- Theoretical, quarantined, and source-assertion paths could not confirm.
- F-H1, F-H2, L-FA1, L-CX1 re-probed PASS.
- Residual M-IMPACT-01: claim-content edits could leave active confirmed impacts stale.

#### ENG-12 / ENG-13 — Claim mutation invalidation

ENG-12:
- Commit: `3fdbcaeab9f78b88b2c9e4f53b2bdb4fcecb8fb3`.
- Schema: `cri-srm-1.5.0`.
- Decision-relevant claim edits invalidate dependent active impacts.
- Title and summary edits are non-invalidating.
- Reassess, reconcile, and CLI support added.
- CRI tests: 82/82.
- CVR tests: 144/144.

ENG-13 independent review:
- Target: `3fdbcae`.
- Verdict: `VERIFIED_WITH_LIMITATIONS`.
- M-IMPACT-01 independently closed.
- Original defect reproduced against `90f4216`.
- Remediation verified through API and reconciliation.
- 39 probes passed, 1 limitation recorded, 0 failures.
- CRI 82/82; CVR 144/144.

Remaining limitations:
- Title/summary are not decision content.
- Out-of-band edits require reconciliation.

#### ENG-14 — Capability closure assessment

Verdict:

`CRI_01_02_CAPABILITY_COHERENT_WITH_LIMITATIONS`

Conclusion:
- The research-to-impact core through ENG-13 is joined and independently reviewed.
- The next gap was operational reconciliation and stale-impact visibility.
- Continuous ingestion would amplify the unreconciled-mutation risk.
- Scale work is premature without operational confidence.
- Unqualified enterprise readiness is unsupported.

#### ENG-15 — Operational reconciliation MVP

- Schema: `cri-srm-1.6.0`.
- Implementation tip: `944612e`.
- Documentation note: `f841e44`.

Implemented:
- Reconciliation runs.
- Freshness watermarks.
- Operator role gates.
- CLI inspect, run, and export.
- Operational freshness layer on existing impact lifecycles.
- Failed or incomplete runs do not advance watermarks.
- Reassessment is required before confirmation returns.
- Unreconciled results are never treated as current.

Tests:
- CRI: 97/97.
- CVR: 144/144.

Status at implementation:

`CRI_OPERATIONAL_RECONCILIATION_MVP_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW`

#### ENG-16 — Independent adversarial review of operational reconciliation

- Target: `944612e` / `cri-srm-1.6.0`.
- Review publish: `6d8c042`.
- Mode: review-only; no product code changes.
- Independent probes: **48 PASS · 0 FAIL · 1 LIMITATION**.
- Suites @ target: CRI **97/97** · CVR **144/144**.

Verdict: **`VERIFIED_WITH_LIMITATIONS`**

Completion status: **`CRI_OPERATIONAL_RECONCILIATION_INDEPENDENT_REVIEW_COMPLETE`**

Residuals (non-blocking): L-OPS-01 (no scheduled daemon), L-OPS-02 (cooperative lock), L-OPS-03 (multi-writer OS races not probed), L-MUT-01 (presentation fields), L-MUT-02 residual (OOB edits visible until reconcile).

Report: `docs/cri/engineering-16/independent-review.md`

#### ENG-17 — Controlled-pilot / operational acceptance assessment

- Mode: assessment + acceptance-criteria lock (explicit coordinator grant).
- Capability tip unchanged: `944612e` / `cri-srm-1.6.0`.
- ENG-16 evidence reused (not re-litigated): `VERIFIED_WITH_LIMITATIONS`.
- Ownership + reconciliation cadence documented for single-writer, operator-invoked pilot.
- Low residuals (L-OPS-01…03, L-MUT-01/02) dispositioned as **acceptable under pilot constraints** — no product remediation in this slice.
- Machine evidence: `docs/evidence/cri/controlled-pilot-acceptance.json`.

Verdict: **`CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS`**

Completion status: **`CRI_CONTROLLED_PILOT_OPERATIONAL_ACCEPTANCE_ASSESSMENT_COMPLETE`**

Pack: `docs/cri/engineering-17/`

#### ENG-17 IR limitations honesty (L-IR17-01…03)

- Mode: minimum honest closure / docs / tests only (explicit coordinator grant).
- Does **not** invent sponsor owners, re-probe ENG-16 ops, product-remediate L-OPS/L-MUT, or expand Phase 3 / BENCH / ingest / scale.
- Assessment evidence digest frozen; companion evidence: `docs/evidence/cri/eng17-ir-limitations.json`.

Honesty status: **`CRI_ENG17_IR_LIMITATIONS_HONESTY_COMPLETE`**

Retention status: **`CRI_ENG17_IR_LIMITATIONS_RETAINED`**

---

## 3. Current position — December 2, 2026

**Research-to-impact core coherent** · **Operational reconciliation independently verified with limitations** · **Controlled-pilot ops acceptance conditional** · **Enterprise readiness not established**

The project has moved through four major capability layers:

| Layer | What exists | Position |
|---|---|---|
| Discovery | Cryptographic asset discovery and inventory | Implemented with assurance limitations |
| Validation | Evidence, trust boundaries, review, and decision history | Phase 1/2 independently verified with limitations |
| Intelligence | Parameter-aware research, mathematical foundations, complexity, and multi-asset impact | Independently reviewed through ENG-13 |
| Operations | Freshness watermarks, reconciliation, stale-impact visibility, operator workflows | Implemented (ENG-15); independently verified with limitations (ENG-16); controlled-pilot acceptance assessed (ENG-17) |

**The current technical baseline is `cri-srm-1.6.0` at `944612e`.**

The research-to-asset core is established. Operational freshness guarantees are independently verified with documented limitations. Controlled-pilot operational acceptance is **conditionally** complete under ENG-17 constraints. OPS-HARDEN (cadence monitor + same-host process lock) is **implemented**; store IR **`PASS_WITH_LIMITATIONS`** (tip honesty land **NOT APPROVED**). Scale validation, continuous ingestion, and Phase 3 lab product are **already explicitly authorized** and tipped (ENG-ORCH-01 / `PHASE3-IMPL`); store IRs **`PASS`** / **`PASS_WITH_LIMITATIONS`** as applicable — tip honesty land **NOT APPROVED**. Do **not** emit `CONTINUOUS_INGESTION_READY`; production scale **not** established; CRI-00 **`EXTERNAL_HOLD`** retained. Further expansion remains gated and is **not** automatic.

---

## 4. Pending work and review gates

### Immediate priority (post–ENG-17)

No High/Critical ENG-16 findings. ENG-17 assessment complete under explicit grant. Blocking remediation is **not** required for a constrained controlled pilot.

| Priority | Potential activity | Entry condition |
|---|---|---|
| 1 | ~~Operational acceptance / controlled-pilot assessment~~ | **Done (ENG-17)** — conditional accept with limitations |
| 2 | ~~Independent review of ENG-17 assessment pack~~ | **Done** — store IR **`PASS_WITH_LIMITATIONS`** (L-IR17 retained; tip honesty land NOT APPROVED) |
| 3 | ~~Operational monitoring / hardening beyond documented cadence~~ | **Done (OPS-HARDEN)** — store IR **`PASS_WITH_LIMITATIONS`**; tip honesty land NOT APPROVED; not ingest daemon / enterprise |
| 4 | ~~Scale validation~~ | **Authorized + tipped** (ENG-ORCH-01 `SCALE-VALIDATION`) — store IR **`PASS`**; tip honesty land NOT APPROVED; production scale **not** established |
| 5 | ~~Continuous research ingestion~~ | **Authorized + tipped** (ENG-ORCH-01 `CONTINUOUS-INGEST`) — store IR **`PASS`**; tip honesty land NOT APPROVED; do **not** emit `CONTINUOUS_INGESTION_READY` |
| 6 | Remediate ENG-16 Low residuals only if they block a named pilot requirement | Pilot criteria require it (ENG-17: none block constrained pilot); OPS-HARDEN partially addresses L-OPS-01/02 without closing L-OPS-03 |

Continuous-ingestion **readiness** remains deliberately unclaimed. Authorized product slices are not automatic enterprise features.

### Separate governance and approval track

**CRI-00 — External organizational decision**

Current state:
- `CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION`
- Residual disposition incomplete.
- Engineering disposition honesty complete (`CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE`) — lab IR-INT-01…03 fail-closed / elevation gates; **not** org disposition complete; **not** self-approved.
- Org disposition scaffolding complete (`CRI_00_ORG_DISPOSITION_SCAFFOLDING_COMPLETE`) — verified handoff fields + org-authority must-fill schema machine-locked; **still not** disposition complete; **not** self-approved; **no** invented owners / `ACCEPTED_RISK`.
- Eight findings assessed with engineering recommendations.
- All eight decisions remain `PENDING_AUTHORITY`.
- Zero accepted-risk decisions.
- Owners remain unknown.
- Human acknowledgment not established.
- RPQM-77 handoff remains `PACKAGE_AUTHORED` / `SUBMISSION_UNVERIFIED`.

Pending:
- Verified external submission.
- Acknowledgment.
- Authorized owner assignment.
- Formal disposition by the appropriate organizational authority.
- Independent review of the scaffolding / honesty slices.

CRI-00 is not an engineering blocker for authorized CRI-01/02 work. Do not treat technical remediation as organizational risk acceptance.

---

## 5. Authorization register

This section distinguishes engineering permission from assurance approval and organizational decisions.

| Area | Authorization status | Current boundary |
|---|---|---|
| Discovery and intelligence foundation | Existing project scope | Preserve existing collector and assurance boundaries |
| CVR-01 Phase 0 | Completed | No pending authorization |
| CVR-01 Phase 1 | Scope decision accepted at `87b817d` | `VERIFIED_WITH_LIMITATIONS` accepted |
| CVR-01 Phase 2 | Explicit approval at `8e46c73`; deeper trust-boundary work separately authorized | Completed with limitations |
| CRI-01 | Explicitly authorized under `CRI-ENGINEERING-01` | Engineering permitted |
| CRI-02 | Explicitly authorized under `CRI-ENGINEERING-01` | Engineering permitted |
| ENG-16 | Independent review of authorized work — **complete** | Review-only; no new implementation authorization |
| Controlled pilot / ops acceptance (ENG-17) | **Explicitly authorized** (per-slice grant); assessment **complete**; pack IR **`PASS_WITH_LIMITATIONS`** | Conditional accept with limitations; does **not** authorize hardening/scale/ingest; not unqualified PASS |
| ENG-17 IR limitations honesty (L-IR17-01…03) | **Explicitly authorized** (per-slice grant); honesty **complete**; IR **`PASS_WITH_LIMITATIONS`** | Limitations **retained**; blank sponsor checkboxes; string locks ≠ ops re-probe; no product remediation; tip honesty land not self-approved |
| OPS-HARDEN beyond cadence | **Explicitly authorized** (ENG-ORCH-01 grant); implementation **complete**; store IR **`PASS_WITH_LIMITATIONS`** | Cadence monitor + same-host process lock; **not** ingest daemon / scale; tip honesty land NOT APPROVED |
| CRI-00 | Org disposition pending; engineering honesty + scaffolding complete (lab); A1 advance IR **`PASS_WITH_LIMITATIONS`** | No org risk acceptance; no invented owners; scaffolding ≠ disposition complete; A1 still **ADVANCED_NOT_COMPLETE** |
| BENCH-03 / BENCH-04 gate | Gate resolution complete (`BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`) | Live: BENCH-03 `AUTHORIZED` + BENCH-04 `AUTHORIZED` after separate Request A/B grants; not self-approved |
| BENCH Request A/B decision pack | Decision-pack honesty complete (`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`) | `REQUEST_A_AND_B_APPROVED`; `docs/bench-03/` + `docs/bench-04/` present; not self-approved |
| BENCH-03 workloads | Workloads implemented; store IR **`PASS_WITH_LIMITATIONS`** (`BENCH_03_…_PENDING_INDEPENDENT_REVIEW` historical token) | LAB scale/reliability; holdout still `NOT_SEALED`; tip honesty land NOT APPROVED |
| BENCH-04 workloads | Workloads complete (`BENCH_04_CBOM_INTEROPERABILITY_WORKLOADS_COMPLETE`); store IR **`PASS_WITH_LIMITATIONS`** | Benchmark-only; ≠ ADV-008 schema CI; tip honesty land NOT APPROVED |
| Continuous ingest / scale validation gate | Gate resolution complete (`INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`) | Request A/B APPROVED; tracks `IMPLEMENTATION_AUTHORIZED`; product trees present; store IR **`PASS`**; tip honesty land NOT APPROVED; readiness / production-scale **not** claimed |
| Phase 3 kickoff / CRI-01 readiness gate | Gate complete (`PHASE_3_KICKOFF_READINESS_COMPLETE`) | Frozen historical SoT; digest `fb6148a25b…`; integrity-trusted readiness still `NOT_READY_FOR_PHASE3_AUTHORIZATION` |
| Phase 3 residual disposition honesty (N-CRCR6-01…04) | Honesty complete (`PHASE_3_RESIDUAL_DISPOSITION_HONESTY_COMPLETE`) | Residuals **retained**; proposal status ≠ auth; no CI-green claim; no N-CRCR7/BENCH/ingest overlap; not self-approved |
| Phase 3 implementation | **`PHASE_3_AUTHORIZED`** (lab class); store IR **`PASS`** | Explicit user grant `PHASE3-IMPL`; CRI-00 EXTERNAL_HOLD; owners unknown; `ACCEPTED_RISK`=0; tip honesty land NOT APPROVED |
| CRI-03 | **`CRI_03_AUTHORIZED`** (epic slice); store IR **`PASS_WITH_LIMITATIONS`** | Explicit grant `CRI-03`; diversity intel under existing SRM; A1 not complete; CRI-00 EXTERNAL_HOLD; tip honesty land NOT APPROVED |
| CRI-04 | **`CRI_04_AUTHORIZED`** (epic slice); store IR **`PASS_WITH_LIMITATIONS`** | Explicit grant `CRI-04`; hybrid composition risk under existing SRM; hybrid ≠ complete; A1 not complete; CRI-00 EXTERNAL_HOLD; tip honesty land NOT APPROVED |
| CRI-05 | **`CRI_05_AUTHORIZED`** (epic slice); store IR **`PASS_WITH_LIMITATIONS`** | Explicit grant `CRI-05`; swap readiness / path friction under existing SRM; agile ≠ complete; A1 not complete; CRI-00 EXTERNAL_HOLD; tip honesty land NOT APPROVED |

**Important:** Approval of a phase, acceptance of an assurance verdict, and authorization to begin new engineering are separate decisions. One must not be inferred from another.

---

## 6. What we can and cannot claim today

| Claim | Evidence-based position |
|---|---|
| Cryptographic discovery and inventory foundation exists | Supported, with defined collection limitations |
| CVR-01 Phase 1 is independently verified | Supported with limitations |
| CVR-01 Phase 2 trust boundary is independently verified | Supported with limitations |
| CRI-01/02 research-to-impact core is coherent | Supported by ENG-14 |
| Parameter-aware applicability is implemented and reviewed | Supported through ENG-13 |
| Claim mutation invalidation is independently verified | Supported; M-IMPACT-01 closed |
| Operational reconciliation is implemented | Supported by ENG-15 |
| Operational reconciliation is independently verified | **Supported with limitations** (ENG-16) |
| Controlled-pilot ops acceptance (conditional) | **Supported with limitations** (ENG-17 assessment; pack IR **`PASS_WITH_LIMITATIONS`**; L-IR17-01…03 retained) |
| Continuous ingestion is ready | Not established |
| Production-scale performance is established | Not established |
| Unqualified enterprise readiness | Not supported |
| Third-party or regulatory certification | Not established |
| Organizational risk acceptance for CRI-00 | Not established |

---

## 7. Recommended milestone sequence

**Current roadmap**

1. **Discovery and trust foundation** — completed with limitations.
2. **CVR-01 Phase 0 and Phase 1** — completed; Phase 1 limitations accepted.
3. **CVR-01 Phase 2** — completed and independently verified with limitations.
4. **CRI-01/02 shared research model** — completed through ENG-09.
5. **Multi-asset research-to-impact** — completed and independently reviewed through ENG-11.
6. **Claim mutation invalidation** — completed and independently verified through ENG-13.
7. **Capability closure assessment** — completed through ENG-14.
8. **Operational reconciliation MVP** — implemented through ENG-15.
9. **Independent operational verification** — **completed through ENG-16** (`VERIFIED_WITH_LIMITATIONS`).
10. **Controlled-pilot readiness assessment** — **completed through ENG-17** (`CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS`); assessment-pack IR **`PASS_WITH_LIMITATIONS`** (L-IR17-01…03 retained; not unqualified PASS).
11. **Operational hardening (OPS-HARDEN)** — **authorized + implemented**; store IR **`PASS_WITH_LIMITATIONS`** (tip honesty land NOT APPROVED); not ingest daemon / enterprise.
12. **Representative scale validation + continuous-ingest product slices** — **authorized + tipped** under ENG-ORCH-01; store IR **`PASS`**; tip honesty land NOT APPROVED; do **not** emit `CONTINUOUS_INGESTION_READY`; production scale **not** established.
13. **Phase 3 lab product** — **authorized** (`PHASE3-IMPL` / lab trust class); store IR **`PASS`**; tip honesty land NOT APPROVED; CRI-00 **`EXTERNAL_HOLD`** retained; org-authoritative CONFIRMED blocked. Broader integrity-trusted / org expansion still requires separate authority.

---

## 8. Immediate action list

- [x] Complete ENG-16 independent adversarial review.
- [x] Resolve any blocking findings from ENG-16 *(none opened)*.
- [ ] Preserve all historical assurance verdicts *(ongoing)*.
- [x] Assess operational pilot readiness using ENG-16 evidence *(ENG-17; explicit grant)*.
- [x] Confirm operational ownership and reconciliation cadence before any pilot *(ENG-17 pack)*.
- [x] ENG-17 IR limitations honesty lock (L-IR17-01…03) *(docs/tests only; limitations retained)*.
- [x] Independent review of ENG-17 assessment pack + L-IR17 honesty *(store IR **`PASS_WITH_LIMITATIONS`**; tip disposition `docs/cri/engineering-17/independent-review.md`; L-IR17 retained; tip honesty land NOT APPROVED)*.
- [x] Operational monitoring / hardening beyond ENG-17 cadence docs *(OPS-HARDEN; explicit grant)*.
- [x] Independent review of OPS-HARDEN pack *(store IR **`PASS_WITH_LIMITATIONS`**; tip disposition `docs/cri/ops-hardening/independent-review.md`; tip honesty land NOT APPROVED)*.
- [x] Resolve continuous ingest / scale validation authorization-gate honesty *(gate resolution)*.
- [x] Scale validation product slice under per-track APPROVED *(docs/ops-scale + cri/scale-validation; production scale not established)*.
- [x] Continuous ingestion product slice under per-track APPROVED *(docs/ops-ingest + cri/continuous-ingest; do not emit CONTINUOUS_INGESTION_READY)*.
- [x] Independent review of continuous-ingest / scale-validation product slices *(store IR **`PASS`**; tip disposition `docs/ops-ingest/independent-review.md`; tip honesty land NOT APPROVED; readiness / production-scale not claimed)*.
- [ ] Keep CRI-00 on external organizational hold until authorized disposition.
- [x] CRI-00 org disposition scaffolding / verified handoff fields *(docs/machine lock only; disposition still incomplete; no invented owners / ACCEPTED_RISK)*.
- [x] External-hold / FORBIDDEN honesty scaffolding for residual ranks 6–9, 11 *(docs/external-holds + machine lock; holds unresolved; auto prod cert replace FORBIDDEN; NOT APPROVED)*.
- [ ] Keep CRI-00 / BENCH-02 seal / A1·hybrid·agility complete on external authority *(do not Worker-invent)*.
- [x] N-CRCR7-A1 live broker custody advance *(store IR **`PASS_WITH_LIMITATIONS`**; status still **ADVANCED_NOT_COMPLETE**; tip disposition `docs/cvr-01/cri-00/a1-custody-independent-review.md`; tip honesty land NOT APPROVED)*.
- [x] Resolve BENCH-03/04 authorization-gate enforcement honesty *(gate resolution; tracks AUTHORIZED after Request A/B)*.
- [x] Publish BENCH Request A/B decision-pack honesty *(dossiers + lock; Request A/B APPROVED; workloads present)*.
- [x] Establish Phase 3 kickoff / CRI-01 readiness authorization gate *(readiness complete; historical SoT frozen)*.
- [x] Phase 3 residual disposition honesty lock (N-CRCR6-01…04) *(docs/gates only; residuals retained)*.
- [x] Obtain explicit human APPROVED for Phase 3 **implementation** (`PHASE3-IMPL` / lab trust class; CRI-00 EXTERNAL_HOLD retained).
- [x] Independent review of Phase 3 product tip *(store IR **`PASS`**; tip disposition `docs/cvr-01/phase-3/independent-review.md`; tip honesty land NOT APPROVED; CRI-00 EXTERNAL_HOLD retained)*.
- [x] Obtain explicit approval for CRI-03 epic slice (`CRI-03`; A1 ADVANCED_NOT_COMPLETE honesty retained).
- [x] Obtain explicit approval for CRI-04 epic slice (`CRI-04`; hybrid ≠ complete; A1 ADVANCED_NOT_COMPLETE honesty retained).
- [x] Obtain explicit approval for CRI-05 epic slice (`CRI-05`; agile ≠ complete; A1 ADVANCED_NOT_COMPLETE honesty retained).
- [x] Independent review of CRI-03 diversity tip *(store IR **`PASS_WITH_LIMITATIONS`**; tip disposition `docs/cri/cri-03/independent-review.md`; tip honesty land NOT APPROVED)*.
- [x] Independent review of CRI-04 hybrid tip *(store IR **`PASS_WITH_LIMITATIONS`**; tip disposition `docs/cri/cri-04/independent-review.md`; tip honesty land NOT APPROVED)*.
- [x] Independent review of CRI-05 agility tip *(store IR **`PASS_WITH_LIMITATIONS`**; tip disposition `docs/cri/cri-05/independent-review.md`; tip honesty land NOT APPROVED)*.
- [x] Obtain explicit per-track APPROVED before BENCH-04 workloads (ENG-ORCH-01 `BENCH-04-WL`; store IR **`PASS_WITH_LIMITATIONS`**; tip disposition `docs/bench-04/independent-review.md`; tip honesty land NOT APPROVED).
- [x] Obtain explicit per-track APPROVED before BENCH-03 workloads (ENG-ORCH-01 `BENCH-03-WL`; store IR **`PASS_WITH_LIMITATIONS`**; tip disposition `docs/bench-03/independent-review.md`; tip honesty land NOT APPROVED).


## 9. Overall project conclusion

The project has achieved a substantial engineering foundation:

- Cryptographic discovery and evidence collection.
- Durable validation and authenticated review.
- A parameter-aware research model.
- Mathematical foundation and attack-complexity analysis.
- Multi-asset research-to-impact assessment.
- Claim mutation invalidation.
- An operational reconciliation and freshness layer, **independently verified with limitations**.

The immediate technical gate for operational reconciliation is **closed**. Controlled-pilot operational acceptance is **conditionally** assessed (ENG-17). The project should continue to prioritize **assurance, operational reliability, and gated acceptance over feature count**.

The appropriate current description is:

**A coherent, independently reviewed PQC discovery, validation, and research-to-impact platform with an independently verified operational reconciliation MVP and conditional controlled-pilot acceptance (limitations retained)—not yet an unqualified enterprise-ready product.**
