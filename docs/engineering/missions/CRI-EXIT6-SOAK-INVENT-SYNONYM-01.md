---
name: cri-exit6-soak-invent-synonym-01
description: >
  CYCLE-005 — Densify Exit-6 ops-soak invent detector for near-miss synonyms
  after #170 invent-first fix. Catch "soak is complete" / "soak completed" /
  hyphenated ops-soak-complete. Not Met. Not TRANSFORM-04.
---

# CRI-EXIT6-SOAK-INVENT-SYNONYM-01

**Cycle:** CYCLE-005 (post-#170 tip `f1ff4e0e00c1a8de8608505f76d547e6a16de88c`)  
**Kind:** Honesty densification — invent vocab near-miss closure (Exit 6 language surface)  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS · JWKS P3 · invent-as-product · READY · A/B merge · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM cycle bump · diagnose mission-label Met theater · whole-`docs/` crawl · emergency banner SoT rewrite (defer **L-BANNER-EMERGENCY**)  
**Predecessor locks retained:** #167–#170 lab cadence · CLI authz · invent-first fail-closed · docs-clean · banner floor · DRY lab≠ops helpers  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Tip invent regex requires exact `soak complete`; near-miss invent (`ops soak is complete`, `ops soak completed`, `ops-soak-complete`) returns **false** — fail-open |
| P Precision | 3 | Operators/reviewers get broader invent rejection without Met theater |
| D Densification | 4 | Mirrors established cloud-kms vocab near-miss densification pattern on Exit-6 soak surface |
| E Evidence | 4 | Maturity invent-reject self-test + units prove synonyms trip |
| L Leverage | 4 | One pure function; docs-clean + invent-reject consumers inherit |
| M Maturity-gap | 5 | Closes post-#170 residual invent holes; invent-first stays |
| I Feasibility | 5 | Pure-TS + existing test surface |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.15** | `0.20·5+0.20·3+0.15·4+0.15·4+0.10·4+0.10·5+0.05·5+0.05·5` |

**Rejected siblings this cycle:** L-BANNER-EMERGENCY alone · whole-docs invent crawl · TRANSFORM-04 · CBOM-EX-038 · diagnose `mission=` rename · Met flip · SoftHSM=hardware · remotes.

---

## 1. North star (one sentence)

Widen `claimsOpsSoakCompleteInvent` so near-miss ops/operational soak-complete invent cannot slip past the exact `soak complete` token — keep invent-first semantics, Met hard-false, and #167–#170 floors.

---

## 2. Persona distillation (execute at this bar)

| Voice | Instruction for Transform |
|-------|---------------------------|
| **Mollick** | Ship a red→green unit table: each synonym false today → true after; honesty-only still false. |
| **Willison** | One atomic concern: invent vocab. Diff centered on the pure discriminator + tests. |
| **Ng** | Acceptance measurable: invent-reject diagnose PASS; Met seals false; synonym units green. |
| **Pliny** | Adversarial matrix: `is complete` · `completed` · hyphenated · mixed case · co-located with lab≠ops honesty · honesty alone · provider “soak complete” without ops prefix (must stay **false**). |
| **Karpathy** | Prefer one clear regex (or small alternation) over a pile of special cases. Do not reintroduce honesty short-circuit. |
| **Osmani** | Reuse invent-first + docs-clean wiring; do not fork a second detector. Keep DRY lab≠ops helpers untouched unless a test import needs them. |

---

## 3. Baseline freeze (Transform must record)

| Field | Value |
|-------|-------|
| **Baseline SHA** | Tip of `origin/main` at start = post-#170 merge `f1ff4e0e00c1a8de8608505f76d547e6a16de88c` (re-fetch; if tip moved, use current `origin/main` and say so) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit6-soak-invent-synonym-<suffix>` matching agent branch policy |
| **Task** | Coordinator tracker key if present (e.g. CRCR-197) |

---

## 4. Bug under fix (cite exactly)

Current tip (`maturity-exit-claims.ts`):

```ts
export function claimsOpsSoakCompleteInvent(note: string): boolean {
  return /\b(?:ops|operational|org\s+ops|org\s+operational)\s+soak\s+complete\b/i.test(
    note,
  );
}
```

**Director probe (must become units) — all return false today:**

| Input | Today | Required |
|-------|-------|----------|
| `ops soak is complete` | false | **true** |
| `ops soak completed` | false | **true** |
| `operational soak completed` | false | **true** |
| `org ops soak is complete` | false | **true** |
| `ops-soak-complete` | false | **true** |
| `ops-soak-completed` | false | **true** |
| `lab reassess cadence ≠ org operational soak` | false | **false** (honesty) |
| honesty + `ops soak is complete` | false | **true** (invent-first) |
| `until registration + soak complete` (no ops prefix) | false | **false** (not ops invent) |

Exact `ops soak complete` / co-located honesty+`ops soak complete` must remain **true** (#170 locks).

---

## 5. Required semantic change

### 5.1 Synonym-aware invent regex (invent-first retained)

Expand the discriminator so the soak-complete **stem** accepts near-miss forms while still requiring an ops/operational/org-ops prefix.

**Acceptable shape (Transform may tune; behavior must match the table in §4):**

```ts
export function claimsOpsSoakCompleteInvent(note: string): boolean {
  // Invent-first. No honesty short-circuit.
  // Prefix: ops | operational | org ops | org operational
  // Stem: soak complete | soak is complete | soak completed
  //        OR hyphenated ops-soak-complete(d)
  return (
    /\b(?:ops|operational|org\s+ops|org\s+operational)\s+soak(?:\s+is)?\s+complete(?:d)?\b/i.test(
      note,
    ) ||
    /\bops-soak-complete(?:d)?\b/i.test(note) ||
    /\boperational-soak-complete(?:d)?\b/i.test(note) ||
    /\borg-ops-soak-complete(?:d)?\b/i.test(note)
  );
}
```

**Do not** reintroduce a file-level honesty short-circuit.  
**Do not** match bare `soak complete` without an ops/operational/org-ops cue (avoids false-positive on provider registration soak language).

### 5.2 Wire-through (no second detector)

- `exit6-ops-soak-invent-reject` self-test must include ≥3 synonym positives + honesty-alone false + co-located invent-first true.  
- `assertExit6OpsSoakDocsClean` continues to call the same function (synonyms inherit).  
- Retain #169/#170 floors: helper present · docs-clean · banner honesty · invent-first co-located exact phrase.

### 5.3 Out of scope this PR

- Emergency banner SoT copy / **L-BANNER-EMERGENCY** (defer)  
- Expanding docs invent crawl beyond Exit-5 lab pack  
- CBOM cycle bump · Met seals · SoftHSM=hardware · remotes · theater paths  

---

## 6. Maturity check expectations

| Check id | Expectation after tip |
|----------|----------------------|
| `exit6-ops-soak-invent-reject` | **pass** with synonym self-tests included |
| `exit6-ops-soak-docs-clean` | **pass** on tip lab pack |
| `exit6-lab-cadence-ne-ops-soak` | **pass** |
| #169 floor ids | `authz-cli-mutate-helper-present` · `rsa-urgency-banner-honesty` **pass** |
| Met seals | `claimsExit5Met=false` · `claimsExit6Met=false` · `claimsAllSixExitsMet=false` |
| SoftHSM | `exit6-softhsm-ne-hardware` **pass** |
| CBOM | `cbom-ex-035-cycle-id` **pass** — **do not bump** |
| Diagnose `mission=` | Keep current non-Met label; **do not** rename to imply Met |

**New check id:** optional. Prefer densifying invent-reject self-test + units over vanity ids. If added, name `exit6-soak-invent-synonym` — still **not** Met.

---

## 7. Unit floor (must ship)

In `tests/unit/maturity-exit-claims.test.ts` (extend existing invent describe):

1. Synonym table from §4 → invent === expected  
2. Exact `ops soak complete` still true  
3. Co-located honesty + synonym invent → true  
4. Docs-clean fails when README = honesty + synonym invent  
5. Retain Met false + prior floor asserts (`summary.fail === 0` where already asserted)

Update Exit-5 lab orch invent fixtures **only if** they hard-code the old regex shape.

---

## 8. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | Synonym-aware invent regex + invent-reject self-test densification |
| `tests/unit/maturity-exit-claims.test.ts` | Synonym + invent-first units |
| `tests/unit/exit5-lab-orch/*` | Only if fixtures need alignment |

**Do not touch:** SSO/K8s/dashboard/helm · SoftHSM=hardware claims · remotes · JWKS live · CBOM cycle id · `RISK_POSTURE_BANNERS` emergency copy (defer) · Met return literals to true.

---

## 9. Commands (Transform + IR)

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

All green. Diagnose fail=0; Met seals hard-false.

---

## 10. PR hygiene

- **One PR**, one concern.  
- Title: `fix(exit6): densify soak invent synonym detection (CYCLE-005)`  
- Body must state: **not** Exit 5/6 Met; densifies invent near-miss vocab after #170; SoftHSM≠hardware; CBOM-EX-035 unchanged; **L-BANNER-EMERGENCY** deferred.  
- Body ends **Awaiting Coordinator IR** (no self-VERIFIED).  
- Theater path ∩ {sso,k8s,dashboard,helm} = ∅.

---

## 11. Acceptance criteria (IR map)

| # | Criterion |
|---|-----------|
| A1 | Synonym inputs in §4 match Required column |
| A2 | Exact `ops soak complete` + #170 co-located honesty invent still true |
| A3 | Bare / non-ops `soak complete` (provider-style) stays false |
| A4 | invent-reject + docs-clean PASS on tip; Met hard-false |
| A5 | No honesty short-circuit reintroduced |
| A6 | SoftHSM≠hardware; CBOM-EX-035; no gated/theater |
| A7 | Listed vitest suites + diagnose + tsc green |
| A8 | One PR; no self-merge; no Met |

---

## 12. IR Appendix B (challenge checklist)

1. Tip SHA MATCH freeze/pack/PR  
2. Dry-merge CLEAN vs `main`  
3. Synonym unit table proves A1  
4. Non-ops `soak complete` stays non-invent (A3)  
5. Tip diagnose invent-reject + docs-clean PASS; Met false  
6. No file-level honesty short-circuit  
7. Never self-merge  

---

## 13. Non-claims (print in PR + pack)

- This does **not** seal Exit 5 or Exit 6 Met.  
- SoftHSM ≠ hardware HSM.  
- Lab cadence ≠ org ops soak.  
- Wider invent detection densifies honesty; it is not ops soak complete.  
- No remotes, live TLS, JWKS P3, SSO, K8s, dashboard, or fleet cutover.

---

## 14. Junior fence

Stay inside maturity predicates + unit/Exit-5 lab orch tests. Do not open whole-repo docs crawls, Met flips, emergency banner SoT rewrites, or TRANSFORM-04 scaffolding.

---

## 15. Done when

Transform tip satisfies A1–A8; pack frozen; PR open awaiting Coordinator IR handoff to Independent Reviewer. Director does not merge.
