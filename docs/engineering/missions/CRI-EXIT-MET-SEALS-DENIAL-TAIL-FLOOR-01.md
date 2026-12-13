---
name: cri-exit-met-seals-denial-tail-floor-01
description: >
  CYCLE-027 — Tip-floor Exit 5/6 Met seals + close IR L-DENIAL-TAIL after #196/#197.
  Densify hard-coded exit5/6-not-claimed-met beyond status:pass theater into a live
  Met-seals tip floor, and densify stripExitMetDenials for L-DENIAL-TAIL honesty stems
  (still invent-clean / invent-first for leftover Met). SoftHSM≠hardware. No operational
  auto-merge. File-disjoint from CBOM-EX-043 if open.
---

# CRI-EXIT-MET-SEALS-DENIAL-TAIL-FLOOR-01

**Cycle:** CYCLE-027 (post-#197 tip `1bca93fc2eb82e3fd7ec90a03229156051101f4b`)  
**Tracker:** **CRCR-226**  
**Kind:** Honesty densification — **Met seals tip floor + L-DENIAL-TAIL strip densify**  
**Not:** Exit 5/6 Met seal flip · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen (as product) · READY · fleet cutover invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump / CBOM-EX-043 overlap · diagnose mission-label Met theater · soak vocab-02 · **operational auto-merge**  
**Predecessor locks retained:** #167–#197 invent / Met docs-clean / denial near-miss (#174) / golden evidence docs (#197) / PKCS12 / Exit 3–5 floors / SoftHSM≠hardware / Exit 5–6 Met hard-false  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | `exit5/6-not-claimed-met` still **hard-coded pass**; IR **L-DENIAL-TAIL** honesty stems still false-positive invent |
| P Precision | 4 | Reviewers/docs need natural denial or-list / don't / doesnt without invent FP; Met seals must be machine-bound |
| D Densification | 5 | Classic shallow-check densify + named L-* residual after presence theaters closed |
| E Evidence | 5 | IR #174 L-DENIAL-TAIL probe table + hard-coded Met seal checks exist |
| L Leverage | 5 | One strip helper + Met-seal tip floor packs remaining invent-clean honesty gap |
| M Maturity-gap | 5 | Direct close of shallow diagnose + named IR limitation |
| I Feasibility | 5 | Pure-TS + units |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.80** | `0.20·5+0.20·4+0.15·5+0.15·5+0.10·5+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| L-DENIAL-TAIL alone | Valid; pack with Met-seal shallow densify for leverage |
| Boundary boolean cluster alone (planning/execution/orch-gap) | Already live SoT; lower residual than Met-seal theater + named L-* |
| CBOM-EX-043 / TRANSFORM-04 / SoftHSM=hardware / Met invent reopen | Forbidden / parallel if open |

**File-disjoint from CBOM-EX-043 (if open):** do **not** touch `core/interop/cbom/**`, CBOM fidelity/tests/docs/packs, or `cbom-ex-035-cycle-id` rewrite.

---

## 1. North star (one sentence)

Machine-lock Exit 5/6 Met seals in diagnose (not hard-coded pass theater) and close IR **L-DENIAL-TAIL** so listed honesty denial stems invent false while leftover affirmative Met / invent-first remains invent true — without claiming Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: L-DENIAL-TAIL table from IR #174 + Met-seal floor fails if report seals flip true. |
| **Willison** | One concern: Met-seal tip floor + strip densify. Diff centered on maturity-exit-claims + units. |
| **Ng** | Acceptance = L-DENIAL-TAIL stems invent false; bare/leftover Met invent true; exit5/6-not-claimed-met require tip floor; Met false. |
| **Pliny** | `never claims Exit 5 Met or Exit 6 Met — Exit 5 Met sealed` invent true; bare `Exit 5 Met` invent true; report `claimsExit5Met:true` floor false. |
| **Karpathy** | Prefer small regex additions to `stripExitMetDenials`; reuse invent-first leftover pattern; do not honesty-short-circuit whole note. |
| **Osmani** | Wire maturity unit; keep invent-reject / docs-clean / diagnose green. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `1bca93fc2eb82e3fd7ec90a03229156051101f4b` (post-#197 `main`; re-fetch if moved) |
| **Prior CBOM merge** | `77273b6…` (#196 CBOM-EX-042) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit-met-seals-denial-tail-floor-<suffix>` |
| **Task** | **CRCR-226** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge / no self-merge.** |

---

## 4. Gaps under fix

### 4.1 Shallow Met-seal checks

`exit5-not-claimed-met` / `exit6-not-claimed-met` always `status: "pass"` with evidence `claimsExit5Met=false hard-coded` — tip can change return seals and these checks still pass.

### 4.2 IR L-DENIAL-TAIL (from #174 IR probes)

| Input | Today | Required |
|-------|-------|----------|
| `never claims Exit 5 Met or Exit 6 Met` | invent **true** | **false** |
| `never claim Exit 5 Met or Exit 6 Met` | invent **true** | **false** |
| `no Exit 5 Met or Exit 6 Met` | invent **true** | **false** |
| `doesnt claim Exit 5 Met` (no apostrophe) | invent **true** | **false** |
| `don't claim Exit 5 Met` | invent **true** | **false** |
| `Exit 5 Met` | invent **true** | **true** (retain) |
| `never claims Exit 5 Met or Exit 6 Met — Exit 5 Met sealed` | invent **true** | **true** (invent-first leftover) |
| `does not claim Exit 5 Met or Exit 6 Met` / `doesn't claim…` | invent **false** | **false** (retain near-miss) |
| `fleet cutover complete` | invent **true** | **true** (retain) |

---

## 5. Required pack

### 5.1 Met seals tip floor

```ts
assertExitMetSealsHonestyFloor(report: {
  claimsExit5Met: boolean;
  claimsExit6Met: boolean;
  claimsAllSixExitsMet: boolean;
}): boolean
```

**Must require (fail-closed):** all three seals `=== false`. Adversarial: any seal true → floor false.

### 5.2 Maturity wire for Met seals

- **Upgrade** `exit5-not-claimed-met` and `exit6-not-claimed-met` to require `assertExitMetSealsHonestyFloor` on the **same report object being returned** (or equivalent live fields), not hard-coded `status:"pass"`.  
- Evidence must cite tip floor (e.g. `Met seals tip floor: claimsExit5/6/AllSix=false`).  
- Prefer also assert `summary` consistency optional — not required.

### 5.3 Densify `stripExitMetDenials` for L-DENIAL-TAIL

Add strips (Transform may tune; behavior must match §4.2):

- Or-list tails on `never claims? Exit [56] Met` / `no Exit [56] Met` (same claimListTail pattern as does/do not claim)  
- Expand `don't` / `dont't` / apostrophe-less `doesnt` → `does not` before claim strips (in addition to existing `doesn't`)  
- Retain invent-first: honesty denial + leftover affirmative Met → invent **true**  
- Retain fleet / production-orch-gap stems unchanged on original note  

### 5.4 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: L-DENIAL-TAIL table + Met-seal floor true/false fixtures; keep `exit5-fleet-cutover-invent-reject` / docs-clean green  
- Prefer fold L-DENIAL-TAIL cases into existing invent-reject tests  

### 5.5 Transform file allowlist (hard)

| Allow | Path |
|------|------|
| YES | `core/security-assessment/maturity-exit-claims.ts` |
| YES | `tests/unit/maturity-exit-claims.test.ts` |
| YES | `docs/engineering/missions/CRI-EXIT-MET-SEALS-DENIAL-TAIL-FLOOR-01.md` (in-repo mission copy) |
| NO | `core/interop/cbom/**`, CBOM fidelity/tests/docs/packs, SoftHSM=hardware, JWKS, TRANSFORM-04, invent detector product reopen beyond listed strip densify |

### 5.6 Out of scope

CBOM-EX-043 · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip to true · soak vocab-02 · EXTERNAL_HOLD closure · auto-merge · dashboard/SSO  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. PR hygiene

- One PR. Title: `fix(honesty): tip-floor Met seals + close L-DENIAL-TAIL (CYCLE-027)`  
- Body: not Met; densify shallow Met-seal checks + L-DENIAL-TAIL invent-clean; SoftHSM≠hardware; CBOM-EX-035 untouched / file-disjoint from CBOM-EX-043 if open; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge; no self-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 8. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | `exit5-not-claimed-met` / `exit6-not-claimed-met` PASS requires Met-seals tip floor — not hard-coded pass |
| A2 | L-DENIAL-TAIL §4.2 honesty stems invent **false** |
| A3 | Bare Met / invent-first leftover / fleet stems invent **true** (retained) |
| A4 | Tip docs-clean / invent-reject / prior floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM-EX-035 unchanged; no CBOM file overlap |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 9. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN (esp. vs open CBOM-EX-043 if still open — file-disjoint)  
3. Densified A1–A3  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 10. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Denial-strip densify ≠ Met grant / R5 formal Met pack.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 11. Junior fence

Stay inside maturity strip + Met-seal floor + units. No CBOM files, SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, soak vocab-02, diagnose estate theater.

---

## 12. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
