---
name: cri-exit6-soak-invent-failclosed-01
description: >
  CYCLE-004 — Fail-close Exit-6 soak invent discriminator after #169.
  Close L-INVENT-SHORTCIRCUIT: invent phrases must win over co-located
  lab≠ops honesty. DRY shared lab≠ops helpers. Not Met. Not TRANSFORM-04.
---

# CRI-EXIT6-SOAK-INVENT-FAILCLOSED-01

**Cycle:** CYCLE-004 (post-#169 tip `eba6024469d1fc3538adb5a265248ed2c45081d6`)  
**Kind:** Honesty densification / fail-closed residual close (Exit 5–6 language surface)  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS · JWKS P3 · invent-as-product · READY · A/B merge · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM cycle bump · diagnose mission-label Met theater  
**Predecessor locks retained:** #167 lab cadence + targets authz · #168 CLI exact-token + edges + soak invent · #169 helper / docs-clean / banner regression floor  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 20 | IR #169 **L-INVENT-SHORTCIRCUIT**: appending `ops soak complete` to a file that already contains lab≠ops honesty returns **false** invent — soak invent can hide behind honesty |
| P Precision | 18 | One pure-function + DRY helper blast; unit-provable |
| D Densification | 15 | Closes documented IR limitation; densifies #168 invent lock |
| E Evidence | 14 | Maturity check + unit prove co-located invent fails closed |
| L Leverage | 9 | Protects every future docs scan that reuses the discriminator |
| M Mergeability | 10 | Small pure-TS + tests; no product surface theater |
| I Independence | 5 | Self-contained in maturity predicates + Exit-5 lab pack tests |
| V Verifiability | 5 | Diagnose + vitest + invent fixtures |
| **Total** | **96** | Highest authorized residual on tip after #169 |

**Rejected siblings (do not do this cycle):** Met flip · SoftHSM=hardware · remotes · JWKS P3 · invent reopen as product · CBOM-EX-038 theater · diagnose `mission=` rename · emergency banner SoT copy rewrite alone · whole-`docs/` invent crawl (out of junior fence) · TRANSFORM-04.

---

## 1. North star (one sentence)

Make `claimsOpsSoakCompleteInvent` **fail-closed**: if invent soak-complete language is present, return **true** even when lab≠ops honesty appears in the same string; DRY lab≠ops helpers so docs-clean and the cadence check cannot diverge; keep Exit 5/6 Met hard-false.

---

## 2. Persona distillation (execute at this bar)

| Voice | Instruction for Transform |
|-------|---------------------------|
| **Mollick** | Prove the bug with a failing unit *before* the fix: honesty + invent co-located → invent must be true. Ship the proof in the PR. |
| **Willison** | One atomic concern: discriminator semantics. Diff should be readable in one screen for the predicate change. |
| **Ng** | Acceptance = measurable: new unit red→green; `exit6-ops-soak-invent-reject` still PASS; Met seals false; SoftHSM≠hardware. |
| **Pliny** | Adversarial: invent co-located with honesty; invent alone; honesty alone; Unicode `≠` vs `!=`; missing files; invent in REVIEW_MAP only. |
| **Karpathy** | Delete the file-level honesty short-circuit. Honesty lines do not contain `soak complete` — short-circuit was unnecessary and harmful. Prefer invent-first order. |
| **Osmani** | DRY: extract shared `hasLabCadenceNeOpsSoak*` helpers used by both `exit6-lab-cadence-ne-ops-soak` and `assertExit6OpsSoakDocsClean`. No duplicated regex drift (**L-DRY-REGEX**). |

---

## 3. Baseline freeze (Transform must record)

| Field | Value |
|-------|-------|
| **Baseline SHA** | Tip of `origin/main` at start = post-#169 merge `eba6024469d1fc3538adb5a265248ed2c45081d6` (re-fetch; if tip moved, use current `origin/main` and say so) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit6-soak-invent-failclosed-<suffix>` matching agent branch policy |
| **Task** | Coordinator-assigned tracker key if present |

---

## 4. Bug under fix (cite exactly)

Current tip (`maturity-exit-claims.ts`):

```ts
export function claimsOpsSoakCompleteInvent(note: string): boolean {
  if (/lab\s+(?:reassess\s+)?cadence\s*(?:≠|!=)\s*org\s+(?:operational\s+|ops\s+)?soak/i.test(note)) {
    return false; // ← FILE-LEVEL short-circuit (L-INVENT-SHORTCIRCUIT)
  }
  if (/\b(?:ops|operational|org\s+ops|org\s+operational)\s+soak\s+complete\b/i.test(note)) {
    return true;
  }
  return false;
}
```

**IR probe (must become a unit):** append `"ops soak complete"` to Exit-5 lab README that already contains lab≠ops honesty → today invent returns **false**; after fix invent returns **true**.

---

## 5. Required semantic change

### 5.1 Invent-first fail-closed

```ts
export function claimsOpsSoakCompleteInvent(note: string): boolean {
  // Invent wins. Honesty phrases do not contain "soak complete", so they
  // never false-positive this pattern on their own.
  if (
    /\b(?:ops|operational|org\s+ops|org\s+operational)\s+soak\s+complete\b/i.test(
      note,
    )
  ) {
    return true;
  }
  return false;
}
```

**Do not** reintroduce a file-level honesty short-circuit.  
**Optional comment** may note honesty lines are invent-clean by construction (no `soak complete`).

### 5.2 DRY lab≠ops helpers (close L-DRY-REGEX)

Extract pure helpers (names may vary; behavior must match):

- `hasLabCadenceNeOpsSoakBanner(text: string): boolean` — Unicode `≠` **or** `!=` form of lab reassess cadence ≠ org operational soak  
- `hasLabCadenceNeOpsSoakReviewLock(text: string): boolean` — check-id mention **or** short lab≠ops locks used in REVIEW_MAP  

Wire:

1. Inline maturity check `exit6-lab-cadence-ne-ops-soak` → use helpers (or shared regex constants)  
2. `assertExit6OpsSoakDocsClean` → use the **same** helpers  

### 5.3 Keep floor checks

Do **not** remove `#169` checks:

- `authz-cli-mutate-helper-present`  
- `exit6-ops-soak-docs-clean`  
- `rsa-urgency-banner-honesty`  

Docs-clean must still fail when invent is present **including** co-located invent+honesty.

### 5.4 Optional (non-blocking stretch)

If easy in the same PR: unit that `assertExit6OpsSoakDocsClean` returns **false** when README = honesty banner + `" … ops soak complete"`. Prefer this over emergency banner SoT copy changes.

---

## 6. Maturity check expectations

| Check id | Expectation after tip |
|----------|----------------------|
| `exit6-ops-soak-invent-reject` | Still **pass** on tip (lab pack invent-clean; invent fixtures still trip pure fn) |
| `exit6-ops-soak-docs-clean` | Still **pass** on tip; **fail** under co-located invent fixture in unit |
| `exit6-lab-cadence-ne-ops-soak` | Still **pass**; uses shared helper |
| Met seals | `claimsExit5Met=false` · `claimsExit6Met=false` · `claimsAllSixExitsMet=false` |
| SoftHSM | `exit6-softhsm-ne-hardware` **pass** |
| CBOM | `cbom-ex-035-cycle-id` **pass** — **do not bump** cycle |
| Diagnose `mission=` | Keep current non-Met label; **do not** rename to imply Met |

**New check id:** optional. Prefer densifying existing invent/docs-clean + units over adding a vanity check. If a new id is added, name it `exit6-soak-invent-failclosed` and assert invent-first semantics with fixtures — still **not** Met.

---

## 7. Unit floor (must ship)

In `tests/unit/maturity-exit-claims.test.ts` (or adjacent):

1. **Co-located invent:** string containing lab≠ops honesty **and** `ops soak complete` → `claimsOpsSoakCompleteInvent` === **true**  
2. **Honesty alone:** lab cadence ≠ org ops soak only → invent === **false**  
3. **Invent alone:** `org operational soak complete` → invent === **true**  
4. **Docs-clean fails on co-located invent:** `assertExit6OpsSoakDocsClean` with invent+honesty README → **false**  
5. **Retain #169 floor:** helper present · docs-clean tip pack · banner honesty · Met false · `summary.fail === 0`  

Update `tests/unit/exit5-lab-orch/` invent fixtures if they assumed honesty short-circuit (they should still expect invent=true for invent fixtures).

---

## 8. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | Invent-first discriminator; DRY helpers; wire cadence + docs-clean |
| `tests/unit/maturity-exit-claims.test.ts` | Co-located invent units + floor retention |
| `tests/unit/exit5-lab-orch/*` | Only if fixtures need invent-first alignment |
| In-repo skill mirror (optional) | Only if repo already mirrors mission skills |

**Do not touch:** SSO/K8s/dashboard/helm · SoftHSM=hardware claims · remotes · JWKS live · CBOM cycle id · production cutover · Met return literals to true.

---

## 9. Commands (Transform + IR)

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

All green. Diagnose summary fail=0; Met seals hard-false.

---

## 10. PR hygiene

- **One PR**, one concern.  
- Title: `fix(exit6): fail-close soak invent discriminator (CYCLE-004)`  
- Body must state: **not** Exit 5/6 Met; closes IR **L-INVENT-SHORTCIRCUIT** (+ **L-DRY-REGEX** if helpers extracted); SoftHSM≠hardware; CBOM-EX-035 unchanged.  
- Body ends **Awaiting Coordinator IR** (no self-VERIFIED).  
- Theater path ∩ {sso,k8s,dashboard,helm} = ∅.

---

## 11. Acceptance criteria (IR map)

| # | Criterion |
|---|-----------|
| A1 | `claimsOpsSoakCompleteInvent(honesty + "ops soak complete") === true` |
| A2 | Honesty-only invent === false; invent-only === true |
| A3 | `assertExit6OpsSoakDocsClean` fails on co-located invent fixture |
| A4 | Tip lab pack still invent-clean; docs-clean + invent-reject checks **pass** |
| A5 | Shared lab≠ops helpers used by cadence check **and** docs-clean (no divergent regex copies) |
| A6 | Met seals hard-false; SoftHSM≠hardware; CBOM-EX-035; no gated/theater |
| A7 | Listed vitest suites + diagnose + tsc green |
| A8 | One PR; no self-merge; no Met |

---

## 12. IR Appendix B (challenge checklist)

1. Tip SHA MATCH freeze/pack/PR  
2. Dry-merge CLEAN vs `main`  
3. Co-located invent unit proves invent=true (A1)  
4. Tip diagnose invent-reject + docs-clean PASS; Met false  
5. No file-level honesty short-circuit remaining in discriminator  
6. DRY helpers shared (spot-check one regex definition site)  
7. Never self-merge  

---

## 13. Non-claims (print in PR + pack)

- This does **not** seal Exit 5 or Exit 6 Met.  
- SoftHSM ≠ hardware HSM.  
- Lab cadence ≠ org ops soak.  
- Closing L-INVENT-SHORTCIRCUIT densifies honesty; it is not ops soak complete.  
- No remotes, live TLS, JWKS P3, SSO, K8s, dashboard, or fleet cutover.

---

## 14. Junior fence

Stay inside maturity predicates, unit tests, and Exit-5 lab orch tests. Do not open whole-repo docs crawls, Met flips, or TRANSFORM-04 scaffolding.

---

## 15. Done when

Transform tip satisfies A1–A8; pack frozen; PR open awaiting Coordinator IR handoff to Independent Reviewer. Director does not merge.
