---
name: cri-exit5-lab-orch-evidence-floor-01
description: >
  CYCLE-023 — Tip-floor Exit 5 lab orch evidence honesty after #188.
  Densify exit5-lab-orch-scenario-present beyond fileExists into a live tip floor
  (scenario+docs present, leaf cutover floors retained, scenario invent-clean,
  stage production-rollout ≠ cutover). Not Met. SoftHSM≠hardware. No operational auto-merge.
  File-disjoint from open CBOM-EX-038 / #189.
---

# CRI-EXIT5-LAB-ORCH-EVIDENCE-FLOOR-01

**Cycle:** CYCLE-023 (post-#188 tip `9a45389a5735da3fbac07c98ff5a20358626ae18`)  
**Tracker:** **CRCR-218**  
**Kind:** Honesty densification / Exit 5 maturity-gap — **lab orch evidence tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · fleet cutover invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump / CBOM-EX-038 overlap · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · estate-walk theater · **operational auto-merge**  
**Predecessor locks retained:** #167–#188 invent / Met docs-clean / rsa-urgency / reassess / bind / provider honesty / SoftHSM / leaf cutover floors (#187/#188) / exit5-assurance-ne-met-docs  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Lab orch scenario is Exit 5 evidence density SoT; maturity still passes on **fileExists alone** — tip can gut scenario honesty and still pass |
| P Precision | 5 | Diagnose must bind scenario + docs + invent/non-Met locks + stage≠cutover, not presence theater |
| D Densification | 5 | Classic densify-beyond-fileExists after leaf cutover floors closed (#187/#188) |
| E Evidence | 5 | Integration scenario + lab docs + leaf floors + stage check already exist |
| L Leverage | 5 | Upgrade one weak check; pack related Exit 5 lab orch honesty without CBOM collision |
| M Maturity-gap | 5 | Clear fileExists-only gap |
| I Feasibility | 4 | Pure/source reads + existing floors — no full estate orch run required in diagnose |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.95** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·4+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Inventory-identity / mergesDualInventory leaf densify | Valid; smaller than closing lab orch fileExists gap |
| Stage-name densify alone | Subset — pack into this mission |
| **L-DENIAL-TAIL** | Defer — micro |
| CBOM / TRANSFORM-04 / SoftHSM=hardware / Met invent | Forbidden / parallel #189 |

**File-disjoint from CBOM #189:** do **not** touch `core/interop/cbom/**`, `tests/unit/interop/cbom*`, `docs/cbom-*`, `docs/cri-cbom-ex-038/**`, `package.json` cbom scripts, `.github/workflows/ci.yml` cbom jobs, or `cbom-ex-035-cycle-id` rewrite.

---

## 1. North star (one sentence)

Machine-lock Exit 5 lab orch evidence honesty in the maturity tip floor: scenario + docs present, leaf cutover floors retained, scenario/docs invent-clean / Not Met, and `production-rollout` stage ≠ cutover — without claiming Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: `exit5-lab-orch-scenario-present` requires tip floor PASS — fileExists alone fails. |
| **Willison** | One concern: densify lab orch beyond presence. Prefer source/docs + existing leaf floors; no diagnose estate theater. |
| **Ng** | Acceptance = densified check PASS; adversarial gut of scenario honesty fails; SoftHSM≠hardware; Met false. |
| **Pliny** | Empty scenario; scenario claims “Exit 5 Met”; drop invent detector / leaf flag imports; orchImpliesCutover true while stage includes production-rollout. |
| **Karpathy** | Reuse `assertPqmLeafCutoverFlagsHonestyFloor` + lab docs Met-invent helper — do not fork. |
| **Osmani** | Wire maturity unit; keep `test:exit5-lab-orch` green; optional thin assert in integration test sharing floor helper. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `9a45389a5735da3fbac07c98ff5a20358626ae18` (post-#188 `main`; re-fetch if moved) |
| **Prior head** | `76df296…` (feature tip under #188) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit5-lab-orch-evidence-floor-<suffix>` |
| **Task** | **CRCR-218** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge / no self-merge.** |

---

## 4. Gap under fix

`exit5-lab-orch-scenario-present` only checks fileExists for:

- `tests/integration/exit5-lab-orch-evidence.test.ts`  
- `docs/cri-exit5-lab-orch-evidence/README.md`  

Related honesty already exists elsewhere (`exit5-assurance-ne-met-docs`, leaf cutover floors, `exit5-stage-name-ne-cutover`) but the scenario presence check itself is still presence theater.

---

## 5. Required pack

### 5.1 Pure floor helper

```ts
assertExit5LabOrchEvidenceHonestyFloor(input?: {
  scenarioSrc?: string;
  readmeSrc?: string;
  scenarioExists?: boolean;
  docsExist?: boolean;
}): boolean
```

**Must require (fail-closed):**

1. Scenario + docs present (fileExists or caller-provided flags)  
2. `assertPqmLeafCutoverFlagsHonestyFloor() === true` (ops/orch leaf seals)  
3. Prefer `assertPqmPlanningLeafCutoverFlagsHonestyFloor() === true`  
4. Scenario source invent-clean / non-Met:
   - imports or references `claimsFleetCutoverOrExit5MetInvent` (or equivalent invent refuse)
   - references orch leaf cutover hard-false / `CRI_PQM_LEAF_EXTRACT_ORCHESTRATION` (or assertPqm leaf floor)
   - does **not** invent affirmative Exit 5 Met / ops soak complete / fleet cutover complete (`claimsFleetCutoverOrExit5MetInvent` / `claimsOpsSoakCompleteInvent` false on non-denial text; prefer explicit “Exit 5 Not Met” / non-Met banner in docs)
5. Docs: `assertExit5LabDocsMetInventClean` (or equivalent) on README (+ prefer REVIEW_MAP)  
6. Stage≠cutover: `ORCHESTRATOR_STAGES` includes `"production-rollout"` AND orch `orchestrationImpliesCutover === false` AND `orchestrationAuthorizesProductionMigration === false`  
7. Adversarial self-tests: missing scenario; scenario invent “Exit 5 Met”; strip invent-detector reference; stage rollout with orchImpliesCutover true → floor false  

Diagnose may `fs.readFile` scenario + docs (source honesty) — **do not** run full orch estate walk in diagnose.

### 5.2 Maturity wire

- **Upgrade** `exit5-lab-orch-scenario-present` to require `assertExit5LabOrchEvidenceHonestyFloor(...)`  
- Evidence must cite tip floor (not only `scenario=true docs=true`)  
- Prefer fold/retain `exit5-stage-name-ne-cutover` as part of floor or keep sibling and require floor to include stage lock  
- Retain `exit5-assurance-ne-met-docs`  
- **Do not** change `cbom-ex-035-cycle-id` or any CBOM modules  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floor true + adversarial fixtures; keep id in `HONESTY_FLOOR_IDS`  
- Prefer thin shared assert wire in `tests/integration/exit5-lab-orch-evidence.test.ts` only if needed (still not CBOM)  

### 5.4 Transform file allowlist (hard)

| Allow | Path |
|------|------|
| YES | `core/security-assessment/maturity-exit-claims.ts` |
| YES | `tests/unit/maturity-exit-claims.test.ts` |
| YES | `tests/integration/exit5-lab-orch-evidence.test.ts` (optional thin wire only) |
| YES | `docs/engineering/missions/CRI-EXIT5-LAB-ORCH-EVIDENCE-FLOOR-01.md` (in-repo mission copy) |
| YES | `docs/cri-exit5-lab-orch-evidence/README.md` / `REVIEW_MAP.md` only if invent-clean wording densify required (prefer no Δ) |
| NO | `core/interop/cbom/**`, `tests/unit/interop/cbom*`, `docs/cbom-*`, `docs/cri-cbom-ex-038/**`, CBOM package/ci script churn, SoftHSM=hardware, JWKS, TRANSFORM-04 |

### 5.5 Out of scope

CBOM-EX-038 · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · estate-walk diagnose theater · auto-merge · dashboard/SSO  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/rsa-urgency-waves2-4.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. PR hygiene

- One PR. Title: `fix(exit5): tip-floor lab orch evidence honesty (CYCLE-023)`  
- Body: not Met; densify beyond fileExists; SoftHSM≠hardware; CBOM-EX-035 untouched / file-disjoint from #189; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge; no self-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 8. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose `exit5-lab-orch-scenario-present` PASS requires tip floor — not fileExists alone |
| A2 | Floor binds scenario+docs + leaf cutover floor(s) + invent/Not Met + stage≠cutover |
| A3 | Floor fails on missing scenario / Met invent / orchImpliesCutover true with rollout stage |
| A4 | Prior planning/ops leaf floors + SoftHSM/provider floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM-EX-035 unchanged; no CBOM file overlap; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 9. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN (esp. vs open CBOM #189 if still open — file-disjoint)  
3. Densified check A1–A3  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 10. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Lab orch tip floor ≠ production orchestration gap closed / fleet cutover.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 11. Junior fence

Stay inside maturity floor + exit5 lab orch units/docs. No CBOM files, SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, diagnose estate theater.

---

## 12. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
