# Documentation index

PQC Migrate keeps a **small repo root** for conventions and normative SoTs. Narrative docs live in topic folders below.

**Approach:** evidence-driven, auditable, security-conscious discovery of quantum-vulnerable cryptography; parameter-aware research-to-impact analysis; controlled migration support. Documentation ≠ implementation ≠ independent assurance ≠ third-party certification. Lab and synthetic results are never production accuracy claims.

**Current baseline (CRI product tip for scientific/ops eval):** `d5a04f9` (PR #46 certificates vertical on transform tip) · schema `cri-srm-1.6.0` · ENG-16 `VERIFIED_WITH_LIMITATIONS` · ENG-17 `CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS`.  
**Operator / onboarding docs suite:** [`cri-docs-01/`](./cri-docs-01/) (CRI-DOCS-01; packaging not self-approved IR). Tip `npm test` probe: **1186** passed / **3** skipped.

---

## Current position

| Layer | Position |
|-------|----------|
| Discovery / inventory / intelligence foundation | Implemented; multiple assurance tracks closed with retained limitations |
| CVR-01 Phase 1–2 (TBEAR) | Independently verified with limitations |
| CRI-01 / CRI-02 through ENG-16 | Research-to-impact + operational reconciliation coherent; independently reviewed with limitations |
| ENG-17 controlled-pilot ops acceptance | **Conditional accept with limitations** — ownership/cadence locked; L-IR17-01…03 honesty complete / limitations retained; pack IR **`PASS_WITH_LIMITATIONS`** (tip disposition under `cri/engineering-17/independent-review.md`; tip honesty land NOT APPROVED) |
| OPS-HARDEN beyond cadence | **Implemented**; store IR **`PASS_WITH_LIMITATIONS`** (tip `cri/ops-hardening/independent-review.md`; tip honesty land NOT APPROVED) — cadence monitor + same-host process lock; not ingest daemon / not scale / not enterprise |
| CRI-00 | Awaiting **external organizational** decision — not an engineering self-approve; A1 advance store IR **`PASS_WITH_LIMITATIONS`** (still **ADVANCED_NOT_COMPLETE**); owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` |
| External holds (ranks 6–9, 11) | Honesty scaffolding **`EXTERNAL_HOLD_HONESTY_SCAFFOLDING_COMPLETE`** under [`external-holds/`](./external-holds/) — CRI-00 / BENCH-02 seal / A1 complete / hybrid·agility complete remain **`EXTERNAL_HOLD`**; auto prod cert replace **`FORBIDDEN`**; not self-approved; holds **not** resolved |
| Phase 3 · CRI-03/04/05 | Phase 3 lab product **`PHASE_3_AUTHORIZED`** (`PHASE3-IMPL`; store IR **`PASS`**) — CRI-00 **`EXTERNAL_HOLD`** retained (owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0`); CRI-03 **`CRI_03_AUTHORIZED`** (store IR **`PASS_WITH_LIMITATIONS`**); CRI-04 **`CRI_04_AUTHORIZED`** (store IR **`PASS_WITH_LIMITATIONS`**; hybrid ≠ complete; A1 **ADVANCED_NOT_COMPLETE**); CRI-05 **`CRI_05_AUTHORIZED`** (store IR **`PASS_WITH_LIMITATIONS`**; agile ≠ complete; A1 **ADVANCED_NOT_COMPLETE**); tip honesty lands NOT APPROVED |
| BENCH-02 scientific track | `BENCHMARK_REMEDIATION_REQUIRED` — holdout `NOT_SEALED`; remediation scaffolding under `bench-02-holdout-remediation/` (no fake humans; IR pending) |
| BENCH-03 / BENCH-04 | Request A **APPROVED** (`BENCH_03_AUTHORIZED`) under [`bench-03/`](./bench-03/) (store IR **`PASS_WITH_LIMITATIONS`**); Request B **APPROVED** (`BENCH_04_AUTHORIZED`) under [`bench-04/`](./bench-04/) (store IR **`PASS_WITH_LIMITATIONS`**); holdout still `NOT_SEALED`; tip honesty lands NOT APPROVED |
| Continuous ingest / scale validation | Gate resolution complete; Request A/B **APPROVED** under ENG-ORCH-01 — tracks `IMPLEMENTATION_AUTHORIZED`; store IR **`PASS`** (tip `ops-ingest/independent-review.md`); tip honesty land NOT APPROVED; **do not** emit `CONTINUOUS_INGESTION_READY` |
| Enterprise readiness | **Not claimed** |

**Next gated directions:** CRI-00 org owners / disposition · BENCH-02 holdout seal or written NON_HOLDOUT_QUALIFIED · A1/hybrid/agility **complete** only with real authority — **not** automatic feature expansion or unqualified enterprise claims. INV-CUST-IR tip honesty is **`PASS_WITH_LIMITATIONS`** (L-INV-CUST-IR retained). Grant-slice product IRs (PHASE3 / BENCH-03·04 / OPS-HARDEN / ingest·scale / CRI-03·04·05 / A1 advance) are mirrored on tip; tip honesty land **NOT APPROVED** (SoD). ENG-17 assessment-pack IR is **`PASS_WITH_LIMITATIONS`** (L-IR17 retained).

**App docs landing:** `npm run dev` → `/docs` (dashboard `/`).  
**Design partner:** [`pilot/design-partner-invite.md`](./pilot/design-partner-invite.md).

---

## Layout

| Folder / doc | Contents |
|--------------|----------|
| [`roadmap/`](./roadmap/) | **Authoritative roadmaps** (platform master + CRI execution) |
| [`cri/`](./cri/) | CRI engineering packs ENG-01…17 + shared research model |
| [`cri/cri-03/`](./cri/cri-03/) | CRI-03 Cryptographic Diversity Intelligence epic slice (store IR **PASS_WITH_LIMITATIONS**) |
| [`cri/cri-04/`](./cri/cri-04/) | CRI-04 Hybrid Security Assurance epic slice (store IR **PASS_WITH_LIMITATIONS**; hybrid ≠ complete) |
| [`cri/cri-05/`](./cri/cri-05/) | CRI-05 Cryptographic Agility epic slice (store IR **PASS_WITH_LIMITATIONS**; agile ≠ complete) |
| [`cri/ops-hardening/`](./cri/ops-hardening/) | OPS-HARDEN beyond ENG-17 cadence (monitor + process lock; store IR **PASS_WITH_LIMITATIONS**) |
| [`cri-01/`](./cri-01/) | CRI-01 architecture / taxonomy / semantics proposals |
| [`cvr-01/`](./cvr-01/) | CVR-01 phases, TBEAR, remediation, CRI-00 hold, Phase 3 lab product + historical kickoff/residual honesty gates |
| [`assurance/`](./assurance/) | E2E exposure-decision, INV-CUST, CVR exercise packs |
| [`benchmarks/`](./benchmarks/) | Competitive / capability benchmark reports (e.g. BENCH-01) |
| [`bench-02-evaluation/`](./bench-02-evaluation/) | Scientific corpus eval v1 (frozen artifacts + harness) |
| [`bench-02-review/`](./bench-02-review/) | BENCH-02-R1 validity / leakage / re-eval |
| [`bench-02-r2-evaluation/`](./bench-02-r2-evaluation/) | Primary-source remediation corpus (provisional labels) |
| [`bench-02-r3-evaluation/`](./bench-02-r3-evaluation/) | Holdout custody / independent-gold blocker record |
| [`bench-02-external-review/`](./bench-02-external-review/) | EXT-SCI-01 blinded engagement prep (unsent) |
| [`bench-02-holdout-remediation/`](./bench-02-holdout-remediation/) | BENCH-02-HOLDOUT scientific remediation scaffolding (still `NOT_SEALED`; IR pending) |
| [`ext-sci-02-review/`](./ext-sci-02-review/) | Reviewer identification strategy (0 contacts sent) |
| [`bench-auth/`](./bench-auth/) | BENCH-03/04 authorization proposals + gate resolution + Request A/B decision pack (Request A/B both APPROVED (`BENCH_03_AUTHORIZED` + `BENCH_04_AUTHORIZED`); holdout `NOT_SEALED`) |
| [`bench-04/`](./bench-04/) | BENCH-04 CBOM interoperability workloads (benchmark-only; ≠ ADV-008 schema CI; store IR **PASS_WITH_LIMITATIONS**) |
| [`ops-auth/`](./ops-auth/) | Continuous ingest / scale validation auth gate (`IMPLEMENTATION_AUTHORIZED`) |
| [`ops-ingest/`](./ops-ingest/) | CONTINUOUS-INGEST product pack (store IR **PASS**; not `CONTINUOUS_INGESTION_READY`) |
| [`ops-scale/`](./ops-scale/) | SCALE-VALIDATION product pack (store IR **PASS**; ≠ BENCH-03; production scale not established) |
| [`intelligence/`](./intelligence/) | Vulnerability intelligence (research → exposure → recommend) |
| [`discovery/`](./discovery/) | Cryptographic discovery engine |
| [`discovery-operator-sot-01/`](./discovery-operator-sot-01/) | Operator SoT alignment (VG-DISC-01/02/03) — matrix / K8s capability / CBOM confidence contracts |
| [`cri-discovery-apache-tls-01/`](./cri-discovery-apache-tls-01/) | Apache/`httpd` TLS config collector (`apache-tls`, K3-04) — IR pending |
| [`cri-discovery-coverage-01/`](./cri-discovery-coverage-01/) | Discovery coverage assessment — sustained K3-04 as next ENG (IR VERIFIED) |
| [`cri-discovery-dependencies-honesty-01/`](./cri-discovery-dependencies-honesty-01/) | R6 dependencies collector manifest≠runtime honesty |
| [`cri-discovery-source-code-honesty-01/`](./cri-discovery-source-code-honesty-01/) | R6 source-code collector static≠runtime honesty |
| [`cri-discovery-passive-network-honesty-01/`](./cri-discovery-passive-network-honesty-01/) | R6 passive-network telemetry≠live/runtime honesty |
| [`cri-tls-declared-honesty-01/`](./cri-tls-declared-honesty-01/) | R6 TLS declared-config honesty (`tls-config` / `apache-tls` / `kubernetes-tls`) |
| [`cri-discovery-reassess-01/`](./cri-discovery-reassess-01/) | R7 local Discovery reassessment — CLI + honesty HTTP/dashboard (no CONTINUOUS_INGESTION_READY) |
| [`cri-softhsm-honesty-01/`](./cri-softhsm-honesty-01/) | R10 SoftHSM ≠ hardware honesty locks |
| [`cri-cloud-kms-honesty-01/`](./cri-cloud-kms-honesty-01/) | R10 cloud-kms mock≠live / LocalStack≠prod honesty locks |
| [`cri-sealed-custody-honesty-01/`](./cri-sealed-custody-honesty-01/) | R10 sealed hsm/kms honesty + custody HTTP/dashboard |
| [`cri-openssl-honesty-01/`](./cri-openssl-honesty-01/) | R10 OpenSSL classical≠PQ / detect≠execute honesty |
| [`cri-discovery-plan-golden-path-01/`](./cri-discovery-plan-golden-path-01/) | R1 Discovery→CBOM→Assess→Plan golden path (local) |
| [`cri-discovery-ri-binding-01/`](./cri-discovery-ri-binding-01/) | R2 Discovery inventory→RI applicability→optional Risk feed (local) |
| [`cri-discovery-honesty-api-01/`](./cri-discovery-honesty-api-01/) | R9/R7 HTTP honesty surfaces for discovery plan / RI / reassess |
| [`cri-discovery-honesty-dashboard-01/`](./cri-discovery-honesty-dashboard-01/) | R9/R7 Control Center honesty UX over plan / RI / reassess APIs |
| [`design/`](./design/) | Architecture, threat model, product map, vision |
| [`getting-started/`](./getting-started/) | Install + verify matrix, API reference |
| [`security/`](./security/) | Certification honesty, scanning, standards, compliance |
| [`pilot/`](./pilot/) | Pilot phase, acceptance, custody, design-partner invite |
| [`migration/`](./migration/) | Migration guides, compatibility, interop, performance |
| [`milestones/`](./milestones/) | Version milestone checklists |
| [`limitations-depth/`](./limitations-depth/) | LIMITATIONS depth scope — `L-DEPTH-01…03` live KMS / CAVP / org soak (**NOT_MEASURED** / **EXTERNAL**; no fabricated evidence) |
| [`evidence/`](./evidence/) | Machine evidence JSON + external review (**CI-stable paths**) |
| [`media/`](./media/) | Workflow diagrams, social preview, demo capture notes |
| [`adr/`](./adr/) | Architecture decision records |
| [`compliance/`](./compliance/) | Control-mapping templates |
| [`providers/`](./providers/) | OQS capability boundary / future CryptoProvider requirements |
| [`competitive-landscape.md`](./competitive-landscape.md) | External PQC tooling landscape (evidence-graded) |
| [`competitive-capability-matrix.md`](./competitive-capability-matrix.md) | Capability matrix vs peers |
| [`competitive-executive-summary.md`](./competitive-executive-summary.md) | Executive competitive summary |
| [`competitive-benchmark-v3-summary.md`](./competitive-benchmark-v3-summary.md) | Benchmark v3 summary |
| [`product-differentiation.md`](./product-differentiation.md) | Differentiation + opportunities |
| [`cbom-interoperability.md`](./cbom-interoperability.md) | CycloneDX 1.6 CBOM export/import |
| [`cbom-interoperability-roadmap.md`](./cbom-interoperability-roadmap.md) | CBOM phased roadmap |
| [`adapter-architecture.md`](./adapter-architecture.md) | Optional pqcscan / OQS adapters |
| [`provider-compatibility.md`](./provider-compatibility.md) | Interop lens (SoT remains [`migration/provider-compatibility.md`](./migration/provider-compatibility.md)) |
| [`production-orchestration-gap-analysis.md`](./production-orchestration-gap-analysis.md) | Orchestration gaps |
| [`evidence-package-specification.md`](./evidence-package-specification.md) | Design-partner evidence package |
| [`interoperability-validation.md`](./interoperability-validation.md) | Interop validation matrix |

---

## Roadmaps (start here for direction)

| Doc | Role |
|-----|------|
| [`roadmap/pqc-migration-platform-master-roadmap.md`](./roadmap/pqc-migration-platform-master-roadmap.md) | **Platform master roadmap** — status, completed milestones, pending gates, authorization register |
| [`roadmap/cryptographic-resilience-intelligence-roadmap.md`](./roadmap/cryptographic-resilience-intelligence-roadmap.md) | **CRI execution roadmap** — checkbox governance; does not by itself authorize implementation |
| [`design/roadmap.md`](./design/roadmap.md) | Historical / product milestone roadmap (not CRI execution SoT) |
| [`discovery/implementation-roadmap.md`](./discovery/implementation-roadmap.md) · [`discovery/discovery-accuracy-roadmap.md`](./discovery/discovery-accuracy-roadmap.md) | Discovery tracks |
| [`intelligence/implementation-roadmap.md`](./intelligence/implementation-roadmap.md) | Intelligence track |
| [`migration/assurance-remediation-roadmap.md`](./migration/assurance-remediation-roadmap.md) | Assurance remediation |
| [`cbom-interoperability-roadmap.md`](./cbom-interoperability-roadmap.md) | CBOM phases |

---

## CRI — Cryptographic Resilience Intelligence

Shared parameter-aware research model → foundations → complexity → multi-asset impact → operational reconciliation.

| Pack | Role |
|------|------|
| [`cri-01/`](./cri-01/) | Architecture proposal, foundation taxonomy, claim semantics, trust dependencies |
| [`cri/shared-research-model/`](./cri/shared-research-model/) | Entity model, ERD, states, provenance |
| [`cri/engineering-01/`](./cri/engineering-01/) … [`engineering-17/`](./cri/engineering-17/) | Authorized ENG slices (implementation, reviews, ENG-17 pilot acceptance) |
| [`cri/engineering-17/`](./cri/engineering-17/) | Controlled-pilot / ops acceptance assessment (conditional) |
| [`cri/engineering-15/`](./cri/engineering-15/) | Operational reconciliation MVP (`cri-srm-1.6.0`) |
| [`cri/engineering-16/independent-review.md`](./cri/engineering-16/independent-review.md) | ENG-16 verdict `VERIFIED_WITH_LIMITATIONS` |
| [`cvr-01/cri-00/`](./cvr-01/cri-00/) | CRI-00 external decision hold, escalation, monitoring |
| [`external-holds/`](./external-holds/) | Residual ranks 6–9, 11 honesty lock — **`EXTERNAL_HOLD`** / **`FORBIDDEN`** (scaffolding ≠ holds resolved) |

**Authorized now (CRI-01/02 lineage + Phase 3 lab):** maintain and operate the reviewed tip; docs/governance; Phase 3 lab/synthetic product under `PHASE_3_AUTHORIZED` (`docs/cvr-01/phase-3/`; CRI-00 EXTERNAL_HOLD retained).  
**Not authorized:** org-authoritative CONFIRMED alerts while CRI-00 incomplete, automatic production cert/key replace (**FORBIDDEN**), enterprise-ready claims, cryptographic-agility-complete / migration-execution claims. CRI-03/04/05 are **`CRI_03_AUTHORIZED` / `CRI_04_AUTHORIZED` / `CRI_05_AUTHORIZED`** epic slices (store IRs **PASS_WITH_LIMITATIONS**; A1 ADVANCED_NOT_COMPLETE; hybrid ≠ complete; agile ≠ complete; tip honesty lands NOT APPROVED). See [`external-holds/`](./external-holds/) for the tip lock. Kickoff readiness `PHASE_3_KICKOFF_READINESS_COMPLETE` remains a frozen historical SoT (≠ current product auth).

---

## CVR-01 — Cryptographic Validation and Review

| Entry | Role |
|-------|------|
| [`cvr-01/README.md`](./cvr-01/README.md) | Phase status + non-negotiable boundaries |
| [`cvr-01/phase-3/`](./cvr-01/phase-3/) | Phase 3 lab product SoT — **`PHASE_3_AUTHORIZED`** (`PHASE3-IMPL`; CRI-00 EXTERNAL_HOLD; not self-approved) |
| [`cvr-01/phase-3-kickoff/`](./cvr-01/phase-3-kickoff/) | Frozen historical kickoff / residual honesty gate (digest `fb6148a25b…`; do not rewrite as current product state) |
| [`cvr-01/phase-2/`](./cvr-01/phase-2/) | Phase 2 proposal / scope / implementation reports |
| [`cvr-01/phase-2-trust-boundary-elimination/`](./cvr-01/phase-2-trust-boundary-elimination/) | TBEAR architecture (broker, OIDC, WebAuthn, attestations) |
| [`cvr-01/phase-2-trust-boundary-independent-review/`](./cvr-01/phase-2-trust-boundary-independent-review/) | Independent TBEAR verdict pack |
| [`cvr-01/phase-2-remediation/`](./cvr-01/phase-2-remediation/) · [`phase-2-remediation-independent-review/`](./cvr-01/phase-2-remediation-independent-review/) | High-finding remediation + IR |
| [`cvr-01/phase-2-medium-residual-hardening/`](./cvr-01/phase-2-medium-residual-hardening/) · [`phase-2-medium-hardening-independent-review/`](./cvr-01/phase-2-medium-hardening-independent-review/) | Medium residual hardening + IR |
| [`assurance/cryptographic-vulnerability-response/`](./assurance/cryptographic-vulnerability-response/) | Emergency CVR exercise / acceptance |

---

## Scientific benchmarks & external review

Honesty rules for this track: **no fabricated reviewers**, provisional labels ≠ independent gold, holdout is **`NOT_SEALED`** until real custody, BENCH-03/04 stay gated.

| Pack | Role |
|------|------|
| [`benchmarks/cri-bench-01/`](./benchmarks/cri-bench-01/) | BENCH-01 competitive / capability positioning |
| [`bench-02-evaluation/`](./bench-02-evaluation/) | Initial ≥200-case corpus + harness against pinned tip |
| [`bench-02-review/`](./bench-02-review/) | R1 validity review → remediation required |
| [`bench-02-r2-evaluation/`](./bench-02-r2-evaluation/) | Primary-source corpus + provisional protocol labels |
| [`bench-02-r3-evaluation/`](./bench-02-r3-evaluation/) | Independent-gold / holdout custody blocker record |
| [`bench-02-external-review/`](./bench-02-external-review/) | EXT-SCI-01 blinded packet (preparation only) |
| [`bench-02-holdout-remediation/`](./bench-02-holdout-remediation/) | Holdout remediation scaffolding — still `NOT_SEALED`; no fake humans |
| [`ext-sci-02-review/`](./ext-sci-02-review/) | Candidate ID + unsent outreach drafts |
| [`bench-auth/`](./bench-auth/) | BENCH-03/04 proposals; gate resolution + Request A/B decision-pack honesty; Request A/B both APPROVED (`BENCH_03_AUTHORIZED` + `BENCH_04_AUTHORIZED`); holdout `NOT_SEALED` |
| [`bench-auth/decision-pack/`](./bench-auth/decision-pack/) | Request A/B decision dossiers + readiness (`REQUEST_A_AND_B_APPROVED`) |
| [`bench-04/`](./bench-04/) | BENCH-04 CBOM interop workloads + metrics (not self-approved) |

---

## Assurance tracks (discovery / exposure / custody)

| Pack | Role |
|------|------|
| [`assurance/end-to-end-exposure-decision/`](./assurance/end-to-end-exposure-decision/) | E2E exposure-decision independent review + remediations |
| [`assurance/inventory-custody/`](./assurance/inventory-custody/) | INV-CUST remediation + IR tip disposition **`PASS_WITH_LIMITATIONS`** (L-INV-CUST-IR retained; tip honesty NOT APPROVED) |
| [`discovery/`](./discovery/) | Discovery architecture, passive network, SEM, accuracy — hardening IR **`PASS_WITH_LIMITATIONS`** ([`discovery/accuracy-hardening-independent-review-disposition.md`](./discovery/accuracy-hardening-independent-review-disposition.md); not production accuracy; tip honesty land NOT APPROVED) |
| [`intelligence/`](./intelligence/) | Knowledge model, exposure assessment, recommendations |

---

## Root (do not relocate casually)

| File | Why it stays at repo root |
|------|---------------------------|
| [`README.md`](../README.md) | Project entry |
| [`AGENTS.md`](../AGENTS.md) | Cursor / Next agent rules (tooling may regenerate) |
| [`CONTRIBUTING.md`](../CONTRIBUTING.md) | Contributor convention |
| [`SECURITY.md`](../SECURITY.md) | Security-policy convention |
| [`SKILL.md`](../SKILL.md) | Agent / contributor development instructions |
| [`CONTRACTS.md`](../CONTRACTS.md) | Normative v0.1.0 IDL — locked by tests |
| [`LIMITATIONS.md`](../LIMITATIONS.md) | Progressive limitations — locked by gates / claim verifier |

---

## Design & planning

| Doc | Role |
|-----|------|
| [architecture.md](./design/architecture.md) | Technical blueprint |
| [threat-model.md](./design/threat-model.md) | Adversaries, boundaries, mitigations |
| [roadmap.md](./design/roadmap.md) | Product milestones (see also [`roadmap/`](./roadmap/)) |
| [DEVELOPMENT.md](./design/DEVELOPMENT.md) | Local development notes |
| [PRODUCTS.md](./design/PRODUCTS.md) | Product surface map |
| [VISION-CHECKLIST.md](./design/VISION-CHECKLIST.md) | Vision checklist |

---

## Getting started & ops

| Doc | Role |
|-----|------|
| [install.md](./getting-started/install.md) | Clean-machine install + verify matrix |
| [api-reference.md](./getting-started/api-reference.md) | HTTP / API surface |
| [pilot-readiness.md](./pilot/pilot-readiness.md) | Pilot pack |
| [production-custody.md](./pilot/production-custody.md) | AWS KMS / production go-no-go |
| [enterprise-deployment.md](./pilot/enterprise-deployment.md) | Deploy patterns |

---

## Security & assurance (product)

| Doc | Role |
|-----|------|
| [certification-readiness.md](./security/certification-readiness.md) | What is / is not claimed |
| [security-assessment.md](./security/security-assessment.md) | Assessment scorecard |
| [security-evidence.md](./security/security-evidence.md) | Evidence pack map |
| [security-scanning.md](./security/security-scanning.md) | Scanner matrix |
| [cryptographic-standards.md](./security/cryptographic-standards.md) | FIPS 203/204/205 usage |
| [compliance.md](./security/compliance.md) | Compliance pointers |
| [oqs-capability-boundary.md](./providers/oqs-capability-boundary.md) | OQS detection ≠ execution |
| [future-cryptoprovider-bundle.md](./providers/future-cryptoprovider-bundle.md) | Requirements before OQS may execute |

---

## Pilot & enterprise phase

| Doc | Role |
|-----|------|
| [PHASE-ENTERPRISE-PILOT-READINESS.md](./pilot/PHASE-ENTERPRISE-PILOT-READINESS.md) | Active phase |
| [progress-enterprise-readiness.md](./pilot/progress-enterprise-readiness.md) | Qualitative readiness ladder |
| [enterprise-pilot-acceptance.md](./pilot/enterprise-pilot-acceptance.md) | Acceptance artifact |
| [reference-estate-demo.md](./pilot/reference-estate-demo.md) | Reproducible enterprise-estate procedure |
| [design-partner-invite.md](./pilot/design-partner-invite.md) | Invite pack |
| [design-partner-evaluation-checklist.md](./pilot/design-partner-evaluation-checklist.md) | Partner evaluation checklist |
| [dependabot-review-2026-11-30.md](./pilot/dependabot-review-2026-11-30.md) | Dependabot decisions |
| [github-presentation-checklist.md](./pilot/github-presentation-checklist.md) | GitHub metadata owner checklist |
| [evidence-integrity-verification.md](./pilot/evidence-integrity-verification.md) | Evidence integrity verification |
| [rsa-historical-playbook.md](./pilot/rsa-historical-playbook.md) | Break-glass historical playbook |
| [REGISTER.md](./evidence/REGISTER.md) | Authoritative evidence register |
| [provider-compatibility.md](./migration/provider-compatibility.md) | Authoritative provider capability matrix |

---

## Milestones

| Doc | Role |
|-----|------|
| [MILESTONE-0.1.0.md](./milestones/MILESTONE-0.1.0.md) | 0.1.0 criteria |
| [MILESTONE-0.1.0-PILOT-READINESS.md](./milestones/MILESTONE-0.1.0-PILOT-READINESS.md) | Pilot readiness milestone |
| [MILESTONE-0.1.0-VALIDATION-GAP.md](./milestones/MILESTONE-0.1.0-VALIDATION-GAP.md) | Validation gaps |

---

## Compatibility & migration

| Doc | Role |
|-----|------|
| [compatibility.md](./migration/compatibility.md) | Classical ↔ PQC coexistence |
| [provider-compatibility.md](./migration/provider-compatibility.md) | Provider matrix |
| [interoperability.md](./migration/interoperability.md) | Interop notes |
| [certificate-interop.md](./migration/certificate-interop.md) | Cert paths |
| [migration-guide.md](./migration/migration-guide.md) | Migration guide |
| [data-migration.md](./migration/data-migration.md) | Data/blob paths |
| [performance.md](./migration/performance.md) | Perf notes |

---

## Evidence

Keep writing evidence under [`evidence/`](./evidence/) — CI, soak scripts, and custody status resolve those paths. ADRs under [`adr/`](./adr/).

**Honesty invariants:** SoftHSM ≠ physical HSM · mock cloud KMS ≠ live cloud · KATs ≠ FIPS validation · digest match ≠ source authenticity · provisional bench labels ≠ independent scientific gold · `NOT_SEALED` holdout ≠ sealed custody.
