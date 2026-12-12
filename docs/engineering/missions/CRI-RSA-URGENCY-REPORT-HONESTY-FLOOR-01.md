---
name: cri-rsa-urgency-report-honesty-floor-01
description: >
  CYCLE-010 — Promote RSA-urgency foundation report honesty into the maturity
  tip floor after #175. Close L-UNIT-ONLY: diagnose must pin report honesty
  for baseline/elevated/emergency, not unit tests alone. Not Met. No auto-merge.
---

# CRI-RSA-URGENCY-REPORT-HONESTY-FLOOR-01

**Cycle:** CYCLE-010 (post-#175 tip `1d027d88b95a14d26818e90957fb4f7c04f33a48`)  
**Kind:** Honesty densification — RSA-urgency **report** tip floor in maturity verifier  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS · JWKS P3 · invent reopen · READY · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer again) · **operational auto-merge**  
**Predecessor locks retained:** #167–#175 invent / Met docs-clean / banner constants / emergency+elevated report **units** / authz floors  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 4 | Emergency/elevated report honesty exists only in vitest (**L-UNIT-ONLY**); diagnose can stay green if those tests are deleted |
| P Precision | 4 | Tip floor survives as named maturity evidence for operators/reviewers |
| D Densification | 4 | Closes #175 IR **L-UNIT-ONLY**; elevates unit locks into tip infrastructure |
| E Evidence | 5 | New/ densified maturity check id in diagnose |
| L Leverage | 4 | Pure predicate over live banners + synthetic report fragments (no estate discovery required) |
| M Maturity-gap | 5 | Direct close of named post-#175 limitation |
| I Feasibility | 5 | Known maturity + reporting chrome patterns |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.35** | `0.20·4+0.20·4+0.15·4+0.15·5+0.10·4+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| **L-DENIAL-TAIL** strip densify | Fail-closed invent by design; strip micro-loop after #173/#174 |
| Soak invent vocab-02 | KEEP |
| TRANSFORM-04 / CBOM-EX-038 / diagnose label | Theater / forbidden |
| SoftHSM=hardware / JWKS P3 / Met / invent reopen | **Holds** |

---

## 1. North star (one sentence)

Machine-lock foundation report honesty for **baseline, elevated, and emergency** inside the maturity verifier (diagnose tip floor), using live `RISK_POSTURE_BANNERS` and synthetic report fragments — closing **L-UNIT-ONLY** without Met seals.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Prove diagnose fails if emergency banner honesty is stripped from a synthetic HTML fragment. |
| **Willison** | One concern: maturity tip floor for report honesty. Pure functions; no full discovery in diagnose. |
| **Ng** | Acceptance = new/densified check PASS on tip; fixture invent fails assert; Met false. |
| **Pliny** | All three postures; soak synonym invent in fragment → fail; Exit Met invent → fail; live SoT → pass. |
| **Karpathy** | Synthetic fragment ≈ report chrome (`Posture is operator-selected`, escaped banner, csv `# postureBanner:`) — do not reimplement the whole HTML renderer. |
| **Osmani** | Prefer one check id e.g. `rsa-urgency-report-honesty-floor`; keep `rsa-urgency-banner-honesty` or fold carefully without losing coverage. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `1d027d88b95a14d26818e90957fb4f7c04f33a48` (post-#175 `main`; re-fetch if moved) |
| **Prior head** | `ebfaede42f2da8c836dabedb8b7577e0322d2166` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/rsa-urgency-report-honesty-floor-<suffix>` |
| **Task** | **CRCR-204** |
| **Merge authority** | Human UI / Release Authority. Origin ambient token **NOT merge-scoped** — remint paused. **No operational auto-merge claim.** |

---

## 4. Gap under fix

IR #175 **L-UNIT-ONLY**: emergency report honesty locked only in `tests/unit/rsa-urgency-posture.test.ts`. Maturity still only pins banner **constants** via `rsa-urgency-banner-honesty`. Deleting/skipping the unit test would leave diagnose green without report-path honesty.

---

## 5. Required pack

### 5.1 Pure predicate(s)

Add something equivalent to:

```ts
assertRsaUrgencyReportRenderHonesty(input: {
  posture: "baseline" | "elevated" | "emergency";
  postureBanner: string;
  html: string;
  csv?: string;
}): boolean
```

**Must require:**

1. `assertRsaUrgencyBannerHonesty` still true for live banners map (or per-banner subset).  
2. `html` contains escaped/live `postureBanner` text (or critical honesty substrings: operator-selected + not-a-claim / cryptographic proof; emergency also independently).  
3. `html` contains the report chrome phrase `Posture is operator-selected` (matches `discovery-report.ts`).  
4. `claimsOpsSoakCompleteInvent(html) === false`  
5. `claimsFleetCutoverOrExit5MetInvent(html) === false`  
6. No affirmative `\bRSA-2048 is classically broken\b` without the living not-a-claim language already required.  
7. If `csv` provided: `# postureBanner:` line present and invent-clean / honesty substrings for that posture.  

### 5.2 Synthetic fragments in diagnose (no estate I/O)

For each posture, build minimal HTML/CSV strings from live `RISK_POSTURE_BANNERS[posture]` mirroring report chrome (banner section + csv banner line). Assert predicate true for all three.

**Do not** call `discoverCryptoEstate` inside diagnose.

### 5.3 Maturity check id

- Prefer new: `rsa-urgency-report-honesty-floor` (exit: cross), **or** densify `rsa-urgency-banner-honesty` evidence to include report-floor — if densifying, keep clear evidence string that report floor is covered.  
- Retain prior invent/docs-clean/authz checks.

### 5.4 Units

1. Live SoT synthetic fragments → assert true for all postures.  
2. Emergency fragment missing independently → false.  
3. Fragment with `ops soak is complete` → false.  
4. Fragment with bare `Exit 5 Met` → false.  
5. Existing emergency/elevated **integration** report tests retained.  
6. Met seals false; diagnose fail=0.

### 5.5 Out of scope

L-DENIAL-TAIL · soak vocab-02 · TRANSFORM-04 · CBOM bump · Met flip · SoftHSM=hardware · remotes · JWKS · auto-merge claims · rewriting `discovery-report.ts` unless a real bug appears.

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/rsa-urgency-posture.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | Report-honesty predicate + maturity check + synthetic fragments |
| `tests/unit/maturity-exit-claims.test.ts` | Floor units |
| `tests/unit/rsa-urgency-posture.test.ts` | Only if sharing helpers |

---

## 8. PR hygiene

- One PR. Title: `fix(rsa-urgency): maturity tip floor for report honesty (CYCLE-010)`  
- Body: not Met; closes IR **L-UNIT-ONLY**; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI / remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Maturity/diagnose includes report-honesty floor covering baseline+elevated+emergency |
| A2 | Pure assert fails on soak invent / Exit Met invent / missing emergency independently |
| A3 | Live tip diagnose PASS; Met hard-false |
| A4 | Existing emergency+elevated report unit locks retained |
| A5 | SoftHSM≠hardware; CBOM-EX-035; no gated/theater; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 10. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN  
3. Diagnose check evidence names report floor (A1)  
4. Adversarial fixtures A2  
5. Never self-merge; no Origin-token merge claim  

---

## 11. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware. Lab ≠ ops soak.  
- Report tip floor ≠ classical RSA break.  
- Ambient Origin token cannot merge (remint paused).  

---

## 12. Junior fence

Stay inside maturity predicates + rsa-urgency/report units. No Met-strip work, Met flip, TRANSFORM-04, remotes, JWKS.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting IR → human UI / RA. Director does not merge.
