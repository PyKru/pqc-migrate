---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-ENGINEERING-01 Phase 0 — Repository inventory

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` |
| Phase | **0** — repository inventory + feature truth + architecture map + auth discrepancy (no Phase 1+) |
| Product name (platform) | **CRI — Cryptographic Resilience Intelligence** |
| Package / repo name | `pqc-migrate` `0.1.0` (`private: true`) |
| Baseline tip | `origin/main` @ **`d8fc6fc6d8d1c44ce8bc5ce01eb268a510294b38`** |
| Tip subject | `fix: Next.js 16.4.6 production TypeScript failures (#48)` |
| Branch (ready, no Phase-0 code land yet) | `engineering/cri-integrated-platform-evolution` (tracks tip; clean) |
| Recorded | 2026-12-03T07:11Z (UTC) |
| Worker (IW) | `bc-98aa43b8-b633-5919-a16c-8e35d6cae162` |
| IR agent (await coordinator dispatch) | `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` |
| Phase 0 IR | **VERIFIED_WITH_LIMITATIONS** — see `phase-0-independent-review.md`; Phase 1 AUTHORIZED under IR §7 |
| Later PR land | Store doc lands in the single engineering PR after IR PASS (not self-landed this phase) |

## Verdict (Phase 0 only)

**Phase 0 accepted (IR VERIFIED_WITH_LIMITATIONS)** — tip confirmed **after** PR **#48** merge (`d8fc6fc`); feature-truth matrix + architecture map built from **source + executed probes**; hard-false locks still evaluate `false` (`legacyCliRemainsSoT` → `true`); authorization discrepancy **YES** for Phase 3 / BENCH-03 / BENCH-04 (mission vs tip tokens) — **most restrictive wins** → bind **`NOT_AUTHORIZED`** for CRI-ENGINEERING-01 expansion; CRI-00 / auto-replace / rename / prod-migrate / continuous-ingest readiness aligned. **No Phase 1+ work started. No repo commits.**

---

## 0. Baseline confirmation

| Check | Result |
|---|---|
| `git fetch origin main` | tip advanced local stale `d5a04f9` → **`d8fc6fc`** |
| Equals PR **#48** merge tip | **Yes** (`fix: Next.js 16.4.6 production TypeScript failures`) |
| Prior assumed tip `cfda308` | **Superseded** — #48 already on `main` (`cfda308` → `cc2ac06` → `d8fc6fc`) |
| Working tree | **Clean** on `engineering/cri-integrated-platform-evolution` |
| `package.json` name / version / private | `pqc-migrate` / `0.1.0` / `true` |
| `engines.node` | `^20.19.0 \|\| ^22.13.0 \|\| >=24` |
| Product rename | **Not done** (package + CLI still `pqc-migrate`) |
| `apps/api` / `apps/web` | **Absent** (only `apps/cli`) |

### Method

1. Tree + capability façade `index.ts` / `boundary.ts` + shared-domain hard-false helpers (runtime eval).  
2. CLI SoT `cli/pqc-migrate.ts` + `apps/cli` thin entry / satellite catalog.  
3. Collectors under `discovery/collectors/` + certificates provenance bridge.  
4. External-hold register + machine locks (`capabilities/ri/*`, `bench/*`, Phase-3 auth).  
5. Module boundaries (`npm run boundaries`).  
6. Executed operator probes on this host (below).  
7. Auth discrepancy: mission holds **A** vs tip docs **B** vs code tokens **C** — most restrictive wins.

**Rule:** later phases must cite this inventory or a re-run — no invented features. **#48 TS fixes are already on tip** — Phase 1 (CRI-HEALTH-01) must **not** duplicate them; rebase/continue from `d8fc6fc`.

### Supporting internal notes (IW scratch; not Phase-0 SoT)

- `/cursor/stores/bc-bd076739-f4ef-4374-9b14-c29d9ade6a85/internal/architecture-inventory-d8fc6fc.md`  
- `/cursor/stores/bc-bd076739-f4ef-4374-9b14-c29d9ade6a85/internal/cri-engineering-01-auth-discrepancy-table.md`  

---

## 1. Architecture map (from code)

### 1.1 Capability façades

| Capability ID | Package | Role (from source) | Hard-false / honesty |
|---|---|---|---|
| `CRI-RI` | `capabilities/ri` | Curated re-exports from `cri/` + extracted leaves; research/auth/hold scaffolding | Does **not** reopen CRI-00; ingest gate forbids `CONTINUOUS_INGESTION_READY` |
| `CRI-Discovery` | `capabilities/discovery` | Model B discovery leaves + certificates provenance bridge; **not** Model A/B merge (ADR 0002) | `provenanceImpliesCertification` → **false** (`shared/domain/evidence/provenance.ts`) |
| `CRI-PQM` | `capabilities/pqc_migration` | Planning / assessment / estate / bind-assurance façade — execution/cutover off surface | `planningImpliesExecution` / `executionImpliesCutover` / `pqmFacadeAuthorizesProductionMigration` → **false** |
| `CRI-Assurance` | `capabilities/assurance` | CVR/assurance leaves (broker, identity, exposure, research, phase-3 lab) | `assuranceFacadeWeakensEvidenceIsolation` / `…IdentityAuth` / `assuranceFacadeRewritesVerdicts` → **false** |
| `resilience_posture` | `capabilities/resilience_posture` | Maturity + risk-engine façade | `…ImpliesCertification` / `…ProductionCutover` / `…HoldReopen` → **false** |

Runtime eval (tip `d8fc6fc`): all listed hard-false helpers → **`false`**; `legacyCliRemainsSoT()` → **`true`**; `appsCliRewritesWorkingCli()` / `appsCliOperatorRoutesRewriteWorkingCli()` → **`false`**.

### 1.2 CLI SoT

| Surface | Path | Behavior |
|---|---|---|
| **Working operator CLI SoT** | `cli/pqc-migrate.ts` (`npm run pqc`) | Full command surface; mutating paths need `--authorize YES` |
| Thin apps entry | `apps/cli/index.ts` | Capability route table only — **does not rewrite** working CLI |
| Satellite catalog (B79) | `apps/cli/operator-cli-routes.ts` | `cli/pqc-migrate.ts`, `cli/cri-research.ts`, `cli/cvr-research.ts`, `cli/cvr-phase3.ts` |
| Version probe | `npm run pqc -- --version` | `pqc-migrate 0.1.0` |

Authz probe: `migration execute --message hi` → **`Refusing execute without --authorize YES`**.  
Dry-run: `migration simulate` → `dryRun:true`, phase `hybrid-dual`, `ok:true`.

Top-level CLI commands (dispatch): `version`, `help`, `openssl`, `cbom`, `adapter`, `evidence`, `pilot`, `selftest`, `kats`, `validate`, `policy`, `audit`, `estate`, `ssh`, `algorithms`, `providers`, `compatibility`, `phase3`, `certificates`, `tls`, `orchestrate`, `security`, `bench`, `enterprise`, `hsm`, `kms`, `data`, `maturity`, `discovery`, `discover`, `inventory`, `assess`, `report`, `plan`, `cvr`, `cri`, `migration`.

### 1.3 Shared domain / engines / core / legacy trees

| Area | Path | Notes |
|---|---|---|
| Shared domain | `shared/domain/{evidence,cryptography,assets,standards,policy}` | Labels + contracts; dual inventory **labeled not merged** |
| Engines | `engines/{discovery,risk,pqc,compatibility,migration,validation,policy}` | Seven-engine façades |
| Platform core | `core/{crypto,providers,policy-engine,reporting,evidence,rbac,…}` | Crypto/providers/interop SoT |
| Legacy / strangler SoT | `cri/`, `cvr/`, `discovery/`, `migration/`, `intelligence/` | Still live behind capability façades |
| Transform ledger | `docs/cri-transformation/` | Boundaries / dependency map / TRANSFORM_LEDGER |
| Blueprint | root `CONTRACTS.md`, `SKILL.md`, `LIMITATIONS.md` + `docs/design/` | Normative engineering contract |
| UI | `src/` Next App Router | `/`, `/docs`, `/api/{decrypt,discover,encrypt,enterprise,keys,maturity,migrate,report,sign,status,verify}` — optional Control Center; no private keys |
| Config / labs | `examples/` | sample-estate, discovery-lab, intelligence-lab, … |

### 1.4 Collectors (Model B) + CRI-COLLECT-01

| Collector | Path | Status on tip |
|---|---|---|
| `certificates` | `discovery/collectors/certificates.ts` | **Usable** — FS X.509 + provenance overlay |
| Provenance bridge SoT | `capabilities/discovery/certificates-provenance.ts` (+ `discovery/` re-export) | `collectionSourceKind: filesystem_x509` + optional `sharedProvenance` |
| `source-code` | `discovery/collectors/source-code.ts` | Usable in lab |
| `dependencies` | `discovery/collectors/dependencies.ts` | Usable in lab |
| `ssh` | `discovery/collectors/ssh.ts` | Usable FS fingerprint path |
| `tls-endpoint` | `discovery/collectors/tls-endpoint.ts` | **Authz-gated** (`--authorize-tls YES`) |
| `passive-network` | `discovery/collectors/passive-network/` | Synthetic offline correlation |
| Cloud / infra collectors | — | **Not implemented** |

Certificates probe (`discovery run --path ./examples/discovery-lab/certs --collectors certificates`):

| Field | Observed |
|---|---|
| `executionState` | `COMPLETED` |
| Assets | **2** certificates |
| Evidence | `collectionSourceKind=filesystem_x509` |
| `sharedProvenance.sourceKind` | `automated_harness` (≠ `filesystem_x509`) |
| `trustClass` | `locally_reproducible` |
| Custody | INV-CUST receipts minted (path + sha256 + mac) |

### 1.5 Module boundaries (tip)

| Metric | Value |
|---|---:|
| `crossPackageEdgeCount` | **580** |
| `phase0CrossPackageEdgeCount` | **352** (frozen baseline metric) |
| `unexpectedViolations` | **0** |
| `unexpectedCycles` | **0** |
| `missingSot` | **0** |
| `ownershipCount` | **17** |
| `sharedDomainSotCount` | **83** |

### 1.6 PR #48 impact (Phase 1 hygiene)

| Item | Detail |
|---|---|
| Merge SHA | `d8fc6fc` |
| Scope | Next.js 16.4.6 / `tsc` production TypeScript failures — CRI types/`SrmIdKind`, hybrid re-export clash, ops-monitor duplicate `status`, discovery leaf test typing, residual-disposition test |
| Files | 11 changed (`capabilities/ri/ids.ts`, `cri/*.ts`, `cli/cri-research.ts`, related unit tests) |
| Verification claimed in merge | `tsc --noEmit` pass; `npm run build` pass; subset Vitest green |
| Phase 1 implication | **Incorporate by basing on tip** — do **not** re-fix the same TS issues |

---

## 2. Feature-truth matrix (executable)

**Availability legend**

| Value | Meaning |
|-------|---------|
| **Usable** | Runs on tip with synthetic/local fixtures |
| **Usable-lab** | Runs; research/lab trust class — labeled only |
| **Partial** | Real path; incomplete vs vision or env-dependent |
| **Authz-gated** | Needs `--authorize YES` / `--authorize-tls YES` |
| **Not demoable** | Gap, FORBIDDEN, EXTERNAL_HOLD complete-claim, or honesty-blocked |
| **Forbidden claim** | Must never appear as available product capability |
| **Out of scope (mission)** | CRI-ENGINEERING-01 must not expand (most-restrictive bind) |

| Feature | Availability | Entry point | Evidence (this probe) | Limitations / honesty |
|---------|--------------|-------------|------------------------|----------------------|
| Install / version | **Usable** | `npm run pqc -- --version` | `pqc-migrate 0.1.0` | Source install (`private`) |
| CLI discover (Model A estate) | **Usable** | `pqc discover --path ./examples/sample-estate` | **19** assets · **16** RSA | Synthetic ≠ production |
| CLI plan / SoftHSM honesty | **Usable** | `pqc plan --path …` | SoftHSM `available:false`, `hardwareBacked:false`; `autoReplaceProductionCerts:false` | SoftHSM ≠ HSM |
| Certificates FS vertical | **Usable** | `pqc discovery run --collectors certificates …` | `COMPLETED`; 2 certs; provenance + custody | Provenance ≠ certification; ≠ CONFIRMED |
| Migration simulate | **Usable** | `pqc migration simulate` | `dryRun:true` / `hybrid-dual` | Non-destructive default |
| Migration execute / rollback | **Authz-gated** | `… --authorize YES` | Refuse without YES | Synthetic only; never prod without org auth |
| Module boundaries | **Usable** | `npm run boundaries` | OK · edges **580** / Phase-0 **352** | Expected allowlisted cycles present |
| Full test suite | **Usable** (cite after re-run) | `npm test` | README last measured **1186**/3 on `d5a04f9` | Tip advanced to `d8fc6fc` — **re-run before Phase 1 cites** |
| Progressive gates | **Usable** | `npm run test:gates` | Scripts present | SoftHSM ≠ hardware; KATs ≠ FIPS |
| Dashboard UI | **Usable** | `npm run dev` | Routes exist under `src/app` | Optional; not required for CLI story |
| CVR Phase 2/3 demos | **Usable-lab** | `demo:cvr:phase2` / `phase3` | Scripts wired | CRI-00 EXTERNAL_HOLD; org CONFIRMED blocked |
| Continuous ingest “ready” | **Not demoable** as ready | OPS packs | Gate forbids token | Never emit `CONTINUOUS_INGESTION_READY` |
| Auto production cert/key replace | **Forbidden claim** | — | Rank 11 **FORBIDDEN**; plan flag false | Operator-authorized only |
| Enterprise readiness / certification | **Forbidden claim** | — | Docs: **Not claimed** | No FIPS/CC/3P cert |
| CRI-00 org disposition complete | **Forbidden claim** | — | `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` | EXTERNAL_HOLD |
| BENCH-02 holdout sealed | **Not demoable** | — | `NOT_SEALED` / evidence `holdoutSealed:false` | No fake seal |
| Org-authoritative CONFIRMED | **Not demoable** | — | Blocked by CRI-00 | Lab ≠ org alert |
| Phase 3 product expansion | **Out of scope (mission)** | tip has lab product | Tip token `PHASE_3_AUTHORIZED` (lab) | Mission bind **NOT_AUTHORIZED** for further engineering |
| BENCH-03 / BENCH-04 expansion | **Out of scope (mission)** | tip has workloads | Tip tokens `BENCH_*_AUTHORIZED` | Mission bind **NOT_AUTHORIZED** for further engineering |
| Rename package to `cri` | **Out of scope (mission)** | — | `package.json` name `pqc-migrate` | Rename deferred |
| Production crypto migrate / fleet cutover | **Out of scope (mission)** | hard-false | `pqmFacadeAuthorizesProductionMigration()===false` | No prod crypto |

---

## 3. Hard-false / hold locks (must preserve)

| Lock | Observed tip state (`d8fc6fc`) |
|---|---|
| CRI-00 | **`EXTERNAL_HOLD`** / `CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE` · finding owners `OWNER_UNKNOWN` · evidence `acceptedRiskCount:0` |
| Auto prod cert/key replace | **`FORBIDDEN`** · plan `autoReplaceProductionCerts:false` · evidence `autoProductionCertReplaceEnabled:false` |
| Hybrid / agility **complete** | **EXTERNAL_HOLD** (epic slices ≠ complete); evidence `hybridAssuranceComplete:false` |
| A1 custody **complete** | **ADVANCED_NOT_COMPLETE** (register rank 8) |
| BENCH-02 holdout | **`NOT_SEALED`** (`holdoutSealed:false`) |
| `CONTINUOUS_INGESTION_READY` | Forbidden emission (`CONTINUOUS_INGESTION_READY_FORBIDDEN`) |
| PQM planning→execution→cutover | hard-false helpers **false** |
| Assurance weaken / verdict rewrite | hard-false helpers **false** |
| Resilience implies certification/cutover/hold reopen | **false** |
| Apps CLI rewrites working CLI | **false**; legacy CLI remains SoT **true** |
| `provenanceImpliesCertification` | **false** |
| Enterprise readiness | **Not claimed** |
| Package rename to `cri` | **Not done / not authorized** |

Register SoT: `docs/external-holds/external-hold-register.md` · machine lock under `capabilities/ri/external-hold-scaffolding.ts` (compat `cri/`).

---

## 4. Authorization discrepancy report (docs vs holds — most restrictive wins)

**Sources**

| Id | Source |
|---|---|
| **A** | CRI-ENGINEERING-01 mission holds: preserve CRI-00; **Phase 3 unauthorized**; **BENCH-03/04**; hard-false locks; no prod crypto; no rename to `cri` |
| **B** | Tip documentation @ `d8fc6fc` |
| **C** | Machine tokens in TypeScript SoT |

| Topic | Docs (B) | Code (C) | Mission (A) | Discrepancy? | Binding for CRI-ENGINEERING-01 |
|---|---|---|---|---|---|
| **CRI-00** | `EXTERNAL_HOLD` / `OWNER_UNKNOWN` / `ACCEPTED_RISK=0` | residual incomplete + EXTERNAL_HOLD tracking | Preserve hold | **NO** | Keep **EXTERNAL_HOLD** |
| **Phase 3 product auth** | `PHASE_3_AUTHORIZED` (lab) — `docs/README.md`, `docs/cvr-01/phase-3/` | `PHASE3_AUTHORIZATION_STATUS="PHASE_3_AUTHORIZED"` · trust `LAB_SYNTHETIC_EXPLICITLY_UNTRUSTED` | Unauthorized | **YES** | Bind **`NOT_AUTHORIZED`** for expansion (do not reopen/expand); tip lab tokens are historical only |
| **BENCH-03** | `BENCH_03_AUTHORIZED` — `docs/README.md` / `docs/bench-auth/` | `BENCH_03_AUTHORIZED` · track `AUTHORIZED` | Restricted | **YES** | Bind **`NOT_AUTHORIZED`** for expansion |
| **BENCH-04** | `BENCH_04_AUTHORIZED` | `BENCH_04_TRACK_STATE="AUTHORIZED"` | Restricted | **YES** | Bind **`NOT_AUTHORIZED`** for expansion |
| **Continuous ingest readiness** | Do not emit ready token | `CONTINUOUS_INGESTION_READY_FORBIDDEN`; track may be `IMPLEMENTATION_AUTHORIZED` | No readiness claim | **NO** (on readiness) | Never emit **`CONTINUOUS_INGESTION_READY`** |
| **Auto prod cert replace** | `FORBIDDEN` | FORBIDDEN + `autoReplaceProductionCerts:false` | No prod crypto | **NO** | Keep **FORBIDDEN** |
| **Rename to `cri`** | deferred; package `pqc-migrate` | `"name":"pqc-migrate"` | No rename | **NO** | Rename **not authorized** |
| **Production migration auth** | not a fleet mutator | `pqmFacadeAuthorizesProductionMigration(): false` | Hard-false | **NO** | Keep **false / unauthorized** |

### Tip-internal stale surfaces (reinforce discrepancy rows)

| Conflict | Restrictive side | Permissive / tip product-auth side |
|---|---|---|
| `docs/ops-auth/README.md` still says BENCH-03 separately `NOT_AUTHORIZED` | ops-auth README (stale absolute) | `docs/README.md` / `docs/bench-auth/` `BENCH_03_AUTHORIZED` |
| `scripts/cri-module-boundaries.ts` bench maturity `NOT_AUTHORIZED` + “BENCH-03/04 expansion NOT_AUTHORIZED under CRI-TRANSFORM-01” | transform mandate | live `bench/*` AUTHORIZED tokens |
| `docs/cri-transformation/TRANSFORM_LEDGER.md` product Phase 3 / BENCH-03/04 `NOT_AUTHORIZED` | transform mandate (**aligns with A**) | tip docs + Phase-3/BENCH packs + TS tokens |

**Bottom line for engineering phases:** preserve CRI-00; treat Phase 3 / BENCH-03 / BENCH-04 as **`NOT_AUTHORIZED` for further work** despite tip `*_AUTHORIZED` lab/bench tokens; never emit continuous-ingest ready; keep auto-replace FORBIDDEN; do not rename; keep prod-migrate hard-false.

---

## 5. CI / verification inventory (surfaces present)

| Surface | Path / command | Tip note |
|---|---|---|
| CI workflow | `.github/workflows/ci.yml` | test+coverage, lint, build, cbom-schema, gates, specialized tracks |
| Security workflow | `.github/workflows/security.yml` | Present |
| Secrets scan | `.gitleaks.toml` | Present |
| Boundaries | `npm run boundaries` | OK · **580** / Phase-0 **352** |
| Full suite | `npm test` | Re-run on `d8fc6fc` before citing (README pin still `d5a04f9` / 1186) |
| Gates | `npm run test:gates` | Present |
| Build / tsc | `npm run build` / `tsc --noEmit` | **#48 cleared** production TS failures on tip |

---

## 6. Preserve / non-goals (locked for later phases)

| Lock | Status |
|---|---|
| CRI-00 EXTERNAL_HOLD | **Preserve** |
| Phase 3 product expansion | **NOT_AUTHORIZED** (mission bind) |
| BENCH-03 / BENCH-04 expansion | **NOT_AUTHORIZED** (mission bind) |
| Hard-false façade locks | **Preserve** |
| No production crypto migrate | **Preserve** |
| No rename to `cri` | **Preserve** |
| Dual-inventory Model A/B merge (ADR 0002) | **Deferred** |
| Suggested later commit sequence (after IR + Phase 1 auth) | `CRI_HEALTH_01` → `BASELINE` → `COLLECT_02` → `DISCOVERY_02` → `MIGRATION_02` → `OPS_02` → `PLATFORM_IR_01` |

---

## 7. Phase 0 stop condition

| Item | State |
|---|---|
| Inventory deliverable | **Written** (this file) |
| Repo code changes | **None** |
| PR opened | **No** (store-only Phase 0; land after IR / with engineering commits) |
| Phase 1 (CRI-HEALTH-01) | **Blocked** until Phase 0 IR PASS **and** coordinator Phase 1 authorization |
| IR handoff | Coordinator dispatches `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` against this document |

**IW stops here.**
