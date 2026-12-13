---
name: cri-exit5-pqm-planning-leaf-cutover-flags-floor-01
description: >
  CYCLE-022 — Tip-floor residual PQM planning/assessment/readiness leaf cutover
  honesty after #187. Pin assessmentImpliesCutover, planningImpliesCutover,
  unLeaksPastHarvests, readiness typesImplies*, and related hard-false seals
  left outside the CYCLE-021 pack. Not Met. SoftHSM≠hardware. No operational auto-merge.
---

# CRI-EXIT5-PQM-PLANNING-LEAF-CUTOVER-FLAGS-FLOOR-01

**Cycle:** CYCLE-022 (post-#187 tip `4091be113f53c97b7f0c12d7ebf8ebca7d717a0e`)  
**Kind:** Honesty densification / Exit 5 maturity-gap — **PQM planning/assessment/readiness leaf cutover flags tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · fleet cutover invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · estate-walk theater · **operational auto-merge**  
**Predecessor locks retained:** #167–#187 invent / Met docs-clean / rsa-urgency / reassess / bind / provider honesty / SoftHSM / CYCLE-021 multi-leaf orch+ops cutover floor / planningImpliesExecution() / auto-replace forbidden  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Assessment/planning/readiness leaves must not imply cutover / execution / readiness/fleet — seals exist; maturity left them outside #187 pack (IR residual #3) |
| P Precision | 5 | Tip can flip `assessmentImpliesCutover` / planning-leaf `planningImpliesCutover` / readiness `typesImply*` and still pass diagnose |
| D Densification | 5 | Natural Exit 5 follow-on completing leaf cutover honesty after CYCLE-021 |
| E Evidence | 5 | Live `CRI_PQM_LEAF_EXTRACT_*` consts already encode hard-false |
| L Leverage | 5 | One tip floor closes the named residual set |
| M Maturity-gap | 5 | Explicit IR residual after #187 |
| I Feasibility | 5 | Pure const pins — no estate I/O |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **5.00** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Lab orch scenario densify beyond fileExists | Valid; lower than closing named #187 leaf residual |
| SoftHSM / sealed unit micro densify | Micro |
| **L-DENIAL-TAIL** | Micro-strip; fail-closed |
| TRANSFORM-04 / JWKS / Met / invent reopen / SoftHSM=hardware | Forbidden |

---

## 1. North star (one sentence)

Machine-lock residual PQM planning/assessment/readiness leaf honesty in the maturity tip floor: assessment/planning leaves keep cutover (and related) seals hard-false, and readiness types do not imply production readiness or fleet orchestration — without Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: diagnose gains planning-leaf cutover tip floor PASS; any residual seal invent true fails. |
| **Willison** | One concern: residual leaf seals outside CYCLE-021 pack. Assert live assessment/planning/readiness extracts. |
| **Ng** | Acceptance = new/densified check PASS; adversarial invent fails; SoftHSM≠hardware retained; Met false. |
| **Pliny** | `assessmentImpliesCutover: true`; destination `planningImpliesCutover: true`; `unLeaksPastHarvests: true`; `typesImplyProductionReadiness: true`; `typesImplyFleetOrchestration: true`. |
| **Karpathy** | SoT is `capabilities/pqc_migration/boundary.ts` — import live leaf extracts; do not fork parallel flags. |
| **Osmani** | Prefer sibling check (keep CYCLE-021 floor intact) or extend floor helper with a residual pack — either way retain prior leaf floor. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `4091be113f53c97b7f0c12d7ebf8ebca7d717a0e` (post-#187 `main`; re-fetch if moved) |
| **Prior head** | `d5b625d23f5efbf75ca8063be7744acce57c5ceb` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit5-pqm-planning-leaf-cutover-flags-floor-<suffix>` |
| **Task** | **CRCR-216** (CYCLE-022) |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge claim.** |

---

## 4. Gap under fix

CYCLE-021 tipped ops/orch leaves (pilot/suite/estate/recovery/rollback/validation/bind/orch). IR non-blocking residual #3: other boundary cutover-ish seals remain outside that floor.

Still unfloored (present in SoT):

| Leaf | Flags |
|------|--------|
| ASSESSMENT | `assessmentImpliesCutover` |
| DESTINATION_PROFILE | `planningImpliesCutover` (autoReplaceCerts already covered elsewhere — retain false) |
| HISTORICAL_PLAYBOOK | `planningImpliesCutover`, `unLeaksPastHarvests` |
| PLANNING | `planningImpliesCutover` (`planningImpliesExecution` already has function check — still pin leaf const) |
| DEPENDENCY_MAP | `planningImpliesCutover` |
| TARGETS | `planningImpliesCutover`, `autoReplaceProductionCerts`, `hybridRole === "transition-only"` |
| READINESS_TYPES | `typesImplyProductionReadiness`, `typesImplyFleetOrchestration` |

---

## 5. Required pack

### 5.1 Pure predicate + floor

```ts
assertPqmPlanningLeafCutoverFlagsHonesty(flags: { ... }): boolean
assertPqmPlanningLeafCutoverFlagsHonestyFloor(): boolean
```

**Must require (fail-closed) on live SoT (+ adversarial copies):**

1. `assessmentImpliesCutover === false`  
2. Destination / historical / planning / dependency / targets: each `planningImpliesCutover === false`  
3. Historical: `unLeaksPastHarvests === false`  
4. Planning leaf: `planningImpliesExecution === false`  
5. Targets: `autoReplaceProductionCerts === false`, `hybridRole === "transition-only"`  
6. Readiness types: `typesImplyProductionReadiness === false`, `typesImplyFleetOrchestration === false`  
7. Prefer destination/dependency `autoReplaceCerts === false` (redundant with auto-replace check — OK)  
8. Floor self-tests: mutate each required seal to invent → assert false  

Diagnose imports live leaf extracts — no estate I/O. **Do not weaken** CYCLE-021 `assertPqmLeafCutoverFlagsHonestyFloor`.

### 5.2 Maturity wire

- New check id preferred: `exit5-pqm-planning-leaf-cutover-flags-false` (exit: 5)  
  - OR extend CYCLE-021 floor helper with residual seals while keeping prior A1–A3 — prefer **sibling check** for clear IR map  
- Evidence lists planning/assessment/readiness modules covered  
- Retain invent detectors / SoftHSM / provider / CYCLE-021 floors / Met hard-false  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floor true + adversarial invent fixtures; add id to `HONESTY_FLOOR_IDS`  
- Prefer boundary.ts import-only  

### 5.4 Out of scope

Estate-walk · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · CBOM bump · auto-merge · dashboard/SSO · lab orch fileExists densify · invent CLOSED paraphrases  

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

## 7. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | Residual planning-leaf predicate + floor + diagnose check |
| `tests/unit/maturity-exit-claims.test.ts` | Floor / adversarial fixtures |
| `capabilities/pqc_migration/boundary.ts` | Prefer import-only |

---

## 8. PR hygiene

- One PR. Title: `fix(exit5): tip-floor planning leaf cutover flags (CYCLE-022)`  
- Body: not Met; residual planning/assessment/readiness leaf cutover tip floor after #187; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose includes planning-leaf cutover tip floor check PASS on tip |
| A2 | Live SoT pins assessment/planning/historical/destination/dependency/targets/readiness residual seals hard-false |
| A3 | Predicate fails when any required residual seal invents true |
| A4 | CYCLE-021 leaf floor + SoftHSM/provider/rsa-urgency floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM-EX-035; no gated/theater; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 10. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN  
3. New/densified check A1–A3  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 11. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Planning/assessment tip floor ≠ executed cutover / production migrate / fleet orchestration / un-leak past harvests.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 12. Junior fence

Stay inside boundary leaf extracts + maturity floor + maturity units. No SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, estate-walk, weakening CYCLE-021 floor.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
