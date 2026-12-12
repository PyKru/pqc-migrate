---
name: cri-exit5-met-denial-nearmiss-01
description: >
  CYCLE-008 — Densify Exit 5/6 Met denial strip for IR L-DENIAL-NEARMISS after #173.
  Contractions/plural/or-list honesty denials must stop false-positiving as invent.
  Not Met. Not TRANSFORM-04. No operational auto-merge claim.
---

# CRI-EXIT5-MET-DENIAL-NEARMISS-01

**Cycle:** CYCLE-008 (post-#173 tip `f4b775aaa3ad84c8b13f4b1f0517074b4de064f3`)  
**Kind:** Honesty densification — Exit 5/6 Met denial near-miss closure  
**Not:** Exit 5/6 Met seal · SoftHSM=hardware · remotes/live TLS · JWKS P3 · invent-as-product reopen · READY · A/B merge · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM cycle bump · diagnose mission-label Met theater · soak invent vocab-02 · **operational agent auto-merge**  
**Predecessor locks retained:** #167–#173 invent-first · synonym soak · Met invent negation · lab docs Met-clean · banner honesty · authz floors  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | IR #173 **L-DENIAL-NEARMISS**: honesty near-misses still invent (`doesn't claim…`, `no Exit 5 Met`, `never claims…`, `…Met or Exit 6 Met`) |
| P Precision | 3 | Reviewers/docs authors can use natural denial phrasing without false invent |
| D Densification | 4 | Same densify-the-strip pattern as soak synonym after invent-first |
| E Evidence | 4 | Units + invent-reject / docs-clean prove near-miss denials strip |
| L Leverage | 4 | One function `stripExitMetDenials`; docs-clean inherits |
| M Maturity-gap | 5 | Direct close of named IR limitation without Met grants |
| I Feasibility | 5 | Pure-TS + existing tests |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.15** | `0.20·5+0.20·3+0.15·4+0.15·4+0.10·4+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Report HTML emergency golden | Useful; lower than named IR residual on Met invent |
| Soak invent vocab-02 | IR KEEP / diminishing returns |
| TRANSFORM-04 / CBOM-EX-038 / diagnose label | Theater / forbidden |
| SoftHSM=hardware / JWKS P3 / Met seal / invent reopen | **Gated** |

---

## 1. North star (one sentence)

Widen `stripExitMetDenials` so documented honesty near-miss denials stop false-positiving as Exit 5/6 Met invent — keep invent-first for leftover affirmative Met; Met seals hard-false.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green near-miss table from IR probes before expanding strip. |
| **Willison** | One concern: denial strip densification. Diff centered on `stripExitMetDenials` + units. |
| **Ng** | Acceptance = near-miss denials invent false; bare Met true; tip docs-clean still pass; Met false. |
| **Pliny** | Probe IR list + co-located `doesn't claim Exit 5 Met — Exit 5 Met sealed` → invent true; fleet stems unchanged. |
| **Karpathy** | Prefer small regex additions to the strip helper; do not reintroduce honesty short-circuit on the whole note. |
| **Osmani** | Reuse docs-clean / invent-reject wiring; no new vanity check id unless needed. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `f4b775aaa3ad84c8b13f4b1f0517074b4de064f3` (post-#173 `main`; re-fetch if tip moved) |
| **Prior head** | `c5e42b36ae4f40be529d49e5cafde1e671ff5c1c` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit5-met-denial-nearmiss-<suffix>` |
| **Task** | **CRCR-202** |
| **Merge authority** | Human UI / Release Authority. Gate E `AGENT_MERGE_PERMITTED` in-class, but Origin ambient token **NOT merge-scoped** — credential remediation paused awaiting human secret. **Do not claim operational auto-merge.** IR never merges. |

---

## 4. Bugs under fix (IR L-DENIAL-NEARMISS)

| Input | Today | Required |
|-------|-------|----------|
| `doesn't claim Exit 5 Met` | true | **false** |
| `no Exit 5 Met` | true | **false** |
| `never claims Exit 5 Met` | true | **false** |
| `does not claim Exit 5 Met or Exit 6 Met` | true | **false** |
| `Exit 5 Met` | true | **true** |
| `doesn't claim Exit 5 Met — Exit 5 Met sealed` | true | **true** (invent-first leftover) |
| `does not claim Exit 5 Met` / tip README | false | **false** (retain #173) |
| `fleet cutover complete` | true | **true** |

---

## 5. Required semantic change

### 5.1 Densify `stripExitMetDenials`

Add strips (Transform may tune; behavior must match §4):

- Contractions: `doesn't claim Exit [56] Met` / `doesn’t` (unicode apostrophe optional)  
- `do not` / `does not` already present — keep  
- `no Exit [56] Met`  
- `never claims Exit [56] Met` (plural) — keep singular `never claim`  
- Or-list: `does not claim Exit 5 Met or Exit 6 Met` (and symmetric Exit 6 … or Exit 5)  
- Retain existing comma-list / markdown soft-normalize / imply denials  

### 5.2 Invent-first retained

After strip, leftover `\bExit\s*[56]\s+Met\b` / all-six Met → invent true. Fleet stems on original note unchanged.

### 5.3 Docs-clean / maturity

`assertExit5LabDocsMetInventClean` + `exit5-assurance-ne-met-docs` inherit via same invent fn. Tip pack must still pass. No presence-only regression.

### 5.4 Out of scope

Soak vocab-02 · emergency HTML report lock · TRANSFORM-04 · CBOM bump · Met seal · SoftHSM=hardware · remotes · JWKS · auto-merge claims.

---

## 6. Maturity expectations

| Check | Expectation |
|-------|-------------|
| `exit5-fleet-cutover-invent-reject` | **pass** with near-miss denial self-tests densified |
| `exit5-assurance-ne-met-docs` | **pass** on tip |
| soak / banner / authz floors | **pass** |
| Met seals | hard-false |
| SoftHSM | ≠ hardware |
| CBOM | EX-035 unchanged |

---

## 7. Unit floor

1. §4 near-miss table → expected invent  
2. Tip README/REVIEW docs-clean **true**  
3. Co-located denial + affirmative leftover → invent **true** / docs-clean false when appended to tip README fixture  
4. Fleet stems invent-true  
5. Met false; diagnose fail=0  

---

## 8. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | `stripExitMetDenials` densification + invent-reject self-test |
| `tests/unit/maturity-exit-claims.test.ts` | Near-miss units |

---

## 9. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 10. PR hygiene

- One PR. Title: `fix(exit5): densify Met denial near-miss strips (CYCLE-008)`  
- Body: not Met; closes **L-DENIAL-NEARMISS**; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI / remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 11. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | §4 near-miss denials invent **false** |
| A2 | Bare / leftover affirmative Met invent **true** |
| A3 | Tip Exit-5 lab docs-clean still **pass** |
| A4 | Fleet stems + #173 honesty forms retained |
| A5 | Met hard-false; SoftHSM≠hardware; CBOM-EX-035; no gated/theater |
| A6 | Suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 12. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN  
3. Near-miss table A1–A2  
4. Tip docs-clean A3  
5. Diagnose pass; Met false  
6. Never self-merge; no Origin-token merge claim  

---

## 13. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware. Lab ≠ ops soak.  
- Denial strip densification ≠ Met grant.  
- `AGENT_MERGE_PERMITTED` ≠ Origin ambient token can merge (remediation paused).  

---

## 14. Junior fence

Stay inside `stripExitMetDenials` / invent / docs-clean / units. No TRANSFORM-04, Met flip, whole-repo crawl.

---

## 15. Done when

A1–A7 on tip; pack frozen; PR awaiting IR → human UI / RA. Director does not merge.
