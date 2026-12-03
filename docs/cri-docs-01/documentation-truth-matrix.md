---
cursor:
  subagentId: "bc-cadae812-19fd-58b1-91da-6e3bfb263157"
---

# CRI-DOCS-01 Phase 0 — Documentation truth matrix

| Field | Value |
|---|---|
| Task | **CRCR-58** / `CRI-DOCS-01` |
| Phase | **0** — repository & documentation takeover (no README rewrite; no demo recording) |
| Product name (platform) | **CRI — Cryptographic Resilience Intelligence** |
| Package / repo name | `pqc-migrate` `0.1.0` (private; source install) |
| Baseline tip | `origin/main` @ **`d5a04f9927f7f9f3e4714d83587144ebfe23d206`** |
| Tip subject | `CRI-COLLECT-01 Phase 3: certificates filesystem provenance vertical (#46)` |
| Recorded | 2026-12-03T06:32Z (UTC) |
| Worker | IW `bc-cadae812-19fd-58b1-91da-6e3bfb263157` |
| IR (reuse) | `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` — **await coordinator dispatch** |
| Phase 0 IR | **VERIFIED_WITH_LIMITATIONS** (store `docs/cri-docs-01/phase-0-independent-review.md`) |
| Phases 1–7 | Authorized under IR caveats — this repo copy supports the docs PR |
| Phase 8 | **Not self-approved** — awaits Independent Review exercises A–G |

## Verdict (Phase 0 only)

**Phase 0 IR: VERIFIED_WITH_LIMITATIONS** — tip confirmed at PR #46 merge SHA; façades / CLI SoT / collectors / shared domain / holds inspected from **source + executed probes** (not folder names alone); feature-truth matrix below is evidence-backed; hard-false locks still evaluate `false`; no feature invention; no CRI-00 / Phase 3 / BENCH / prod-migrate / rename / hold changes.

**IR caveats binding on Phases 1+:** `cbom validate --file` (not estate `--path`); do not oversell UI/passive; refresh stale suite **856→1186** and docs tip pin **944612e→d5a04f9**; certificates provenance ≠ certification / ≠ INV-CUST; preserve holds/locks/rename deferral.

---

## 0. Baseline confirmation

| Check | Result |
|---|---|
| `git fetch origin main` | tip advanced `d5cd12f` → **`d5a04f9`** |
| Local `HEAD` after fast-forward | **`d5a04f9927f7f9f3e4714d83587144ebfe23d206`** |
| Equals PR #46 merge tip | **Yes** |
| Working tree after probe cleanup | **Clean** (restored `docs/evidence/**` test side-effects) |
| `package.json` name / version | `pqc-migrate` / `0.1.0` |
| Product rename | **Not done** (package + CLI still `pqc-migrate`; CRI is platform identity in README/docs) |
| `apps/api` / `apps/web` | **Absent** (only `apps/cli` thin entry) |

### Method

1. Tree + README + `docs/README.md` + transform/collect packs.  
2. Capability façade `index.ts` / `boundary.ts` + hard-false helpers (runtime eval).  
3. CLI SoT `cli/pqc-migrate.ts` + `apps/cli` satellite catalog.  
4. Collectors under `discovery/collectors/` + CRI-COLLECT-01 certificates provenance vertical.  
5. Shared domain under `shared/domain/**`.  
6. Executed probes on this host (commands + counts below).  
7. Media / product-demo inventory (files present; not re-recorded).

**Rule:** claims in later phases must cite this matrix or a re-run — no invented features.

---

## 1. Architecture takeover (what exists vs what it does)

### 1.1 Capability façades (executable IDs)

| Capability ID | Package | Role (from source) | Hard-false / honesty |
|---|---|---|---|
| `CRI-RI` | `capabilities/ri` | Curated re-exports from `cri/` + extracted leaves; research/auth/hold scaffolding | Does **not** reopen CRI-00; ingest gate forbids `CONTINUOUS_INGESTION_READY` |
| `CRI-Discovery` | `capabilities/discovery` | Model B discovery leaves + certificates provenance bridge; **not** Model A/B merge (ADR 0002) | `provenanceImpliesCertification` → **false** |
| `CRI-PQM` | `capabilities/pqc_migration` | Planning / assessment / estate / bind-assurance façade — **execution/cutover off surface** | `planningImpliesExecution` / `executionImpliesCutover` / `pqmFacadeAuthorizesProductionMigration` → **false** |
| `CRI-Assurance` | `capabilities/assurance` | CVR/assurance leaves (broker, identity, exposure, research, phase-3 lab) | `assuranceFacadeWeakensEvidenceIsolation` / `…IdentityAuth` / `assuranceFacadeRewritesVerdicts` → **false** |
| `resilience_posture` | `capabilities/resilience_posture` | Maturity + risk-engine façade over assess/posture | `…ImpliesCertification` / `…ProductionCutover` / `…HoldReopen` → **false** |

Runtime eval (tip `d5a04f9`): all listed hard-false helpers returned **`false`**; `legacyCliRemainsSoT()` → **`true`**; `appsCliRewritesWorkingCli()` → **`false`**.

### 1.2 CLI SoT

| Surface | Path | Behavior |
|---|---|---|
| **Working operator CLI SoT** | `cli/pqc-migrate.ts` (`npm run pqc`) | Full command surface; mutating paths need `--authorize YES` |
| Thin apps entry | `apps/cli/index.ts` | Capability route table only — **does not rewrite** working CLI |
| Satellite catalog (B79) | `apps/cli/operator-cli-routes.ts` | Discovers `cli/pqc-migrate.ts`, `cli/cri-research.ts`, `cli/cvr-research.ts`, `cli/cvr-phase3.ts` |
| Version probe | `npm run pqc -- --version` | `pqc-migrate 0.1.0` |

Authz probe: `migration execute --message hi` → **`Refusing execute without --authorize YES`**.  
Dry-run: `migration simulate` → `dryRun:true`, phase `hybrid-dual`.

### 1.3 Shared domain / platform

| Area | Path | Notes |
|---|---|---|
| Shared domain | `shared/domain/{evidence,cryptography,assets,standards,policy}` | Labels + contracts; dual inventory **labeled not merged** |
| Blueprint | `docs/design/architecture.md` (+ root `CONTRACTS.md`, `SKILL.md`, `LIMITATIONS.md`) | Normative engineering contract |
| Transform ledger | `docs/cri-transformation/` | Boundaries / dependency map / Phase-0 baseline / TRANSFORM_LEDGER |
| Platform core | `core/` | Crypto, providers, policy, reporting, evidence, RBAC, … |
| Engines | `engines/` | Seven-engine façades |
| Legacy trees (compat) | `cri/`, `cvr/`, `discovery/`, `migration/`, `intelligence/` | Still live SoT behind capability stranglers |
| Config example | `examples/config/risk-weights.json` | Assess weights fixture |
| UI | `src/` Next app (`npm run dev` port **3457**) | Optional Control Center / `/docs`; no private keys |

### 1.4 Collectors (Model B) + CRI-COLLECT-01

| Collector | Path | Status on tip |
|---|---|---|
| `certificates` | `discovery/collectors/certificates.ts` | **Usable** — FS X.509; provenance overlay (CRI-COLLECT-01) |
| Provenance bridge | `capabilities/discovery/certificates-provenance.ts` (+ compat `discovery/certificates-provenance.ts`) | Emits `collectionSourceKind: filesystem_x509` + optional `sharedProvenance` (`sourceKind: automated_harness`, `trustClass: locally_reproducible`) |
| `source-code` | `discovery/collectors/source-code.ts` | Usable in `demo:discovery` |
| `dependencies` | `discovery/collectors/dependencies.ts` | Usable in lab |
| `ssh` | `discovery/collectors/ssh.ts` | Usable FS fingerprint path |
| `tls-endpoint` | `discovery/collectors/tls-endpoint.ts` | **Authz-gated** (`--authorize-tls YES`) |
| `passive-network` | `discovery/collectors/passive-network/` | Synthetic offline correlation |
| Cloud / infra collectors | — | **Not implemented** (standing limitations banner) |

Certificates probe (`discovery run --path ./examples/discovery-lab/certs --collectors certificates`):

| Field | Observed |
|---|---|
| `executionState` | `COMPLETED` |
| Assets | **2** certificates |
| Evidence | `DIRECTLY_OBSERVED` / `x509-parse` / `collectionSourceKind=filesystem_x509` |
| `sharedProvenance.sourceKind` | `automated_harness` (≠ `filesystem_x509`) |
| Custody | INV-CUST receipts minted (path + sha256 + mac) |
| Operator doc | `docs/discovery/certificates-collect-01-operator.md` |
| Unit tests | `certificates-collect-01.test.ts` → **9/9** |

### 1.5 Module boundaries (tip)

| Metric | Value |
|---|---:|
| `crossPackageEdgeCount` | **580** |
| `phase0CrossPackageEdgeCount` | **352** (frozen baseline metric — do not confuse with tip) |
| `unexpectedViolations` | **0** |
| `unexpectedCycles` | **0** |
| `missingSot` | **0** |
| TX-DEP-006 `cvr→migration` | **0** (CLOSED) |
| `ownershipCount` | **17** |
| `sharedDomainSotCount` | **83** |
| cri-transform unit | **78** files · **321** passed |

Note: post-COLLECT tip edges (**580**) are above B81/COLLECT Phase-0 merge figure (**573**) — expected additive collect edges; allowlists still clean.

---

## 2. Feature-truth matrix (executable)

**Availability legend**

| Value | Meaning |
|-------|---------|
| **Usable** | Runs on tip with synthetic/local fixtures; safe for public product narrative |
| **Usable-lab** | Runs; research/lab trust class — appendix / labeled only |
| **Partial** | Real path; incomplete vs vision or env-dependent |
| **Authz-gated** | Needs `--authorize YES` / `--authorize-tls YES` |
| **Not demoable** | Gap, FORBIDDEN, EXTERNAL_HOLD complete-claim, or honesty-blocked |
| **Forbidden claim** | Must never appear as available product capability |

| Feature | Availability | Entry point | Prerequisites | Expected output | Evidence (this probe) | Limitations / honesty | Demo suitability |
|---------|--------------|-------------|---------------|-----------------|------------------------|----------------------|------------------|
| Install / version | **Usable** | `npm ci`; `npm run pqc -- --version` | Node `^20.19 \|\| ^22.13 \|\| >=24` | `pqc-migrate 0.1.0` | Confirmed | `"private": true` — source install | Primary |
| CLI discover (Model A estate) | **Usable** | `pqc discover --path ./examples/sample-estate` | Synthetic estate | Inventory + summary | **19** assets · **16** RSA | Synthetic ≠ production; inference confidence | Primary |
| CLI assess + posture | **Usable** | `pqc assess --path … [--posture …]` | Same | Scores, sequencing, first-72h actions | Exited 0; posture honesty in actions | Scores ≠ security guarantees; not RSA-broken claim | Primary |
| CLI plan | **Usable** | `pqc plan --path …` | Same | Hybrid→PQ plan + custody block | SoftHSM `available:false`, `hardwareBacked:false`; `autoReplaceProductionCerts:false` | SoftHSM ≠ HSM; mock ≠ live cloud; not fleet mutator | Primary |
| CLI report | **Usable** | `pqc report … --format html --out …` | Same | HTML/JSON/YAML/CSV | Wrote `/tmp/pqc-report.html` (~27 KB) | Local-only unless operator copies | Primary |
| CLI maturity | **Usable** | `pqc maturity --path …` | Same | Level + disclaimer | Label **Prepared**; NIST-cert disclaimer present | Maturity ≠ certified quantum security | Supporting |
| Discovery engine demo | **Usable** | `npm run demo:discovery` | `examples/discovery-lab` | Inventory + CBOM under `docs/evidence/discovery/` | Exited 0; limitations array | No cloud collectors; no private keys | Primary |
| Certificates FS vertical | **Usable** | `pqc discovery run --collectors certificates …` | Cert roots | Model B inventory + provenance + custody | 2 certs; `COMPLETED`; provenance overlay | Provenance ≠ certification; ≠ CONFIRMED | Primary (discovery honesty) |
| Passive network demo | **Usable** | `npm run demo:passive-network` | Synthetic telemetry | Offline correlation | Script present (prior DOC-PROD) | Passive ≠ complete inventory | Supporting |
| TLS endpoint probe | **Authz-gated / Partial** | `pqc tls endpoint … --authorize YES` | Egress + budgets | Cipher/protocol matrix | Gate exists; not live-probed here | Can disrupt targets | Avoid in public video |
| Runtime `--runtime --pid` | **Authz-gated / Partial** | `discover … --runtime --pid N --authorize YES` | Linux `/proc` | Maps-only findings | Documented | Maps ≠ tracer | Avoid |
| CBOM export / validate | **Usable** | `pqc cbom export/validate` | Estate path | CycloneDX 1.6 | Export **24** components; validate `ok:true` issues `[]` | Unmapped counts expected | Primary |
| Intelligence demo (CRI-RI lab) | **Usable** | `npm run demo:intelligence` | `examples/intelligence-lab` | Synthetic disclosure→exposure | Wave summaries; expertReview counts | Remote NIST/CISA/NVD disabled; synthetic | Supporting (label synthetic) |
| Migration readiness | **Usable** | `npm run demo:migration-readiness` | None beyond deps | **26/26** + assurance bind | `passed:26` `failed:0`; `verification_true` | Local single-op ≠ fleet; P0.1 PASS_WITH_LIMITATIONS | Primary |
| Migration assurance | **Usable** | `npm run demo:migration-assurance` | None | **5/5** steps | All PASS (incl. crash rollback exit 77) | Process-crash ≠ power-loss; HMAC ≠ 3P attestation | Primary |
| Assurance P0.1 | **Usable** | `npm run test:assurance:p0-1` | None | **19/19** | Green | IR PASS_WITH_LIMITATIONS only | Supporting |
| Full test suite | **Usable** | `npm test` | None | Vitest | **196** files · **1186** passed · **3** skipped | Re-run before citing; README refreshed in CRI-DOCS-01 | Supporting (trust) |
| Progressive gates | **Usable** | `npm run test:gates` | SoftHSM optional locally | Per-track | pqc/runtime/hsm/security green (this host) | SoftHSM ≠ hardware; KATs ≠ FIPS | Supporting |
| Providers / selftest | **Usable** | `pqc providers` / `selftest` | None | Provider list; provenance | `fips1403ModuleValidated:false`; noble active | FIPS 203/204 families ≠ FIPS 140-3 module | Honesty |
| Migration simulate | **Usable** | `pqc migration simulate` | None | Dry-run hybrid | `dryRun:true` | Non-destructive default | Supporting |
| Migration execute / rollback | **Authz-gated** | `… --authorize YES` | Explicit authz | Local demo crypto | Refuse without YES | Synthetic only; never prod without org auth | Lab only if shown |
| Orchestrate | **Partial / Authz-gated** | `pqc orchestrate` | Authz for non-dry | Local stage machine | CLI present | **Not** production orchestration | Do not frame as fleet |
| HSM / SoftHSM | **Partial** | `hsm probe\|provision` | SoftHSM2 optional | Fixture classical RSA | Plan custody: SoftHSM unavailable here | Never claim physical HSM | Honesty only |
| Cloud KMS mock | **Partial** | `cloud-kms:mock-evidence` | Env for live | Mock `live:false` unless soak | Scripts present | Mock ≠ live | Honesty only |
| OpenSSL OQS PQ execute | **Not demoable** as default | `adapter oqs probe` | OQS module | Detection vs exec | Detection soft-path | Detection ≠ verified PQ default | Exclude as differentiator |
| Dashboard UI | **Usable** | `npm run dev -- --port 3457` | Node | Control Center + `/docs` | Routes exist | Optional; not required for CLI story | Optional B-roll |
| Narrated product demo (existing) | **Usable** (asset) | `videos/product-demo/pqc-migrate-product-demo.mp4` | — | ~18:59 / ~21 MB | `PRODUCT-DEMO-DURATION.txt`; pack under `docs/product-demo/` | `self_approved=false`; tip suite counts may drift | Reuse / refresh after docs |
| Assurance / design-partner videos | **Usable** (assets) | `docs/media/*-demo.{mp4,gif}` | — | Playback | Present | Estate walkthrough ≠ full assurance | Reuse with labels |
| CVR Phase 2/3 demos | **Usable-lab** | `demo:cvr:phase2` / `phase3` | Local store | Lab/synthetic | Scripts wired | CRI-00 EXTERNAL_HOLD; org CONFIRMED blocked | Appendix / exclude main |
| CRI CIRG / diversity / hybrid / agility | **Usable-lab** | `demo:cri*` | `.cri-store` | Research model demos | Scripts wired | Epic slices ≠ complete; tip honesty NOT APPROVED | Appendix only |
| Continuous ingest “ready” | **Not demoable** as ready | OPS packs | — | — | Docs forbid `CONTINUOUS_INGESTION_READY` | Gate ≠ ready token | Exclude |
| Auto production cert/key replace | **Forbidden claim** | — | — | — | Hold register rank 11 **FORBIDDEN** | Operator-authorized only | Forbidden |
| Enterprise readiness / certification | **Forbidden claim** | — | — | — | `docs/README.md`: **Not claimed** | No FIPS/CC/3P cert | Forbidden |
| CRI-00 org disposition complete | **Forbidden claim** | — | — | — | `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` | EXTERNAL_HOLD | Forbidden |
| BENCH-02 holdout sealed | **Not demoable** | — | — | — | `NOT_SEALED` | No fake seal | Exclude |
| Org-authoritative CONFIRMED | **Not demoable** | — | — | — | Blocked by CRI-00 | Lab exposure ≠ org alert | Exclude |
| Product rename / Phase 3 grant expand / BENCH / prod migrate | **Out of scope** | — | — | — | Mission lock | Do not open in CRI-DOCS-01 | N/A |

---

## 3. Hard-false / hold locks (must preserve)

| Lock | Observed tip state |
|---|---|
| CRI-00 | **`EXTERNAL_HOLD`** · owners `OWNER_UNKNOWN` · `ACCEPTED_RISK=0` |
| Auto prod cert/key replace | **`FORBIDDEN`** · plan `autoReplaceProductionCerts:false` |
| Hybrid / agility **complete** | **EXTERNAL_HOLD** (epic slices ≠ complete) |
| A1 custody **complete** | **ADVANCED_NOT_COMPLETE** |
| BENCH-02 holdout | **`NOT_SEALED`** |
| `CONTINUOUS_INGESTION_READY` | Forbidden emission |
| PQM planning→execution→cutover | hard-false helpers **false** |
| Assurance weaken / verdict rewrite | hard-false helpers **false** |
| Resilience implies certification/cutover/hold reopen | **false** |
| Apps CLI rewrites working CLI | **false**; legacy CLI remains SoT **true** |
| `provenanceImpliesCertification` | **false** |
| Enterprise readiness | **Not claimed** |
| RSA classical break today | **Not claimed** |

Register SoT: `docs/external-holds/external-hold-register.md` · machine lock under `capabilities/ri/external-hold-scaffolding.ts` (compat `cri/`).

---

## 4. Documentation honesty deltas

| Claim surface | Tip reality | Disposition (Phases 1–7 docs PR) |
|---|---|---|
| README Testing: **856** passed | Fresh `npm test` → **1186** passed / **3** skipped / **196** files | **Fixed** in root README Testing section |
| `docs/README.md` baseline tip `944612e` | Actual tip **`d5a04f9`** | **Fixed** tip pin + cri-docs-01 link |
| Architecture README blurb | Post-transform façades | **Fixed** — README Architecture points at façades + `docs/cri-docs-01/architecture.md` |
| Certificates vertical | Shipped on tip (#46) | **Fixed** — Quick start + walkthrough + diagrams call out provenance honesty |
| Product demo duration ~18:58 | Asset present | **NOT RECORDED** new cut; package under `docs/cri-docs-01/demo/` + prior MP4 linked |
| Lifecycle matrix (README) | Aligned with probes | Retained; certificates called out under discovery row |

---

## 5. CI / verification inventory

| Surface | Path / command | Tip probe |
|---|---|---|
| CI workflow | `.github/workflows/ci.yml` | test+coverage, lint, build, cbom-schema, gates (pqc/runtime/hsm-kms/security), specialized tracks |
| Security workflow | `.github/workflows/security.yml` | Present |
| Secrets scan | `.gitleaks.toml` | Present |
| Boundaries | `npm run boundaries` | OK · edges **580** / Phase-0 **352** |
| Full suite | `npm test` | **1186** / 3 skipped |
| cri-transform | `vitest tests/unit/cri-transform/` | **321** |
| Certificates collect | `certificates-collect-01.test.ts` | **9** |
| Gates | `npm run test:gates` | Green on this host |
| P0.1 | `test:assurance:p0-1` | **19/19** |

---

## 6. Demo / media inventory (existing — not re-recorded)

| Artifact | Path | Notes |
|---|---|---|
| Narrated product MP4 | `videos/product-demo/pqc-migrate-product-demo.mp4` | ~1139 s · ~21 MiB · `self_approved=false` |
| SRT / thumbnail / meta | sibling files under `videos/product-demo/` | Present |
| Demo pack docs | `docs/product-demo/` | chapters, narration, reproduction |
| Preview GIF | `docs/media/product-demo-preview.gif` | Present |
| Assurance demo | `docs/media/assurance-demo.{mp4,gif}` | Terminal capture |
| Design-partner estate | `docs/media/design-partner-demo.{mp4,gif}` | Discover→plan only |
| Short workflow | `docs/media/demo-workflow.{mp4,gif}` | Older short |
| Social preview | `docs/media/social-preview.jpg` | README hero |
| README diagrams | `assets/readme/*.svg` | Hierarchy / workflow / honesty / architecture |

Recorder: `bash scripts/record-product-demo.sh` (regenerate later only after IR allows demo phase).

---

## 7. CRI resilience lifecycle — tip mapping (honesty)

Aligned with README matrix; verified against probes:

| # | Domain | Status class | Tip mapping |
|---|---|---|---|
| 1 | Discovery / inventory | **implemented** (local) | `discover`, `demo:discovery`, certificates vertical, CBOM |
| 2 | Research intelligence (CRI-RI) | **partial** (lab) | `demo:intelligence`; CRI demos lab |
| 3 | Parameter-aware applicability | **partial** | CRI ENG / CIRG lab |
| 4 | Asset exposure | **partial** | Intelligence states; org CONFIRMED **blocked** |
| 5 | Resilience posture | **partial** | `assess` / `maturity` / posture dial |
| 6 | Migration readiness | **implemented** (synthetic) | readiness **26/26** |
| 7 | Agility / lifecycle | **experimental** | CRI-05 slice ≠ complete |
| 8 | Migration planning / validation | **implemented** (planning); execution **unauthorized** as fleet mutator | `plan` / `report` / simulate |
| 9 | Evidence / assurance | **implemented** (local; limitations travel) | assurance **5/5**; P0.1 PASS_WITH_LIMITATIONS |
| 10 | Continuous reassessment | **proposed** / not ready | Do not emit ready token |

---

## 8. Explicit non-goals for CRI-DOCS-01 (mission locks)

- No inventing features not evidenced above.  
- No CRI-00 disposition / owner invention / `ACCEPTED_RISK`.  
- No Phase 3 / BENCH / prod-migrate / rename / hold reopen.  
- No claiming enterprise certification, FIPS 140-3 whole-product, or RSA classical break.  
- Prefer **one docs PR** after IR gates; land under repo `docs/cri-docs-01/` when coding.  
- Video: record if tooling allows in later phase; else **NOT RECORDED** + full package.

---

## 9. Phase 0 STOP — Independent Review request

**Deliverable for IR:** this file  
`/cursor/stores/bc-bd076739-f4ef-4374-9b14-c29d9ade6a85/docs/cri-docs-01/documentation-truth-matrix.md`

**Ask:** Independent Reviewer `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` (coordinator-dispatched) to verify:

1. Tip identity `d5a04f9` and probe honesty.  
2. No invented features / no scope bleed into holds.  
3. Hard-false locks preserved.  
4. Stale-claim list is accurate enough to gate Phases 1+.  
5. Matrix suitable as SoT for README transform + onboarding + e2e demo package.

**IW will not proceed to README rewrite / architecture docs / onboarding / demo recording until Phase 0 IR PASS is relayed by the coordinator.**
