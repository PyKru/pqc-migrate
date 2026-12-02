# Cryptographic Resilience Intelligence — Executable Engineering Roadmap

| Field | Value |
|---|---|
| Document | `docs/roadmap/cryptographic-resilience-intelligence-roadmap.md` |
| Assignment | `CRI-EXECUTION-ROADMAP-02` |
| Roadmap status | **`CRI_EXECUTION_ROADMAP_ESTABLISHED`** |
| Document type | Authoritative execution strategy (single file) |
| Implementation authorization | Per-track (see § auth register / master roadmap) |
| CRI-01…02 implementation | Authorized under `CRI-ENGINEERING-01`; core through ENG-15 (`CRI_01_02_CAPABILITY_COHERENT_WITH_LIMITATIONS`) |
| CRI-03 implementation | **`CRI_03_AUTHORIZED`** epic slice; store IR **`PASS_WITH_LIMITATIONS`**; tip honesty land NOT APPROVED |
| CRI-04 implementation | **`CRI_04_AUTHORIZED`** epic slice; store IR **`PASS_WITH_LIMITATIONS`**; hybrid ≠ complete; tip honesty land NOT APPROVED |
| CRI-05 implementation | **`CRI_05_AUTHORIZED`** epic slice; store IR **`PASS_WITH_LIMITATIONS`**; agile ≠ complete; tip honesty land NOT APPROVED |
| CVR-01 Phase 3 | **`PHASE_3_AUTHORIZED`** (lab/synthetic; store IR **`PASS`**; tip honesty land NOT APPROVED; CRI-00 EXTERNAL_HOLD retained) |
| Package version | `0.1.0` |
| Branch / HEAD at establishment | `main` / `a4b8e38` (ancestor; tip updates after this commit) |
| Honesty sync | `CRI-ROADMAP-HONESTY-SYNC` — tip narrative aligned to master + pack IRs; **NOT APPROVED** (SoD) |

**This status means the execution roadmap exists and is validated.** Per-track authorization and tip evidence still govern what is implemented, reviewed, or held. Broader surface, migration execution, and enterprise readiness remain separately gated.

Competing roadmaps (`docs/design/roadmap.md`, discovery/migration docs) are **not** replaced; this file remains the sole CRI execution authority.

---

## Checkbox and completion governance

| Mark | Meaning |
|---|---|
| `[x]` | Evidence-backed completion (implementation, test, and/or independent verdict as claimed) |
| `[ ]` | Incomplete, not started, blocked, or **unauthorized** |

Rules:

1. Every `[ ]` must name a **blocker or prerequisite**.
2. Every completed **engineering** item must cite implementation evidence, tests, and a commit where applicable.
3. Independent verification has its **own** evidence and verdict.
4. Production verification is **never** inferred from lab tests.
5. Documentation ≠ implementation ≠ independent assurance ≠ third-party certification.

Progress is tracked **separately** across: Architecture · Implementation · Automated tests · Adversarial tests · Independent verification · Production validation · Authorization/governance. **No single percentage** across these dimensions.

---

## 1. Executive summary and status dashboard

### What is true now

| Dimension | State |
|---|---|
| CVR-01 Phase 1 | Implemented + independently reviewed with limitations |
| CVR-01 Phase 2 TBEAR | Implemented (`6d236ce`) + independently verified with limitations (`ff9682c`, 43/43) |
| Residuals F-TB-IR-01…08 | Open for CRI-00 disposition; not silently accepted |
| CRI-00 | Tracking **`CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION`**; disposition **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`**; **`EXTERNAL_HOLD`** |
| RPQM-77 | `PACKAGE_AUTHORED` / `SUBMISSION_UNVERIFIED` |
| Decision owners | All **UNKNOWN** (`OWNER_UNKNOWN`); `ACCEPTED_RISK=0` |
| CRI-01 | Architecture proposal @ `a4b8e38`; **core implemented** through ENG-15 under `CRI-ENGINEERING-01` (`CRI_01_02_CAPABILITY_COHERENT_WITH_LIMITATIONS`) |
| CRI-02 | **Core implemented** through ENG-15 (multi-asset research-to-impact); broader surface still open |
| CRI-03 | Epic slice tipped; store IR **`PASS_WITH_LIMITATIONS`** (`docs/cri/cri-03/independent-review.md`); A1 **`ADVANCED_NOT_COMPLETE`** |
| CRI-04 | Epic slice tipped; store IR **`PASS_WITH_LIMITATIONS`**; hybrid ≠ complete |
| CRI-05 | Epic slice tipped; store IR **`PASS_WITH_LIMITATIONS`**; agile ≠ complete |
| Phase 3 | **`PHASE_3_AUTHORIZED`** (lab class; store IR **`PASS`**; CRI-00 EXTERNAL_HOLD retained) |
| Enterprise readiness | **Not claimed** |

### Dashboard (by track — not a rolled-up %)

| Track | Summary |
|---|---|
| Architecture / design | Shared parameter-aware research model + CRI-01/02 core design complete through ENG; CRI-03/04/05 packs present |
| Implementation (CRI) | CRI-01/02 core through ENG-15; CRI-03/04/05 epic slices tipped; broader surface / criticality / interop / migration-assurance still open |
| Automated testing (Phase 2 + CRI) | TBEAR probes + `npm run test:cri` / epic suites |
| Adversarial testing | Phase 2 IR probes 43/43; CRI ADV-SRM / epic unit suites; §17 enterprise adversarial gates still open |
| Independent verification | Phase 2 TBEAR @ `ff9682c`; ENG-05…17 lineage; CRI-03/04/05 store IR **`PASS_WITH_LIMITATIONS`**; tip honesty lands **NOT APPROVED** |
| Production validation | **Unavailable** for IR-INT and CRI |
| Authorization / governance | CRI-00 EXTERNAL_HOLD; further product needs **new** grants |

### Immediate state

**CRI-00 remains `EXTERNAL_HOLD` / awaiting external organizational decisions.** Authorized CRI-01…05 epic/core work is tipped with independent dispositions as cited above. **Migration execution, org-authoritative CONFIRMED alerts, hybrid/agility/A1 complete, and enterprise readiness remain unauthorized or incomplete.** Broader CRI surface needs further explicit grants — this file does not invent them.

### Next authorized action

**Organizational (immediate):** advance RPQM-77 to evidenced human ack → owner assignment → decisions (engineering cannot invent these).

**Engineering (authorized now):** maintain CRI-00 EXTERNAL_HOLD honesty; docs/governance sync; **no** self-upgrade of incomplete / EXTERNAL_HOLD claims; further product only under **new** explicit grants.

**Not next without new grant:** broader CRI-01/02 surface, CRI-03 criticality, CRI-04 interop/perf, CRI-05 migration-validation / continuous-reassess, migration execution, org-authoritative Phase 3 CONFIRMED.

---

## 2. Verified repository baseline

Verified on `main` for `CRI-EXECUTION-ROADMAP-02` (all listed commits are **ancestors** of HEAD `a4b8e38` unless noted after this commit lands):

| Milestone | Commit | Role |
|---|---|---|
| Phase 2 TBEAR implementation | `6d236ce` | Feature |
| Phase 2 docs tip pre-IR | `f1ce540` | Docs freeze tip |
| Independent Phase 2 review | `ff9682c` | Verdict event (**not** current HEAD) |
| CRI roadmap baseline clarify | `96394a4` | Docs |
| CRI-00 formal disposition | `68597c2` | Docs |
| Authority mapping | `a204ef5` / `7c6b589` | Docs |
| Decision execution | `52623ba` | Docs |
| Enforcement / escalation | `4be4893` | Docs |
| Org decision-readiness freeze | `d6a9e96` | Docs |
| External handoff / intake | `202c2e6` | Docs |
| Monitoring hold | `e37de8f` | Docs |
| CRI-01 architecture proposal | `a4b8e38` | Docs proposal |

| Item | Verified |
|---|---|
| Branch | `main` |
| Independent verdict | `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` |
| Probes | 43/43 — `scripts/cvr-phase2-tbear-independent-review-probes.ts` |
| Review pack | `docs/cvr-01/phase-2-trust-boundary-independent-review/` |
| Package | `0.1.0` |

**Discrepancy note:** User-reported milestones are historical. **Current HEAD moves** with docs commits; never treat `ff9682c` or `6d236ce` as HEAD after later tips. All listed milestones remain in ancestry (verified).

**COI:** `ff9682c` same-lineage review — not third-party certification.

---

## 3. Completed engineering foundation

### CVR-01 Phase 1

- [x] Durable entities and state machine — `cvr/` + `docs/cvr-01/domain-model.md`
- [x] Hash-chained decision history — CVR history entries
- [x] Filesystem persistence and recovery — `CvrCaseStore`
- [x] Independent verification with limitations — Phase 1 IR packs under `docs/cvr-01/phase-1-*`

### CVR-01 Phase 2 (TBEAR)

- [x] Evidence integrity / trust-boundary remediation — `6d236ce` + prior Phase 2 tracks
- [x] Privileged evidence-storage broker — `cvr/evidence-broker/`
- [x] OS identity and permission separation — Linux `cvr-evidence` / `cvr-worker`
- [x] Immutable evidence snapshots — broker store
- [x] OIDC integration — `cvr/identity/oidc.ts` (`jose`)
- [x] WebAuthn authentication — `cvr/identity/webauthn.ts`
- [x] Reviewer authorization — `cvr/identity/authorization.ts`
- [x] Ed25519 review attestations — `cvr/identity/attestation.ts`
- [x] Independent adversarial review — `ff9682c`, 43/43
- [x] Eight residual findings retained — F-TB-IR-01…08

Exact verdict (preserved):

```text
PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS
```

### Existing platform capabilities (reuse — verified present)

| Capability | Evidence |
|---|---|
| Research ingestion | `cvr/research/ingest.ts` |
| Source provenance | Disclosures + digests |
| Claim extract / normalize | `cvr/research/extract.ts`, `normalize.ts` |
| Technical scope assessment | `cvr/research/scope.ts`, `assess.ts` |
| Evidence integrity | integrity-gate + broker |
| Authenticated review | `cvr/identity/*` |
| Append-only decision history | CVR history |
| Cryptographic inventory | discovery / estate tooling |
| CycloneDX CBOM | `docs/cbom-interoperability.md` + related modules |
| Retraction / stale assessment | CVR disclosure correction fields |
| Passive telemetry | discovery passive-network docs/tests |
| Migration assurance | migration assurance docs/tests |

**Do not** build duplicate trust engines or competing evidence stores without a separate architecture decision.

---

## 4. Phase 2 independent review and limitations

| Field | Value |
|---|---|
| Verdict | **`PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS`** |
| Commit | **`ff9682c`** |
| Probes | **43/43** |
| Findings | F-TB-IR-01…08 — `docs/cvr-01/phase-2-trust-boundary-independent-review/findings-and-limitations.md` |

Do **not** represent as unrestricted PASS. Residuals are part of the verified-with-limitations result.

| ID | Sev | One-line (IR pack) |
|---|---|---|
| F-TB-IR-01 | Medium | REQUIRE alone ≠ broker gate; need SOCK∧REQUIRE |
| F-TB-IR-02 | Medium | No SO_PEERCRED; HMAC token IPC |
| F-TB-IR-03 | Medium | Broker UID/process is TCB |
| F-TB-IR-04 | Medium | Default sync ingest → app-mutable local artifacts |
| F-TB-IR-05 | Medium | WebAuthn test-mode injection path |
| F-TB-IR-06 | Low | Software Ed25519 keys; no HSM |
| F-TB-IR-07 | Low | Windows isolation unsupported |
| F-TB-IR-08 | Low | Partial X3/X8/X11/X12 coverage |

---

## 5. CRI-00 — Residual disposition and organizational decision gate

| Field | Value |
|---|---|
| Tracking | **`CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION`** |
| Disposition | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Engineering honesty | **`CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE`** (lab IR-INT-01…03 gates; not org complete) |
| Org disposition scaffolding | **`CRI_00_ORG_DISPOSITION_SCAFFOLDING_COMPLETE`** (verified handoff + org must-fill; not disposition complete) |
| RPQM-77 | `PACKAGE_AUTHORED` / `SUBMISSION_UNVERIFIED` |
| Owners | All **UNKNOWN** |
| IR-INT-01…03 | Partial **lab** technical enforcement (honesty remediations); production **unavailable** |

### Checklist

- [x] Eight residual findings assessed — dossiers @ `68597c2`+
- [x] Decision dossiers prepared
- [x] Authority mapping completed — `CRI_00_AUTHORITY_MAPPING_COMPLETE` (`a204ef5`)
- [x] Decision-execution preparation completed — `52623ba`
- [x] Interim restrictions assessed — `4be4893`
- [x] RPQM-77 escalation package authored
- [x] Organizational decision-readiness evidence frozen — `d6a9e96`
- [x] External handoff and intake prepared — `202c2e6`
- [x] Monitoring hold established — `e37de8f`
- [x] Org disposition scaffolding / verified handoff fields wired — [`org-disposition-scaffolding.md`](../cvr-01/cri-00/org-disposition-scaffolding.md)
- [ ] RPQM-77 submission verified — **blocker:** no durable human delivery receipt
- [ ] Human acknowledgment received — **blocker:** none recorded
- [ ] Authorized decision owners identified — **blocker:** all `OWNER_UNKNOWN`
- [ ] Required risk decisions received — **blocker:** intake empty
- [ ] Required remediation independently verified — **blocker:** no owner decisions / A4
- [ ] Eight findings formally dispositioned — **blocker:** disposition incomplete
- [ ] Integrity-trusted / org-authoritative CRI scope trust-dependency gate satisfied — **blocker:** CRI-00 EXTERNAL_HOLD + separate A5 for integrity-trusted readiness (`NOT_READY_FOR_PHASE3_AUTHORIZATION` for integrity-trusted class)

Authoritative pack: `docs/cvr-01/cri-00/` (dossiers, disposition, matrix, handoff, intake, scaffolding, monitoring).

**Capability-by-capability:** unresolved findings do not automatically block all research; evaluate trust dependencies per capability ([`docs/cri-01/trust-dependency-analysis.md`](../cri-01/trust-dependency-analysis.md)). **Lab/untrusted CRI-01/02 core was authorized under `CRI-ENGINEERING-01` and tipped through ENG-15.** Integrity-trusted and broader surface remain separately gated; this roadmap does not invent owners or `ACCEPTED_RISK`.

---

## 6. Product vision

### Existing migration lifecycle (preserve)

`Discover → Inventory → Classify → Assess → Plan → Migrate → Verify → Recover`

### Future intelligence lifecycle (target)

`Research Discovery → Source Provenance → Mathematical Foundation Analysis → Claim Assessment → Attack Complexity Assessment → Parameter-Specific Applicability → Cryptographic Diversity Analysis → Exposure Assessment → Response Planning → Hybrid/Replacement Evaluation → Migration Assurance → Independent Validation → Continuous Reassessment`

**Differentiator:** defensible research-to-organizational-decision lineage — what research shows, which assumptions, which parameter sets, what resources, whether it applies to the actual deployment — **without** confusing theoretical significance with immediate operational compromise.

---

## 7. CIRG lattice case study (30 Nov 2026)

Source: [CIRG Initial Assessment of Anthropic’s Findings on Lattice Cryptography](https://cirg.org/statements/1/).

| Distinction | Platform must represent |
|---|---|
| Asymptotic quantum improvement (structured module lattices) | Separate from concrete cost |
| Concrete resource estimates | Galactic vs practical |
| Parameter-specific applicability | ML-KEM / ML-DSA sets individually |
| Practical compromise of deployed crypto | **Not claimed** by CIRG summary; must not be auto-asserted |

Do **not** claim independent verification of unpublished underlying math without primary evidence. Design validation: [`docs/cri-01/`](../cri-01/).

---

## 8. Shared parameter-aware research model (CRI-01 ∥ CRI-02 design)

**Strategic rule:** CRI-01 (what problem/structure a construction relies on) and CRI-02 (what research changes about that problem) **must be designed together** against one shared parameter-aware research model — even if **implementation is staged**. Disconnected models create expensive integration and inconsistent scientific claims.

| Field | Value |
|---|---|
| Authorization to implement | **Scoped** via `CRI-ENGINEERING-01` (first vertical slice only) |
| Design status | **`CRI_RESEARCH_MODEL_DESIGN_COMPLETE`** |
| First executable slice | **`CRI_ENGINEERING_01_VERTICAL_SLICE_COMPLETE`** — [`docs/cri/engineering-01/`](../cri/engineering-01/), module [`cri/`](../../cri/) |
| Design pack | [`docs/cri/shared-research-model/`](../cri/shared-research-model/) |
| CRI-00 | Still `AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION` (unchanged by this slice) |
| Existing design seed | [`docs/cri-01/`](../cri-01/) @ `a4b8e38` + joint shared-model pack |

### Joint design / slice tasks

- [x] Shared parameter-aware research model spanning foundations **and** attack-complexity dimensions — *design complete*
- [x] Single ParameterSet / AlgebraicStructure / Evidence / Claim-dimension identity scheme — *design complete; first runtime ids in `cri/`*
- [x] Explicit mapping: foundation classification ↔ research-result applicability — *design + first applicability engine*
- [x] Adversarial consistency suite plan (ADV-SRM-*) — *design complete*
- [x] First runtime vertical slice (`CRI-ENGINEERING-01`) — *ingest → assess → apply → lifecycle + CLI + tests*
- [x] Automated ADV-SRM-style adversarial suite execution — *`npm run test:cri`*
- [x] Multi-asset research-to-impact + mutation invalidation through ENG-15 — *`CRI_01_02_CAPABILITY_COHERENT_WITH_LIMITATIONS`*
- [x] Independent review lineage for CRI-01/02 core — *ENG-05…13 / ENG-16 / ENG-17 store IRs (`VERIFIED_WITH_LIMITATIONS` / conditional accept); tip honesty lands NOT APPROVED*
- [ ] Broader CRI-01/02 product surface beyond ENG-15 core — *requires further A5 / explicit grant*

**Further CRI capability work still needs per-slice authorization.** CRI-00 residual disposition remains **`EXTERNAL_HOLD`**; Phase 3 lab-class product is separately authorized (`PHASE3-IMPL`; store IR **`PASS`**) with org-authoritative CONFIRMED still blocked.

---

## 9. CRI-01 — Mathematical Foundation Intelligence (`MATH-FOUNDATION-INTEL`)

| Field | Value |
|---|---|
| Authorization | **Granted** under `CRI-ENGINEERING-01` (core through ENG-15) |
| Architecture proposal | **`CRI_01_ARCHITECTURE_PROPOSAL_COMPLETE_PENDING_AUTHORIZATION`** @ `a4b8e38` (historical proposal token; impl later authorized) |
| Capability tip | **`CRI_01_02_CAPABILITY_COHERENT_WITH_LIMITATIONS`** (ENG-14) + ENG-15 ops reconcile |
| Pack | [`docs/cri-01/architecture-proposal.md`](../cri-01/architecture-proposal.md) · [`docs/cri/`](../cri/) ENG packs |
| Design coupling | **Joint with CRI-02** via shared parameter-aware research model (§8) |

### Engineering tasks (core delivered via ENG-02…15)

- [x] Mathematical foundation taxonomy **runtime** — *ENG-06/08; `cri/` SRM*
- [x] Algorithm-to-foundation relationships — *ENG-06+*
- [x] Mathematical problem / security-assumption entities — *ENG-06+*
- [x] Parameter-aware domain model **implementation** — *shared model + ENG vertical*
- [x] Parameter-set identity and versioning — *`ParameterSet` / tuple hash*
- [x] Structured vs unstructured lattice representation — *foundation taxonomy*
- [x] Ring-LWE / Module-LWE / LWE distinctions — *ENG foundation analysis*
- [x] Mathematical structure relationship graph — *`AlgebraicStructure` / foundation edges (core)*
- [x] Research provenance integration — *CRI ingest + CVR reuse*
- [x] Parameter-specific applicability engine — *ENG applicability + impact outcomes*
- [x] Contradictory claim / retraction handling — *lifecycle + ENG-12 mutation invalidation*
- [x] API and CLI integration — *`npm run test:cri` / `demo:cri*`*
- [x] Independent verification (core lineage) — *ENG-05…13 `VERIFIED_WITH_LIMITATIONS`*
- [ ] Broader CRI-01 surface beyond ENG-15 core — *prereq: further A5 / explicit grant*
- [ ] Adversarial parameter-substitution as §17 enterprise gate — *partial `test:cri` coverage ≠ closing §17*

Design proposal seed @ `a4b8e38` remains historical. **Core runtime is tipped;** broader surface and enterprise adversarial gates remain open.

**Acceptance (core):** Evaluator can identify mathematical assumptions underlying a portfolio and trace every classification to evidence under lab/analyst conditions.

**Trust:** Integrity-trusted scope blocked on F-TB-IR-04/01 until CRI-00; prod authn-review blocked on F-TB-IR-05. Broader / integrity-trusted expansion needs **separate A5**.

---

## 10. CRI-02 — Attack Complexity Assessment (`ATTACK-COMPLEXITY-ASSESSMENT`)

| Field | Value |
|---|---|
| Authorization | **Granted** under `CRI-ENGINEERING-01` (core through ENG-15) |
| Design coupling | **Joint with CRI-01** via shared parameter-aware research model (§8); staged impl delivered against that model |
| Capability tip | **`CRI_01_02_CAPABILITY_COHERENT_WITH_LIMITATIONS`** (ENG-14) + ENG-15 ops reconcile |

- [x] Mathematical result representation — *shared model + ENG*
- [x] Asymptotic complexity representation — *AttackAssessment dimensions*
- [x] Concrete resource estimation — *ENG-06/08 resource fields*
- [x] Classical vs quantum attack models — *ENG attack models*
- [x] Time / memory requirements — *ENG-08 L-CX1 remediation*
- [x] Quantum resource assumptions — *ENG resource assumptions*
- [x] Hardware / circuit assumptions — *ENG-08 first-class fields*
- [x] Parallelization assumptions — *ENG-08*
- [x] Parameter-specific impact — *ENG-10 multi-asset impact outcomes*
- [x] Experimental demonstration tracking — *evidence categories / experiment records*
- [x] Practical exploitability assessment — *gated; theory never auto-promotes to practical*
- [x] Independent verification (core lineage) — *ENG-05…13 `VERIFIED_WITH_LIMITATIONS`*
- [ ] Organizational applicability as CRI-02 alone — *prereq: Phase 3 / separate org-context auth*
- [ ] Cross-paper attack comparison — *prereq: further A5*
- [ ] Adversarial scientific-claim validation as §17 enterprise gate — *partial `test:cri` ≠ closing §17*
- [ ] Broader CRI-02 surface beyond ENG-15 core — *prereq: further A5 / explicit grant*

Evidence categories (not a severity ladder): `THEORETICAL` · `ASYMPTOTIC` · `CONCRETE_ESTIMATE` · `EXPERIMENTALLY_DEMONSTRATED` · `PRACTICALLY_EXPLOITABLE`.

**Acceptance (core):** Practical-impact conclusion traces to math result, exact parameter scope, resource assumptions, and evidence under lab/analyst conditions.

**Do not** build CRI-02 against a disconnected model from CRI-01. **Do not** invent broader-surface completion or org-applicability from the ENG-15 core tip.

---

## 11. CRI-03 — Cryptographic Diversity Intelligence (`CRYPTO-DIVERSITY-INTEL`)

| Authorization | **`CRI_03_AUTHORIZED`** (ENG-ORCH-01 grant `CRI-03`, 2026-12-02) |
| Implementation | Epic slice **implemented** (historical machine token `…READY_FOR_INDEPENDENT_VERIFICATION`) |
| Store IR | **`PASS_WITH_LIMITATIONS`** — tip [`docs/cri/cri-03/independent-review.md`](../cri/cri-03/independent-review.md); tip honesty land **NOT APPROVED** |
| Honesty | A1 custody **ADVANCED_NOT_COMPLETE**; CRI-00 **EXTERNAL_HOLD**; not self-approved |

- [x] Foundation concentration analysis — *epic slice under existing CRI SRM*
- [x] Algorithm / parameter-set dependency graph — *epic slice*
- [x] Shared-assumption detection — *epic slice*
- [x] Shared attack dependency analysis — *via shared assumption → attack model edges*
- [x] Standardization maturity representation — *catalog-identity heuristic*
- [x] Deployment footprint integration — *ACTIVE InventoryBinding footprint (not live CBOM collectors)*
- [ ] Criticality mapping — *prereq: separate org context auth*
- [x] Alternative-family assessment — *recommended foundation class presence/absence*
- [x] Diversity evidence and explanations — *epic slice*
- [x] Adversarial diversity validation — *unit suite*
- [x] Independent verification (epic slice) — *store IR **`PASS_WITH_LIMITATIONS`**; tip honesty land NOT APPROVED*

**Acceptance:** Meaningful concentration risk identified with evidence. Different algorithm names ≠ mathematical independence.

**Pack:** [`docs/cri/cri-03/`](../cri/cri-03/) · evidence [`docs/evidence/cri/cri-03-diversity.json`](../evidence/cri/cri-03-diversity.json)

---

## 12. CRI-04 — Hybrid Security Assurance (`HYBRID-ASSURANCE`)

| Authorization | **`CRI_04_AUTHORIZED`** (ENG-ORCH-01 grant `CRI-04`, 2026-12-02) |
| Implementation | Epic slice **implemented** (historical machine token `…READY_FOR_INDEPENDENT_VERIFICATION`) |
| Store IR | **`PASS_WITH_LIMITATIONS`** — tip [`docs/cri/cri-04/independent-review.md`](../cri/cri-04/independent-review.md); tip honesty land **NOT APPROVED** |
| Honesty | A1 custody **ADVANCED_NOT_COMPLETE**; CRI-00 **EXTERNAL_HOLD**; hybrid labeling **≠** hybrid assurance complete; not self-approved |

- [x] Hybrid construction inventory — *epic slice demo + caller constructions*
- [x] Component security assumptions — *role / foundation / quantum-vulnerable notes*
- [x] Mathematical diversity evaluation — *cross-foundation classical+PQ; CRI-03 independence preserved*
- [x] Combiner security properties — *structuring only (CONCAT / HKDF / …); not a proof*
- [x] Downgrade resistance — *structuring*
- [x] Authentication / binding analysis — *structuring*
- [x] Transcript / context binding — *structuring*
- [x] Failure behavior — *structuring*
- [x] Key lifecycle / rotation — *notes only*
- [x] Provider compatibility — *notes only; interop not proven*
- [ ] Independent implementation interoperability — *prereq: separate interop evidence*
- [ ] Performance / operational testing — *prereq: separate ops evidence*
- [x] Independent hybrid-security verification (epic slice) — *store IR **`PASS_WITH_LIMITATIONS`**; tip honesty land NOT APPROVED; ≠ hybrid assurance complete*

**Acceptance (epic slice):** Composition risk identified with evidence. **Hybrid labeling ≠ hybrid security assurance.** Assurance levels remain distinct: unit → protocol → provider interop → independent impl interop → production validation → third-party certification — this slice reaches **UNIT/PROTOCOL structuring only**.

Assurance levels (distinct): unit → protocol → provider interop → independent impl interop → production validation → third-party certification.

---

## 13. CRI-05 — Cryptographic Agility (`CRYPTO-AGILITY`)

| Authorization | **`CRI_05_AUTHORIZED`** (ENG-ORCH-01 grant `CRI-05`, 2026-12-02) |
| Implementation | Epic slice **implemented** (historical machine token `…READY_FOR_INDEPENDENT_VERIFICATION`) |
| Store IR | **`PASS_WITH_LIMITATIONS`** — tip [`docs/cri/cri-05/independent-review.md`](../cri/cri-05/independent-review.md); tip honesty land **NOT APPROVED** |
| Honesty | A1 custody **ADVANCED_NOT_COMPLETE**; CRI-00 **EXTERNAL_HOLD**; agile labeling **≠** cryptographic agility complete; CRI-03/04 honesty preserved; not self-approved |

- [x] Cryptographic dependency mapping — *epic slice demo + caller dependencies*
- [x] Algorithm / parameter usage mapping — *structuring*
- [x] Provider / platform compatibility — *structuring (neutral / coupled / hard-coded)*
- [x] Alternative discovery — *structuring; not auto-selection*
- [x] Mathematical diversity evaluation — *CRI-03 independence preserved among alternatives*
- [x] Hybrid options — *bridge notes only; CRI-04 hybrid ≠ assurance preserved*
- [x] Migration constraints — *structuring notes*
- [x] Performance / capacity analysis — *notes only; not load-test evidence*
- [x] Protocol compatibility — *negotiable / static / hard-wired friction*
- [x] Rollback / recovery — *structuring*
- [ ] Migration validation evidence — *prereq: separate migration assurance + IR*
- [ ] Continuous reassessment — *prereq: separate ops evidence*
- [x] Independent migration-assurance review (epic slice) — *store IR **`PASS_WITH_LIMITATIONS`**; tip honesty land NOT APPROVED; ≠ cryptographic agility complete / migration execution*

**Acceptance (epic slice):** Swap readiness and path friction identified with evidence. **Agile labeling ≠ cryptographic agility complete.** Do not auto-pick highest security level ignoring ops constraints. **Migration execution remains separately unauthorized.**

---

## 14. Dependency graph and sequencing

**Immediate hold:** CRI-00 **`EXTERNAL_HOLD`** (external org decisions). Appearing on this graph is **not** new authorization. Further broader-surface / complete claims need **new** grants.

**Delivered sequence (tip):** shared parameter-aware research model → staged CRI-01/02 core (ENG-02…15) → CRI-03/04/05 epic slices (store IR **`PASS_WITH_LIMITATIONS`** each).

CRI-01 tells what mathematical problem/structure a construction relies on; CRI-02 tells what research changes about that problem. They were **designed together**; core implementation staged against the shared model.

Arrows are **dependencies**, not new authorization.

```mermaid
flowchart TD
  P2I["Phase 2 TBEAR impl 6d236ce"]
  P2V["Independent IR ff9682c\nVERIFIED_WITH_LIMITATIONS"]
  C00["CRI-00 EXTERNAL_HOLD\nAWAITING_EXTERNAL_DECISION"]
  R77["RPQM-77\nPACKAGE_AUTHORED / SUBMISSION_UNVERIFIED"]
  A5["Further A5 / new-grant gate\nbroader surface"]
  C01P["CRI-01 architecture proposal seed\na4b8e38 docs"]
  SHARED["Shared parameter-aware research model\nCRI-01 ∥ CRI-02 DESIGN COMPLETE"]
  C01["CRI-01 MATH-FOUNDATION-INTEL\ncore via ENG-15"]
  C02["CRI-02 ATTACK-COMPLEXITY\ncore via ENG-15"]
  C03["CRI-03 CRYPTO-DIVERSITY\nCRI_03_AUTHORIZED\nPASS_WITH_LIMITATIONS"]
  C04["CRI-04 HYBRID-ASSURANCE\nCRI_04_AUTHORIZED\nPASS_WITH_LIMITATIONS\nhybrid ≠ complete"]
  C05["CRI-05 CRYPTO-AGILITY\nCRI_05_AUTHORIZED\nPASS_WITH_LIMITATIONS\nagile ≠ complete"]
  P3["CVR-01 Phase 3\nLAB AUTHORIZED + PASS\nCRI-00 HOLD"]
  REM["Remediation loop\nowner decisions / A4"]

  P2I --> P2V
  P2V --> C00
  C00 --> R77
  R77 -.->|human ack / owners / decisions| REM
  REM --> C00
  C00 --> A5
  C01P --> SHARED
  SHARED --> C01
  SHARED --> C02
  C01 --> C03
  C02 --> C03
  C03 --> C04
  C01 --> C04
  C04 --> C05
  C03 --> C05
  A5 -.->|broader surface| C01
  A5 -.->|broader surface| C02
  C00 -.->|exposure/org risk| P3
```

Legend: completed foundation → **immediate** CRI-00 EXTERNAL_HOLD → dashed human path; tipped shared model + staged core/epics; broader surface still gated by further A5.

---

## 15. Cross-cutting architecture and reuse

| Concern | Reuse |
|---|---|
| Cases / claims / assessments | `cvr/` |
| Research pipeline | `cvr/research/` |
| Evidence custody | `cvr/evidence-broker/` |
| Authn / authz / attest | `cvr/identity/` |
| Inventory / CBOM | existing discovery + CBOM docs |
| Migration assurance | existing assurance tests/docs |
| CRI foundation design | `docs/cri-01/` |

No parallel evidence store without separate architecture authorization.

---

## 16. Checkbox-driven implementation plan (meta)

### Now (governance + tipped authorized engineering)

- [x] Establish this execution roadmap
- [x] Freeze CRI-00 evidence + monitoring hold
- [x] Publish CRI-01 architecture proposal seed (later authorized under `CRI-ENGINEERING-01`)
- [ ] Obtain RPQM-77 human path outcomes — *external blocker; CRI-00 EXTERNAL_HOLD*

### Authorized / tipped (do not invent complete seals)

- [x] Shared parameter-aware research model design freeze (CRI-01 ∥ CRI-02) — *`CRI_RESEARCH_MODEL_DESIGN_COMPLETE`*
- [x] Staged CRI-01 and/or CRI-02 core against shared model — *through ENG-15; `CRI_01_02_CAPABILITY_COHERENT_WITH_LIMITATIONS`*
- [x] Authorized CRI-03 epic — *`CRI_03_AUTHORIZED`; store IR **`PASS_WITH_LIMITATIONS`**; tip honesty land NOT APPROVED*
- [x] Authorized CRI-04 epic — *`CRI_04_AUTHORIZED`; store IR **`PASS_WITH_LIMITATIONS`**; hybrid ≠ complete; tip honesty land NOT APPROVED*
- [x] Authorized CRI-05 epic — *`CRI_05_AUTHORIZED`; store IR **`PASS_WITH_LIMITATIONS`**; agile ≠ complete; tip honesty land NOT APPROVED*
- [x] Phase 3 — *`PHASE_3_AUTHORIZED` (lab class; store IR **`PASS`**; tip honesty land NOT APPROVED; CRI-00 EXTERNAL_HOLD)*
- [ ] Broader CRI-01/02 surface / CRI-03 criticality / CRI-04 interop·perf / CRI-05 mig-validation·continuous-reassess — *needs **new** grants*

Do **not** create implementation tickets for unauthorized work from this document alone.

---

## 17. Adversarial testing and independent verification gates

| Gate | Status |
|---|---|
| Phase 2 TBEAR adversarial suite | [x] 43/43 @ `ff9682c` |
| CRI IR-INT lab probes | [x] ARP-01…10 lab @ `4be4893` — **not** production |
| CRI scientific-claim suite | [ ] *prereq: enterprise-gate auth; partial `test:cri` ≠ closing this box* |
| Parameter-substitution adversarial | [ ] *prereq: enterprise-gate auth; partial coverage ≠ closing this box* |
| Attack-complexity validation | [ ] *prereq: enterprise-gate auth; ENG complexity ≠ closing this box* |
| Independent CRI verification (broader / enterprise) | [ ] *prereq: further IR auth beyond tipped epic/core dispositions* |
| Production validation | [ ] *prereq: prod access + auth* |

---

## 18. Enterprise release criteria

Track separately (all incomplete for CRI platform claim):

- [ ] Security architecture review — *prereq: authorized CRI scope*
- [ ] Threat model independent review — *prereq: authorized scope*
- [ ] Evidence integrity adversarial suite — *partial: Phase 2 only*
- [ ] Research provenance adversarial suite — *prereq: CRI impl*
- [ ] Scientific claim correctness suite — *prereq: CRI-01/02*
- [ ] Parameter-specific applicability suite — *prereq: CRI-01*
- [ ] Attack-complexity validation — *prereq: CRI-02*
- [ ] Performance and scale testing — *prereq: impl*
- [ ] Crash and recovery testing — *partial: CVR store; CRI TBD*
- [ ] Production deployment verification — *unavailable / unauthorized*
- [ ] Identity and authorization lifecycle validation — *Phase 2 lab; prod TBD*
- [ ] Key management and recovery validation — *F-TB-IR-06 residual*
- [ ] Reproducible build and release provenance — *existing provenance scripts; CRI TBD*
- [ ] Independent end-to-end verification — *prereq: full stack auth*
- [ ] Operational monitoring and auditability — *prereq: prod*
- [ ] Documented deployment boundaries and limitations — *partial: Phase 2 + CRI-00 docs*

**Enterprise readiness is not claimed.**

---

## 19. Risk and unresolved architecture register

| Item | Impact | Investigation | Expertise | Blocks impl? | Blocks assurance claims? |
|---|---|---|---|---|---|
| Broker TCB / compromise | Evidence trust collapse | Host hardening; optional future RoT | Sec arch | Scope-dependent | Yes if denying TCB |
| IdP compromise / availability | Authn failure / forgery risk | IdP controls; session design | IAM | Prod authn scope | Yes for prod authn claims |
| Reviewer authorization lifecycle | Unauthorized approvals | Role/case grant audits | IAM / product sec | Review features | Yes |
| Signing-key compromise / recovery | Forged attestations | HSM program; rotation | Crypto eng | HSM claims | Yes without visibility |
| Evidence retention / long-term verify | Stale verify failure | Retention policy; re-hash | Custody owner | Archive features | Yes if claiming durable verify |
| Math taxonomy complexity | Misclassification | Joint CRI-01/02 shared model + expert review | Cryptographer | CRI-01/02 quality | Yes if overconfident maps |
| Disconnected CRI-01/02 models | Inconsistent claims; costly integration | Shared parameter-aware research model first | Crypto arch | Yes if built separately | Yes |
| Classical/quantum resource normalization | False comparability | CRI-02 model | Crypto + HW | CRI-02 | Yes |
| Quantum hardware assumptions | Inflated/deflated risk | Explicit AttackModel fields | Quantum-aware crypto | CRI-02 | Yes |
| Correlated security assumptions | Hidden concentration | CRI-03 graphs | Crypto arch | CRI-03 | Yes |
| Hybrid combiner security | False hybrid safety | CRI-04 analysis | Protocol crypto | CRI-04 | Yes |
| Independent interop evidence | False compat claims | Multi-impl tests | Interop eng | CRI-04/05 | Yes |
| Experimental candidate maturity | Premature adoption | Maturity labels | Standards watch | Recommendations | Yes |
| Replacement compatibility | Failed migrations | CRI-05 + assurance | Migration eng | CRI-05 | Yes |
| Expert cryptographer review | Blind spots | Retain external review | Cryptographer | Claim strength | Yes for strong claims |
| CRI-00 owner vacuum | No disposition | RPQM-77 human path | Org governance | Integrity-trusted CRI | Yes for those claims |
| IR-INT prod unverified | Policy/lab only | Prod config audit | Ops + sec | Prod claims | Yes |

No fabricated resolutions.

---

## 20. Historical assurance preservation

Separate tracks — never merge into one PASS or retroactively upgrade:

| Track | Evidence |
|---|---|
| P0 / P0.1 | Historical packs under docs/internal as recorded |
| PASS-ADV-15 | Preserve |
| INV-CUST | Preserve |
| SEM | Preserve |
| E2E trust boundary | Preserve |
| CVR-01 Phase 1 | Phase 1 IR packs; impl remediation lineage |
| CVR-01 Phase 2 original review | `10017a9` pack @ prior tip |
| Phase 2 High remediation + review | `ea06838` / `8013b86` |
| Phase 2 Medium hardening + review | `6f10bcd` / `d1dd00b` → `PHASE_2_MEDIUM_HARDENING_VERIFIED_WITH_LIMITATIONS` |
| Phase 2 TBEAR implementation | `6d236ce` |
| Phase 2 TBEAR independent review | **`ff9682c` → `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS`** |

---

## 21. Explicit authorization boundaries

This roadmap **does not** grant new implementation authorization. Describing tipped capabilities **does not** upgrade incomplete / EXTERNAL_HOLD / ADVANCED_NOT_COMPLETE claims. **Immediate organizational state remains CRI-00 `EXTERNAL_HOLD`.**

Prohibited unless separately proposed, reviewed, and approved:

- Cryptographic-agility-complete / hybrid-assurance-complete / migration-execution claims (CRI-03/04/05 epic slices granted + store IR **`PASS_WITH_LIMITATIONS`**; agile/hybrid ≠ complete; tip honesty land NOT APPROVED; A1 **`ADVANCED_NOT_COMPLETE`**)  
- Org-authoritative CONFIRMED exposure alerts (blocked by CRI-00 EXTERNAL_HOLD)  
- Production integrations beyond lab/synthetic Phase 3 class  
- Automated cryptographic replacement  
- Migration execution  
- Trust-boundary changes outside separately authorized work  
- Certification claims without evidence  
- Creating implementation tickets for unauthorized work as a side effect  
- Inventing CRI-00 owners / `ACCEPTED_RISK`  
- Self-approving tip honesty lands (SoD)  


**Phase 3 product authorization:** explicit user grant `PHASE3-IMPL` → **`PHASE_3_AUTHORIZED`** under trust class `LAB_SYNTHETIC_EXPLICITLY_UNTRUSTED`. Org-authoritative CONFIRMED remains blocked while CRI-00 is `EXTERNAL_HOLD`. See `docs/cvr-01/phase-3/` and `cvr/phase-3-authorization.ts`.

Kickoff readiness gate pack (frozen historical): `docs/cvr-01/phase-3-kickoff/` — status `PHASE_3_KICKOFF_READINESS_COMPLETE`; kickoff digest `fb6148a25b…` not rewritten.

Residual disposition honesty (N-CRCR6-01…04): status `PHASE_3_RESIDUAL_DISPOSITION_HONESTY_COMPLETE` / `PHASE_3_KICKOFF_RESIDUALS_RETAINED` — soft IR notes retained; superseded for product auth by Phase 3 authorization record.

---

## 22. Decision log and source references

| Date (UTC) | Decision | Reference |
|---|---|---|
| 2026-12-02 | CRI execution roadmap honesty sync to tip (`CRI-ROADMAP-HONESTY-SYNC`); clear stale IR-pending / unauthorized CRI-01/02 narrative; retain EXTERNAL_HOLD / ADVANCED_NOT_COMPLETE / non-complete; tip honesty land **NOT APPROVED** | this file; master + `docs/cri/cri-0{3,4,5}/independent-review.md` |
| 2026-12-02 | Phase 3 product implementation authorized (`PHASE3-IMPL`; lab trust class; CRI-00 EXTERNAL_HOLD retained) | `docs/cvr-01/phase-3/`; `PHASE_3_AUTHORIZED` |
| 2026-12-02 | CRI-00 org disposition scaffolding (verified handoff + org must-fill; disposition still incomplete; no invented owners / ACCEPTED_RISK) | `docs/cvr-01/cri-00/org-disposition-scaffolding.md`; `CRI_00_ORG_DISPOSITION_SCAFFOLDING_COMPLETE` |
| 2026-12-02 | External-hold / FORBIDDEN honesty scaffolding (ranks 6–9, 11; holds unresolved; auto prod cert replace FORBIDDEN) | `docs/external-holds/`; `EXTERNAL_HOLD_HONESTY_SCAFFOLDING_COMPLETE` |
| 2026-12-02 | Phase 3 residual disposition honesty (N-CRCR6-01…04 retained; historical) | `docs/cvr-01/phase-3-kickoff/residual-disposition-honesty.md`; `PHASE_3_RESIDUAL_DISPOSITION_HONESTY_COMPLETE` |
| 2026-12-02 | Phase 3 kickoff / CRI-01 readiness gate established (historical) | `docs/cvr-01/phase-3-kickoff/`; `PHASE_3_KICKOFF_READINESS_COMPLETE` |
| 2026-12-01 | TBEAR feature | `6d236ce` |
| 2026-12-01 | TBEAR independent review | `ff9682c` |
| 2026-12-01 | CRI roadmap + CRI-00 gate introduced | `308c315` / `96394a4` |
| 2026-12-01 | CRI-00 disposition → monitoring hold | `68597c2` … `e37de8f` |
| 2026-12-01 | CRI-01 architecture proposal (pending auth) | `a4b8e38` |
| 2026-12-01 | Executable CRI engineering roadmap established | this commit; `CRI_EXECUTION_ROADMAP_ESTABLISHED` |
| 2026-12-01 | CRI-01 and CRI-02 to be **designed together** on a shared parameter-aware research model; impl may stage later; CRI-00 immediate hold unchanged | `3c385e1` roadmap |
| 2026-12-01 | Shared research model architecture + adversarial design review complete (pending authorization) | `docs/cri/shared-research-model/`; `CRI_RESEARCH_MODEL_DESIGN_COMPLETE_PENDING_AUTHORIZATION` |
| 2026-12-01 | First executable CRI research-intelligence vertical slice (`CRI-ENGINEERING-01`) | `cri/`; `docs/cri/engineering-01/`; `npm run test:cri` / `npm run demo:cri`; `CRI_ENGINEERING_01_VERTICAL_SLICE_COMPLETE` |
| 2026-12-01 | Shared research model vertical slice + CIRG fixture (`CRI-ENGINEERING-02`) | `cri/` schema 1.1.0; `docs/cri/engineering-02/`; `npm run demo:cri:cirg`; `CRI_SHARED_RESEARCH_MODEL_VERTICAL_SLICE_IMPLEMENTED_PENDING_REVIEW` |
| 2026-12-01 | Trust remediation (ENG-04) independently re-verified with limitations (ENG-05); High F-H1/F-H2 closed | `7fccae3`; store docs `cri-engineering-05/` |
| 2026-12-01 | Richer mathematical-foundation + attack-complexity analysis (`CRI-ENGINEERING-06`); CRI-00/Phase 3 untouched | `cri/` schema 1.2.0; `docs/cri/engineering-06/`; `npm run test:cri` / `demo:cri:cirg`; `CRI_FOUNDATION_AND_COMPLEXITY_ANALYSIS_IMPLEMENTED_PENDING_REVIEW` |
| 2026-12-01 | ENG-07 independent review of ENG-06: `VERIFIED_WITH_LIMITATIONS` (L-FA1, L-CX1 Medium) | store `docs/cri-engineering-07/` |
| 2026-12-01 | Remediate L-FA1/L-CX1 (`CRI-ENGINEERING-08`); pending independent review | `cri/` schema 1.3.0; `docs/cri/engineering-08/`; `CRI_FOUNDATION_COMPLEXITY_REMEDIATION_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW` |

### Primary sources

- `docs/cvr-01/phase-2-trust-boundary-elimination/`
- `docs/cvr-01/phase-2-trust-boundary-independent-review/`
- `docs/cvr-01/cri-00/`
- `docs/cri-01/`
- `scripts/cvr-phase2-tbear-independent-review-probes.ts`
- `scripts/cvr-cri-00-interim-restriction-probes.ts`
- https://cirg.org/statements/1/

---

## 23. Documentation validation checklist (`CRI-EXECUTION-ROADMAP-02`)

| Check | Result |
|---|---|
| Single authoritative roadmap path | Yes — this file |
| Milestone commits ancestral / present | Yes (verified) |
| Eight residuals referenced | Yes |
| CRI-00 EXTERNAL_HOLD preserved | Yes |
| Phase 2 verdict preserved exactly | Yes |
| Five workstreams present | Yes |
| Dependency graph distinguishes auth gates | Yes |
| Checkbox semantics defined | Yes |
| Tip narrative matches master + pack IRs (no stale IR-pending / unauthorized CRI-01/02 core) | Yes — `CRI-ROADMAP-HONESTY-SYNC` |
| EXTERNAL_HOLD / ADVANCED_NOT_COMPLETE / hybrid·agile ≠ complete retained | Yes |
| Phase 3 lab-class authorized; org-authoritative CONFIRMED blocked by CRI-00 | Yes |
| CRI-01 proposal seed ≠ broader-surface complete | Yes |
| Tip honesty land self-approved | **No** — NOT APPROVED (SoD) |
| No implementation code in this assignment | Required at commit |

---

## Definition of success

A principal engineer, cryptographer, security architect, and independent reviewer can use **this single file** to see what is built, what is verified, what is limited, what is next, what is blocked, what evidence closes a box, and what remains separately unauthorized — measuring **engineering outcomes**, not document accumulation.
