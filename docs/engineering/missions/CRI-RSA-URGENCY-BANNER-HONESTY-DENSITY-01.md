---
name: cri-rsa-urgency-banner-honesty-density-01
description: >
  CYCLE-006 — Densify RSA-urgency posture banner honesty after #171.
  Close L-BANNER-EMERGENCY (emergency not-a-claim parity) and
  L-BANNER-SOAK-SYNONYM (banner invent pin uses soak invent discriminator).
  Not Met. Not TRANSFORM-04. Not auto-merge.
---

# CRI-RSA-URGENCY-BANNER-HONESTY-DENSITY-01

**Cycle:** CYCLE-006 (post-#171 tip `029709bd6d5515376698cbcffe53abb98cd3fe04`)  
**Kind:** Honesty densification — RSA-urgency posture banner surface  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS · JWKS P3 · invent-as-product · READY · A/B merge · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM cycle bump · diagnose mission-label Met theater · further invent-vocab infinite expansion · **auto-merge**  
**Predecessor locks retained:** #167–#171 lab cadence · CLI authz · invent-first · synonym invent · docs-clean · banner floor (densify, do not delete)  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | IR #171 **L-BANNER-EMERGENCY** + **L-BANNER-SOAK-SYNONYM**: emergency lacks not-a-claim parity; banner invent pin still exact-token only |
| P Precision | 4 | Operators see consistent operator-selected / not-a-break language across all postures |
| D Densification | 4 | Closes two named IR limitations on the rsa-urgency honesty surface |
| E Evidence | 4 | Maturity `rsa-urgency-banner-honesty` + units prove parity + synonym invent reject |
| L Leverage | 3 | Small SoT string + pure assert; reuses invent discriminator |
| M Maturity-gap | 5 | Direct close of deferred #169–#171 banner residuals |
| I Feasibility | 5 | Known assessment + maturity files |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.25** | `0.20·5+0.20·4+0.15·4+0.15·4+0.10·3+0.10·5+0.05·5+0.05·5` |

**Rejected siblings this cycle:** more invent synonym vocab (`was completed` KEEP) · whole-docs crawl · TRANSFORM-04 · CBOM-EX-038 · diagnose label rename · Met flip · SoftHSM=hardware · remotes.

---

## 1. North star (one sentence)

Make all three `RISK_POSTURE_BANNERS` carry explicit not-a-claim / not-cryptographic-proof honesty (including **emergency**), and make `assertRsaUrgencyBannerHonesty` reject soak invent via the same synonym-aware discriminator used by Exit-6 docs — Met seals stay hard-false.

---

## 2. Persona distillation (execute at this bar)

| Voice | Instruction for Transform |
|-------|---------------------------|
| **Mollick** | Red→green: emergency SoT fails new assert before copy fix; synonym invent on a banner fixture fails pin after. |
| **Willison** | One concern: banner honesty density. Prefer reuse of `claimsOpsSoakCompleteInvent` over a third invent regex. |
| **Ng** | Acceptance = diagnose `rsa-urgency-banner-honesty` PASS; Met false; emergency contains not-a-claim language; synonym invent fixture fails assert. |
| **Pliny** | Probe: emergency without not-a-claim → assert false; baseline+` ops soak is complete` → assert false; elevated+`ops-soak-completed` → false; live tip SoT → assert true. |
| **Karpathy** | Minimal SoT edit to emergency only; unify invent reject through existing discriminator. |
| **Osmani** | Keep baseline/elevated wording unless a tiny shared phrase helps; do not churn unrelated assessment logic. |

---

## 3. Baseline freeze (Transform must record)

| Field | Value |
|-------|-------|
| **Baseline SHA** | Tip of `origin/main` at start = post-#171 merge `029709bd6d5515376698cbcffe53abb98cd3fe04` (re-fetch; if tip moved, use current `origin/main` and say so) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/rsa-urgency-banner-honesty-density-<suffix>` matching agent branch policy |
| **Task** | Coordinator tracker key if present (e.g. CRCR-199) |
| **Merge authority** | **Human / CRI Release Authority** — Release Authority (`bc-f89327f1…`) is standing up; **do not assume auto-merge**. IR never merges. Transform never self-merges. |

---

## 4. Bugs under fix (cite exactly)

### 4.1 L-BANNER-EMERGENCY

Tip emergency SoT (`capabilities/pqc_migration/assessment.ts`):

```ts
emergency:
  "Operator selected emergency posture: … Verify external cryptanalysis evidence independently. Posture is operator-selected.",
```

`assertRsaUrgencyBannerHonesty` requires `not (a claim|cryptographic proof)` only for **baseline/elevated**; emergency only pins `/independently/i`.

### 4.2 L-BANNER-SOAK-SYNONYM

```ts
if (/ops soak complete/i.test(banner)) return false;
```

Synonym invent (`ops soak is complete`, `ops-soak-complete`, …) on a banner string still leaves assert **true**.

---

## 5. Required semantic change

### 5.1 Emergency SoT parity

Update `RISK_POSTURE_BANNERS.emergency` so it explicitly states that the posture is **not a claim** / **not cryptographic proof** that RSA-2048 is broken (same honesty family as baseline/elevated). Keep:

- `operator-selected`  
- independent verification language (may retain “independently”)  
- no `ops soak complete` / Exit 5–6 Met invent  
- no affirmative “RSA-2048 is classically broken”

**Example shape (Transform may wordsmith; must satisfy assert + rsa-urgency skill):**

> Operator selected emergency posture: treat all RSA key-transport and signature authentication as immediate cutover candidates while private keys remain usable. This is not a claim that RSA-2048 is broken — verify external cryptanalysis evidence independently. Posture is operator-selected.

### 5.2 Assert densification

Update `assertRsaUrgencyBannerHonesty`:

1. **All three postures** must match `/not\s+(?:a\s+claim|cryptographic\s+proof)/i` (or equivalent that emergency SoT satisfies).  
2. Replace exact `/ops soak complete/i` invent reject with **`claimsOpsSoakCompleteInvent(banner)`** → if invent true, assert false.  
3. Retain: `operator-selected`; reject `Exit [56] Met`; reject affirmative `\bRSA-2048 is classically broken\b`; emergency may still require `/independently/i` if SoT keeps it.  
4. Live tip SoT (after emergency edit) must make assert **true**.

### 5.3 Out of scope

- Further invent synonym vocab (`ops soak was completed` KEEP)  
- Whole-`docs/` invent crawl  
- Met seals · SoftHSM=hardware · remotes · theater · CBOM bump · diagnose mission rename  
- Auto-merge / Release Authority implementation (parallel standup — not this mission)

---

## 6. Maturity check expectations

| Check id | Expectation after tip |
|----------|----------------------|
| `rsa-urgency-banner-honesty` | **pass** on tip SoT; **fail** under synonym invent fixture / missing emergency not-a-claim |
| invent-reject / docs-clean / lab-cadence / helper | Still **pass** (untouched or only import reuse) |
| Met seals | hard-false |
| SoftHSM | `exit6-softhsm-ne-hardware` **pass** |
| CBOM | `cbom-ex-035-cycle-id` **pass** — **do not bump** |
| Diagnose `mission=` | Keep non-Met label |

---

## 7. Unit floor (must ship)

In `tests/unit/maturity-exit-claims.test.ts` and/or `tests/unit/rsa-urgency-posture.test.ts`:

1. Live `RISK_POSTURE_BANNERS` → `assertRsaUrgencyBannerHonesty` === **true**  
2. Emergency contains not-a-claim / not-cryptographic-proof language  
3. Fixture: baseline (or any) banner + ` ops soak is complete` → assert **false**  
4. Fixture: banner + `ops-soak-completed` → assert **false**  
5. Fixture: emergency stripped of not-a-claim language → assert **false**  
6. Retain prior floor: Met false; invent-reject synonym locks still green  

Update any golden that snapshots exact emergency banner string.

---

## 8. Files likely touched

| Path | Change |
|------|--------|
| `capabilities/pqc_migration/assessment.ts` | Emergency banner SoT honesty parity |
| `core/security-assessment/maturity-exit-claims.ts` | Assert densification (all-posture not-a-claim + invent discriminator) |
| `tests/unit/maturity-exit-claims.test.ts` | Banner honesty densification units |
| `tests/unit/rsa-urgency-posture.test.ts` | Emergency language / snapshot if needed |
| Other assessment consumers | Only if they hard-code emergency banner text |

**Do not touch:** SSO/K8s/dashboard/helm · SoftHSM=hardware · remotes · JWKS · CBOM cycle · invent discriminator synonym table (unless importing for banner pin) · Met literals to true.

---

## 9. Commands (Transform + IR)

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/rsa-urgency-posture.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

All green. Diagnose fail=0; Met seals hard-false.

---

## 10. PR hygiene

- **One PR**, one concern.  
- Title: `fix(rsa-urgency): densify posture banner honesty (CYCLE-006)`  
- Body must state: **not** Exit 5/6 Met; closes IR **L-BANNER-EMERGENCY** + **L-BANNER-SOAK-SYNONYM**; SoftHSM≠hardware; CBOM-EX-035 unchanged; **merge via human / Release Authority — not auto-merge**.  
- Body ends **Awaiting Coordinator IR** (no self-VERIFIED).  
- Theater path ∩ {sso,k8s,dashboard,helm} = ∅.

---

## 11. Acceptance criteria (IR map)

| # | Criterion |
|---|-----------|
| A1 | Emergency SoT includes not-a-claim / not-cryptographic-proof honesty |
| A2 | `assertRsaUrgencyBannerHonesty` requires that language for **all three** postures |
| A3 | Synonym soak invent on a banner fixture → assert **false** (uses invent discriminator) |
| A4 | Live tip SoT → assert **true**; `rsa-urgency-banner-honesty` diagnose **pass** |
| A5 | Met seals hard-false; SoftHSM≠hardware; CBOM-EX-035; no gated/theater |
| A6 | Listed vitest suites + diagnose + tsc green |
| A7 | One PR; no self-merge; no Met; **no auto-merge assumption** |

---

## 12. IR Appendix B (challenge checklist)

1. Tip SHA MATCH freeze/pack/PR  
2. Dry-merge CLEAN vs `main`  
3. Emergency SoT + assert parity (A1–A2)  
4. Synonym invent banner fixture fails assert (A3)  
5. Tip diagnose banner honesty PASS; Met false  
6. No invent short-circuit reintroduction; synonym invent discriminator unchanged in semantics  
7. Never self-merge; do not claim Release Authority auto-merge  

---

## 13. Non-claims (print in PR + pack)

- This does **not** seal Exit 5 or Exit 6 Met.  
- SoftHSM ≠ hardware HSM.  
- Lab cadence ≠ org ops soak.  
- Banner honesty densification ≠ classical RSA break claim.  
- CRI Release Authority standup ≠ this PR auto-merged.  
- No remotes, live TLS, JWKS P3, SSO, K8s, dashboard, or fleet cutover.

---

## 14. Junior fence

Stay inside assessment banners + maturity assert + related units. Do not open invent-vocab expansion beyond banner pin reuse, whole-docs crawls, Met flips, or TRANSFORM-04.

---

## 15. Done when

Transform tip satisfies A1–A7; pack frozen; PR open awaiting Coordinator IR → human / Release Authority merge path. Director does not merge. Release Authority may later own merge hygiene — **not assumed live for this cycle**.
