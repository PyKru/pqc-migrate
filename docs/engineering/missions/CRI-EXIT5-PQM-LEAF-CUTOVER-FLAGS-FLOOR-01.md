---
name: cri-exit5-pqm-leaf-cutover-flags-floor-01
description: >
  CYCLE-021 — Tip-floor PQM leaf cutover/production-migrate honesty after #186.
  Pin unfloored leaf ImpliesCutover / AuthorizesProductionMigration hard-false
  (pilot, suite, estate, recovery, rollback, validation, bind) into maturity —
  beyond orchestration-only. Not Met. SoftHSM≠hardware. No operational auto-merge.
---

# CRI-EXIT5-PQM-LEAF-CUTOVER-FLAGS-FLOOR-01

**Cycle:** CYCLE-021 (post-#186 tip `ef20b48a30a811bd04046e2f73bc5f88b0d487b1`)  
**Kind:** Honesty densification / Exit 5 maturity-gap — **PQM leaf cutover/production-migrate flags tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · fleet cutover invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · estate-walk theater · **operational auto-merge**  
**Predecessor locks retained:** #167–#186 invent / Met docs-clean / rsa-urgency / reassess / bind local-first / provider honesty floors / SoftHSM tip floor / orch cutover flags / planningImpliesExecution  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Lab leaves must not imply cutover / authorize production migrate — flags exist on many leaves; maturity only pins **orchestration** |
| P Precision | 5 | Pilot/suite/estate/recovery/rollback/validation/bind can flip true and still pass diagnose today |
| D Densification | 5 | Natural Exit 5 next after SoftHSM (#186); unifies leaf honesty beyond orch-only |
| E Evidence | 5 | Live `CRI_PQM_LEAF_EXTRACT_*` consts already encode hard-false |
| L Leverage | 5 | One tip floor covers the remaining cutover-flag gap; reuses boundary SoT |
| M Maturity-gap | 5 | Clear orch-only vs multi-leaf asymmetry |
| I Feasibility | 5 | Pure const pins — no estate I/O |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **5.00** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Pilot-only lab≠cutover tip floor | Subset of this pack — lower leverage |
| SoftHSM unit densify / sealed live-adversarial | Micro residuals |
| Lab orch scenario fileExists densify | Small |
| **L-DENIAL-TAIL** | Micro-strip; fail-closed |
| TRANSFORM-04 / JWKS / Met / invent reopen / SoftHSM=hardware | Forbidden |

---

## 1. North star (one sentence)

Machine-lock PQM leaf cutover honesty in the maturity tip floor: pilot / validation-suite / estate / recovery / rollback / validation / bind (and retained orchestration) leaves keep ImpliesCutover and AuthorizesProductionMigration hard-false — without Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: diagnose requires multi-leaf cutover-flag tip floor PASS; any leaf invent true fails. |
| **Willison** | One concern: leaf cutover flags beyond orch. Assert live `CRI_PQM_LEAF_EXTRACT_*` hard-false seals. |
| **Ng** | Acceptance = densified/new check PASS; adversarial record invent fails; SoftHSM≠hardware retained; Met false. |
| **Pliny** | `pilotImpliesCutover: true`; `suiteAuthorizesProductionMigration: true`; `bindImpliesFleetOrchestration: true`; `restoreImpliesCutover: true`. |
| **Karpathy** | SoT is `capabilities/pqc_migration/boundary.ts` — import live leaf extracts; do not fork parallel flags. |
| **Osmani** | Prefer upgrade `exit5-orch-cutover-flags-false` into full leaf floor (or sibling that covers unfloored leaves + retains orch). |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `ef20b48a30a811bd04046e2f73bc5f88b0d487b1` (post-#186 `main`; re-fetch if moved) |
| **Prior head** | `f182caf4d430cbe73d8a72cb80ce6ade2381b60e` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit5-pqm-leaf-cutover-flags-floor-<suffix>` |
| **Task** | **CRCR-215** (CYCLE-021) |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge claim.** |

---

## 4. Gap under fix

Maturity already pins:

- `planningImpliesExecution` / `executionImpliesCutover` / `pqmFacadeAuthorizesProductionMigration`  
- `exit5-orch-gap-open` (`closesProductionOrchestrationGap`)  
- `exit5-orch-cutover-flags-false` (**orchestration only**)  

Unfloored leaf hard-false seals (still present in boundary SoT):

| Leaf | Flags |
|------|--------|
| PILOT | `pilotImpliesCutover`, `pilotAuthorizesProductionMigration` |
| VALIDATION_SUITE | `suiteImpliesCutover`, `suiteAuthorizesProductionMigration` |
| ESTATE | `estateImpliesCutover`, `estateAuthorizesProductionMigration` |
| RECOVERY | `recoveryImpliesCutover` (+ prefer `destructiveByDefault === false`) |
| ROLLBACK | `restoreImpliesCutover` (+ prefer `guidanceImpliesAutomaticRestore === false`, `destructiveByDefault === false`) |
| VALIDATION | `proofImpliesCutover`, `proofAuthorizesProductionMigration` |
| BIND_ASSURANCE | `bindImpliesCutover`, `bindAuthorizesProductionMigration`, `bindImpliesProductionReadiness`, `bindImpliesFleetOrchestration` |

A tip can flip any of these to `true` and still pass diagnose.

---

## 5. Required pack

### 5.1 Pure predicate + floor

```ts
assertPqmLeafCutoverFlagsHonesty(flags: {
  // each listed seal as boolean
}): boolean

assertPqmLeafCutoverFlagsHonestyFloor(): boolean
```

**Must require (fail-closed) on live SoT (and on adversarial copies):**

1. Pilot: both cutover/authorize false  
2. Validation suite: both false  
3. Estate: both false  
4. Recovery: `recoveryImpliesCutover === false` (prefer `destructiveByDefault === false`)  
5. Rollback: `restoreImpliesCutover === false` (prefer guidance/destructive false)  
6. Validation proof: both false  
7. Bind: cutover/authorize/production-readiness/fleet false  
8. Prefer retain orchestration: `orchestrationImpliesCutover` / `orchestrationAuthorizesProductionMigration` / `closesProductionOrchestrationGap` false  
9. Floor self-tests: mutate each required seal to `true` → assert false  

Diagnose floor imports live `CRI_PQM_LEAF_EXTRACT_*` objects — no estate I/O.

### 5.2 Maturity wire

- Prefer **upgrade** `exit5-orch-cutover-flags-false` to require `assertPqmLeafCutoverFlagsHonestyFloor()` (rename claim/evidence to multi-leaf; keep id stable **or** add sibling `exit5-pqm-leaf-cutover-flags-false` and keep orch check — prefer **one densified check** covering orch + previously unfloored leaves)  
- Evidence must list leaf modules covered (not orch-only)  
- Retain invent detectors / SoftHSM / provider floors / Met hard-false  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floor true + adversarial true-seal fixtures; register densified id in `HONESTY_FLOOR_IDS` if appropriate  
- Prefer no boundary.ts behavior change — import-only  

### 5.4 Out of scope

Estate-walk / runPilotValidation in diagnose · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · CBOM bump · auto-merge · dashboard/SSO · SoftHSM micro unit densify  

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
| `core/security-assessment/maturity-exit-claims.ts` | Predicate + floor + densify Exit 5 leaf cutover check |
| `tests/unit/maturity-exit-claims.test.ts` | Floor / adversarial fixtures |
| `capabilities/pqc_migration/boundary.ts` | Prefer import-only |

---

## 8. PR hygiene

- One PR. Title: `fix(exit5): tip-floor PQM leaf cutover flags (CYCLE-021)`  
- Body: not Met; multi-leaf cutover/authorize hard-false tip floor; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose Exit 5 leaf cutover check PASS requires multi-leaf tip floor — not orch-only |
| A2 | Live SoT pins pilot/suite/estate/recovery/rollback/validation/bind (+ orch) cutover/authorize hard-false |
| A3 | Predicate fails when any required seal invents true |
| A4 | Prior SoftHSM / provider / bind / rsa-urgency floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM-EX-035; no gated/theater; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 10. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN  
3. Densified check A1–A3  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 11. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Leaf tip floor ≠ executed cutover / production migrate authorization / fleet orchestration closed.  
- Lab pilot/suite/recovery ≠ Met.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 12. Junior fence

Stay inside boundary leaf extracts + maturity floor + maturity units. No SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, estate-walk theater, SoftHSM micro residuals.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
