---
name: cri-rsa-urgency-report-floor-harden-01
description: >
  CYCLE-011 — Harden RSA-urgency report honesty tip floor after #176.
  Close L-CHROME-COINCIDENT (report-unique chrome) and bind live
  renderFoundationReport output to the same pure assert (L-SYNTHETIC-CHROME).
  Not Met. No operational auto-merge claim.
---

# CRI-RSA-URGENCY-REPORT-FLOOR-HARDEN-01

**Cycle:** CYCLE-011 (post-#176 tip `f2e1821565102eaa13689577eed3cf64f9d47406`)  
**Kind:** Honesty densification — harden report tip floor (chrome uniqueness + live render bind)  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS · JWKS P3 · invent reopen · READY · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · **operational auto-merge**  
**Predecessor locks retained:** #167–#176 invent / Met docs-clean / banner honesty / report honesty floor / emergency+elevated units  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 4 | Tip floor can pass with banner-only HTML today (**L-CHROME-COINCIDENT**); diagnose never sees live renderer (**L-SYNTHETIC-CHROME**) |
| P Precision | 3 | Reviewers get stronger tip-floor meaning without Met theater |
| D Densification | 4 | Closes two named #176 IR limitations on the surface just landed |
| E Evidence | 4 | Units bind live `renderFoundationReport` to the same assert diagnose uses |
| L Leverage | 4 | Reuses floor predicates; small chrome marker densify |
| M Maturity-gap | 5 | Direct close of L-CHROME-COINCIDENT + L-SYNTHETIC-CHROME |
| I Feasibility | 5 | Known report + maturity + posture tests |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.05** | `0.20·4+0.20·3+0.15·4+0.15·4+0.10·4+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| **L-DENIAL-TAIL** | Fail-closed invent; strip micro-loop after #173/#174 |
| Historical playbook maturity floor | Valid later; lower than hardening the floor just shipped |
| Soak vocab-02 / TRANSFORM-04 / diagnose label | KEEP / theater / forbidden |
| SoftHSM=hardware / JWKS / Met / invent reopen | **Holds** |

---

## 1. North star (one sentence)

Make the report-honesty tip floor require **discovery-report-unique chrome** (not satisfiable by banner SoT alone) and prove live `renderFoundationReport` output for baseline/elevated/emergency passes the same pure assert — closing **L-CHROME-COINCIDENT** and bridging **L-SYNTHETIC-CHROME**.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: banner-only HTML fails after harden; live emergency HTML still passes. |
| **Willison** | One concern: floor harden. Prefer chrome marker + live-bind units over diagnose estate I/O. |
| **Ng** | Acceptance = diagnose still PASS; coincident fixture fails; live render units green for 3 postures. |
| **Pliny** | Banner-only HTML; chrome-stripped; soak invent; live vs synthetic both feed same assert. |
| **Karpathy** | Use the exact report chrome phrase already in `discovery-report.ts`: `not cryptographic proof of a classical RSA break` (differs from banner “that RSA is broken”). |
| **Osmani** | Keep diagnose synthetic (no estate I/O); live bind lives in units sharing the pure assert. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `f2e1821565102eaa13689577eed3cf64f9d47406` (post-#176 `main`; re-fetch if moved) |
| **Prior head** | `3413bf2ec019272557c85b5a69278d8ff4d5d395` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/rsa-urgency-report-floor-harden-<suffix>` |
| **Task** | **CRCR-205** |
| **Merge authority** | Human UI / Release Authority. Origin ambient token **NOT merge-scoped** — remint paused. **No operational auto-merge claim.** |

---

## 4. Bugs under fix (cite IR #176)

### 4.1 L-CHROME-COINCIDENT

`assertRsaUrgencyReportRenderHonesty` requires `html.includes("Posture is operator-selected")`, which is already inside live banner SoT — banner-only HTML still passes.

### 4.2 L-SYNTHETIC-CHROME

Diagnose floor uses synthetic fragments only; never proves live `renderFoundationReport` against the pure assert (elevated/emergency units exist but are not wired through `assertRsaUrgencyReportRenderHonesty` for all three postures).

---

## 5. Required pack

### 5.1 Report-unique chrome (close L-CHROME-COINCIDENT)

Update `assertRsaUrgencyReportRenderHonesty` (and synthetic `buildRsaUrgencyReportHonestyFragments`) to require a chrome marker that **banner SoT alone does not contain**, matching `core/reporting/discovery-report.ts`:

- Required HTML chrome: `/not cryptographic proof of a classical RSA break/i`  
  (report line: “Posture is operator-selected — not cryptographic proof of a classical RSA break.”)  
- Keep existing invent / banner honesty / emergency independently / `# postureBanner:` csv locks.  
- **Fixture:** HTML = only `postureBanner` string → assert **false** after harden.  

Optional densify: also require a stable structural token from the report (e.g. `Risk posture banner` heading text) if present in renderer — not required if classical-RSA-break chrome phrase suffices.

### 5.2 Live render bind (bridge L-SYNTHETIC-CHROME)

In `tests/unit/rsa-urgency-posture.test.ts` and/or maturity unit:

For **baseline, elevated, emergency**:

1. Build foundation bundle (sample/estate as existing tests).  
2. `html = renderFoundationReport(bundle, "html")`; `csv = renderFoundationReport(bundle, "csv")`.  
3. `expect(assertRsaUrgencyReportRenderHonesty({ posture, postureBanner: bundle.postureBanner, html, csv })).toBe(true)`.  

Diagnose may remain synthetic (mission: no estate I/O in diagnose) but synthetic fragments **must** include the new unique chrome so diagnose and live assert share requirements.

### 5.3 Out of scope

L-DENIAL-TAIL · putting full discovery into diagnose · Met flip · SoftHSM=hardware · remotes · JWKS · TRANSFORM-04 · CBOM bump · auto-merge claims.

---

## 6. Maturity expectations

| Check | Expectation |
|-------|-------------|
| `rsa-urgency-report-honesty-floor` | Still **pass**; synthetic fragments updated with unique chrome |
| `rsa-urgency-banner-honesty` | Still **pass** |
| Met seals | hard-false |
| SoftHSM | ≠ hardware |
| CBOM | EX-035 unchanged |

---

## 7. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/rsa-urgency-posture.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 8. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | Unique chrome assert + synthetic fragment update |
| `tests/unit/maturity-exit-claims.test.ts` | Coincident fixture fails; floor still passes |
| `tests/unit/rsa-urgency-posture.test.ts` | Live render → pure assert for 3 postures |

---

## 9. PR hygiene

- One PR. Title: `fix(rsa-urgency): harden report honesty tip floor (CYCLE-011)`  
- Body: not Met; closes **L-CHROME-COINCIDENT** + bridges **L-SYNTHETIC-CHROME**; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI / remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 10. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Banner-only HTML fails `assertRsaUrgencyReportRenderHonesty` (unique chrome required) |
| A2 | Synthetic fragments + diagnose floor still PASS on tip |
| A3 | Live `renderFoundationReport` HTML/CSV for baseline+elevated+emergency pass the same assert |
| A4 | Prior invent / independently / banner floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM-EX-035; no gated/theater; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 11. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN  
3. Coincident fixture A1  
4. Live render bind A3  
5. Never self-merge; no Origin-token merge claim  

---

## 12. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware. Lab ≠ ops soak.  
- Floor harden ≠ classical RSA break.  
- Ambient Origin token cannot merge (remint paused).  

---

## 13. Junior fence

Stay inside maturity report-honesty predicates + rsa-urgency/report units. No Met-strip work, Met flip, TRANSFORM-04, remotes, JWKS. Do not force estate discovery into diagnose.

---

## 14. Done when

A1–A7 on tip; pack frozen; PR awaiting IR → human UI / RA. Director does not merge.
