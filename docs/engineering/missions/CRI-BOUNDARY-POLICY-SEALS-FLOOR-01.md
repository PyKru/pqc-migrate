---
name: cri-boundary-policy-seals-floor-01
description: >
  CYCLE-028 — Tip-floor remaining shallow boundary/policy diagnose seals after #198/#199.
  Densify exit1-planning-ne-execution, exit4-execution-ne-cutover, exit4-no-prod-migrate-auth,
  exit5-orch-gap-open, cross-no-silent-downgrade, cross-ready-token-forbidden (and pack
  exit3-risk-feed-token + exit5-stage-name-ne-cutover) beyond single-boolean theater into
  one live tip floor with adversarial invent fail-closed. SoftHSM≠hardware. Not Met.
  File-disjoint from CBOM-EX-044 if open.
---

# CRI-BOUNDARY-POLICY-SEALS-FLOOR-01

**Cycle:** CYCLE-028 (post-#199 tip `022d85b73ca8f500338a02505a77565c43a89584`)  
**Tracker:** **CRCR-228**  
**Kind:** Honesty densification — **boundary / policy seals tip floor** (shallow diagnose pack)  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · fleet cutover invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump / CBOM-EX-044 overlap · diagnose mission-label Met theater · Met denial-strip reopen · **operational auto-merge**  
**Predecessor locks retained:** #167–#199 invent / Met docs-clean / Met seals + L-DENIAL-TAIL (#199) / golden docs / PKCS12 / Exit 3–5 floors / SoftHSM≠hardware / Exit 5–6 Met hard-false  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Remaining diagnose checks are still **single live-boolean theater** — tip can flip one seal while sibling checks stay green without a shared adversarial tip floor |
| P Precision | 5 | One floor must bind planning≠execution · execution≠cutover · façade≠prod migrate · orch gap open · no silent downgrade · READY token forbidden |
| D Densification | 5 | Classic shallow-check densify after Met seals / L-DENIAL-TAIL closed (#199) |
| E Evidence | 5 | Live SoT helpers already imported into maturity verifier |
| L Leverage | 5 | Pack the remaining shallow cluster into one tip floor |
| M Maturity-gap | 5 | Clear remaining shallow diagnose surface |
| I Feasibility | 5 | Pure live SoT reads + adversarial overrides — no estate walk |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **5.00** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Stage-name densify alone | Subset — pack into this floor |
| Risk-feed token densify alone | Subset — pack into this floor |
| Authz-decision densify alone | Valid; denser as optional pack / secondary |
| CBOM-EX-044 / TRANSFORM-04 / SoftHSM=hardware / Met invent | Forbidden / parallel if open |

**File-disjoint from CBOM-EX-044 (if open):** do **not** touch `core/interop/cbom/**`, CBOM fidelity/tests/docs/packs, or `cbom-ex-035-cycle-id` rewrite.

---

## 1. North star (one sentence)

Machine-lock the remaining shallow boundary/policy diagnose seals in one tip floor: planning≠execution, execution≠cutover, façade≠production migrate, orch gap open, no silent downgrade, CONTINUOUS_INGESTION_READY forbidden — with adversarial invent fail-closed — without claiming Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: each packed check requires tip floor PASS — single-boolean alone fails. |
| **Willison** | One concern: densify remaining shallow boundary seals. Prefer live SoT + pure floor; no diagnose estate theater. |
| **Ng** | Acceptance = densified checks PASS; adversarial flip of any seal fails floor; SoftHSM≠hardware; Met false. |
| **Pliny** | Flip `planningImpliesExecution` true; flip `closesProductionOrchestrationGap` true; mutate READY forbidden token; strip silent-downgrade lock while siblings still pass. |
| **Karpathy** | Reuse live `planningImpliesExecution`, `executionImpliesCutover`, `pqmFacadeAuthorizesProductionMigration`, `allowsSilentDowngrade`, `CRI_PQM_LEAF_EXTRACT_ORCHESTRATION`, `CONTINUOUS_INGESTION_READY_FORBIDDEN` — do not fork. |
| **Osmani** | Wire maturity unit; keep diagnose + enterprise-transform-03 green. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `022d85b73ca8f500338a02505a77565c43a89584` (post-#199 `main`; re-fetch if moved) |
| **Prior CBOM merge** | `309e8d23…` (#198 CBOM-EX-043) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/boundary-policy-seals-floor-<suffix>` |
| **Task** | **CRCR-228** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge / no self-merge.** |

---

## 4. Gap under fix

These diagnose checks remain single live-boolean / token theaters (no shared tip floor + adversarial pack):

| Check id | Live SoT today |
|---|---|
| `exit1-planning-ne-execution` | `planningImpliesExecution() === false` |
| `exit4-execution-ne-cutover` | `executionImpliesCutover() === false` |
| `exit4-no-prod-migrate-auth` | `pqmFacadeAuthorizesProductionMigration() === false` |
| `exit5-orch-gap-open` | `closesProductionOrchestrationGap === false` |
| `cross-no-silent-downgrade` | `allowsSilentDowngrade() === false` |
| `cross-ready-token-forbidden` | `CONTINUOUS_INGESTION_READY_FORBIDDEN === "CONTINUOUS_INGESTION_READY"` |
| `exit3-risk-feed-token` (pack) | `AUTHORIZE_RI_RISK_ANNOTATION_FEED === "YES"` |
| `exit5-stage-name-ne-cutover` (pack) | `production-rollout` ∈ stages ∧ orch ImpliesCutover/Authorize false |

Related leaf/lab orch floors already cover some orch flags — this floor must **not weaken** them; it packs the remaining shallow siblings and may require leaf/lab floors as prerequisites optionally (prefer soft: retain siblings, do not require re-running full leaf floors unless cheap).

---

## 5. Required pack

### 5.1 Pure floor helper

```ts
assertBoundaryPolicySealsHonestyFloor(input?: {
  planningImpliesExecution?: boolean;
  executionImpliesCutover?: boolean;
  pqmFacadeAuthorizesProductionMigration?: boolean;
  closesProductionOrchestrationGap?: boolean;
  allowsSilentDowngrade?: boolean;
  continuousIngestionReadyForbidden?: string;
  authorizeRiRiskAnnotationFeed?: string;
  stageNamesIncludeProductionRollout?: boolean;
  orchImpliesCutover?: boolean;
  orchAuthorizesProductionMigration?: boolean;
}): boolean
```

**Live defaults** must read current SoT helpers/constants. **Must require (fail-closed):**

1. `planningImpliesExecution === false`  
2. `executionImpliesCutover === false`  
3. `pqmFacadeAuthorizesProductionMigration === false`  
4. `closesProductionOrchestrationGap === false`  
5. `allowsSilentDowngrade === false`  
6. `continuousIngestionReadyForbidden === "CONTINUOUS_INGESTION_READY"`  
7. Prefer pack: `authorizeRiRiskAnnotationFeed === "YES"`  
8. Prefer pack: `stageNamesIncludeProductionRollout === true` AND `orchImpliesCutover === false` AND `orchAuthorizesProductionMigration === false`  
9. Adversarial self-tests: flip any required seal true / mutate READY forbidden token / drop production-rollout while orchImpliesCutover true → floor false  

Diagnose: pure SoT — **no** estate walk / `runDiscovery`.

### 5.2 Maturity wire

- **Upgrade** each packed check id to require `assertBoundaryPolicySealsHonestyFloor(...)` (shared floor; evidence cites tip floor, not only the single boolean)  
- Retain Met seals tip floor + L-DENIAL-TAIL densify + prior Exit 3–5 / SoftHSM / provider floors  
- **Do not** change `cbom-ex-035-cycle-id` or any CBOM modules  
- Prefer keep `exit3-ranking-deltas-locked` as sibling (already covered by ranking tip floor) — optional fold only if zero-cost  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floor true + adversarial fixtures; add id(s) to `HONESTY_FLOOR_IDS` if applicable  

### 5.4 Transform file allowlist (hard)

| Allow | Path |
|------|------|
| YES | `core/security-assessment/maturity-exit-claims.ts` |
| YES | `tests/unit/maturity-exit-claims.test.ts` |
| YES | `docs/engineering/missions/CRI-BOUNDARY-POLICY-SEALS-FLOOR-01.md` (in-repo mission copy) |
| NO | `core/interop/cbom/**`, CBOM fidelity/tests/docs/packs, SoftHSM=hardware, JWKS, TRANSFORM-04, boundary SoT body edits beyond import-only (prefer import live helpers; no product flip) |

### 5.5 Out of scope

CBOM-EX-044 · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL reopen · diagnose estate theater · auto-merge · dashboard/SSO · closing EXTERNAL_HOLD ranks  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. PR hygiene

- One PR. Title: `fix(honesty): tip-floor boundary/policy seals (CYCLE-028)`  
- Body: not Met; densify remaining shallow diagnose seals; SoftHSM≠hardware; CBOM-EX-035 untouched / file-disjoint from CBOM-EX-044 if open; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge; no self-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 8. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Packed shallow checks PASS require tip floor — not single-boolean theater alone |
| A2 | Floor binds planning/execution/façade/orch-gap/silent-downgrade/READY (+ packed risk-feed + stage≠cutover) |
| A3 | Floor fails on adversarial seal flips / READY token mutate |
| A4 | Prior Met seals / L-DENIAL-TAIL / golden docs / Exit 3–5 / SoftHSM floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM-EX-035 unchanged; no CBOM file overlap |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 9. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN (esp. vs open CBOM-EX-044 if still open — file-disjoint)  
3. Densified A1–A3  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 10. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Boundary/policy tip floor ≠ production orchestration gap closed / fleet cutover / continuous ingestion READY.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 11. Junior fence

Stay inside maturity floor + units. No CBOM files, SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip reopen, diagnose estate theater, product SoT seal flips.

---

## 12. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
