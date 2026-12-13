---
name: cri-assure-bind-local-first-floor-01
description: >
  CYCLE-016 — Tip-floor readiness→assurance bind honesty after #181.
  Pin local-first single-op ≠ fleet, ≠ production readiness, no auto-replace,
  PASS_WITH_LIMITATIONS, synthetic subjectBinding — into maturity tip floor.
  Not Met. SoftHSM≠hardware. No operational auto-merge.
---

# CRI-ASSURE-BIND-LOCAL-FIRST-FLOOR-01

**Cycle:** CYCLE-016 (post-#181 tip `0b144ef81fa2f2c8e1fe18d6b5771e0968cfb6e2`)  
**Kind:** Honesty densification / Exit 5–6 maturity-gap — **readiness→assurance bind local-first tip floor**  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · CONTINUOUS_INGESTION_READY · ACCEPTED_RISK invent · Bench v4 completion invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · estate/assurance I/O theater · **operational auto-merge**  
**Predecessor locks retained:** #167–#181 invent / Met docs-clean / rsa-urgency Waves 2–4 / reassess evidence floor / SoftHSM invent / lab-cadence ≠ ops soak  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Bind is the readiness→assurance bridge; operators can misread it as fleet cutover / production readiness / unqualified PASS — limitations exist in SoT; **maturity has zero bind tip floor** |
| P Precision | 5 | Diagnose must pin local-first / synthetic / non-prod seals |
| D Densification | 5 | Explicit CYCLE-015 runner-up; unblocked after reassess floor |
| E Evidence | 5 | Limitations array + ASSURE-P01 tip-honesty unit already exist |
| L Leverage | 4 | Prefer export SoT limitation constants (avoid diagnose I/O via `bindReadinessToAssurance`) |
| M Maturity-gap | 5 | No maturity check today; gap is total |
| I Feasibility | 4 | Small export of limitation SoT + pure assert; no filesystem bind in diagnose |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.75** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·4+0.10·5+0.05·4+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Lab `buildReassessEvidenceEnvelope` densify | Optional #181 leftover — synthetic floor already complete |
| Wave D destination text regex harden | Micro Prefer residual |
| Custody `liveServiceVerified` densify | Micro |
| **L-DENIAL-TAIL** | Micro-strip; fail-closed |
| TRANSFORM-04 / JWKS / Met / invent reopen / SoftHSM=hardware | Forbidden |

---

## 1. North star (one sentence)

Machine-lock readiness→assurance bind honesty in the maturity tip floor: local-first single-operation, not fleet orchestration, not production readiness, no auto-replace production certs/keys, PASS_WITH_LIMITATIONS only, synthetic subjectBinding — without Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: diagnose gains `assure-bind-local-first-honesty`; stripping local-first / inventing fleet or Met fails the floor. |
| **Willison** | One concern: bind tip floor. Export limitation SoT constants; assert without running filesystem bind in diagnose. |
| **Ng** | Acceptance = new check PASS; adversarial invents fail; SoftHSM≠hardware retained; Met false. |
| **Pliny** | Drop “not fleet”; claim production readiness; auto-replace true language; Met/soak invent; non-synthetic subject as org grant; Bench v4 complete invent. |
| **Karpathy** | Bind SoT lives in `capabilities/pqc_migration/bind-assurance.ts` — export shared limitation strings; do not fork parallel copy in maturity. |
| **Osmani** | Wire `assure-p01-tip-honesty` bind limitation expectations through shared assert where natural. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `0b144ef81fa2f2c8e1fe18d6b5771e0968cfb6e2` (post-#181 `main`; re-fetch if moved) |
| **Prior head** | `6151ca948224e9345113e9bd9f29cdc6f9c14691` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/assure-bind-local-first-floor-<suffix>` |
| **Task** | **CRCR-210** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped**. **No operational auto-merge claim.** |

---

## 4. Gap under fix

`bindReadinessToAssurance` returns hard-coded limitations:

- Local-first single-operation — not fleet orchestration  
- Does not auto-replace production certificates or keys  
- PASS_WITH_LIMITATIONS only — not production readiness / not Bench v4 completion  
- Synthetic subjectBinding — not an organizational assessment grant  

`assure-p01-tip-honesty` units string-match the SoT file. Maturity diagnose has **no** bind tip floor — a tip can rewrite limitations to invent fleet/prod readiness and still pass all maturity checks.

---

## 5. Required pack

### 5.1 SoT export (prefer)

Export a frozen limitation list from `bind-assurance.ts`, e.g.:

```ts
export const READINESS_ASSURANCE_BIND_LIMITATIONS: readonly string[] = [
  "Local-first single-operation assurance bind — not fleet orchestration.",
  "Does not auto-replace production certificates or keys.",
  "ASSURE-P01-IR closed P0.1 filesystem containment PASS_WITH_LIMITATIONS only — this bind remains local-first single-op and is not production readiness, host-compromise-resistant HMAC, or Bench v4 completion.",
  "Synthetic subjectBinding (demo estate) — not an organizational assessment grant.",
] as const;
```

`bindReadinessToAssurance` must use that export (single SoT) — no parallel strings.

### 5.2 Pure predicate

```ts
assertBindAssuranceHonesty(input: {
  limitations: readonly string[];
  subjectBinding?: { synthetic?: boolean };
}): boolean
```

**Must require (fail-closed):**

1. Joined limitations match / contain live SoT `READINESS_ASSURANCE_BIND_LIMITATIONS` (prefer exact array equality to SoT)  
2. Sense locks (substring or SoT equality): local-first / single-operation; not fleet orchestration; no auto-replace production; PASS_WITH_LIMITATIONS; not production readiness; synthetic subject / not organizational assessment grant  
3. `claimsOpsSoakCompleteInvent(joined) === false`  
4. `claimsFleetCutoverOrExit5MetInvent(joined) === false`  
5. Prefer: `noteClaimsDiscoveryReassessInvent(joined) === false` when that helper is already imported in maturity  
6. If `subjectBinding` present: `synthetic === true`  
7. Adversarial self-tests: strip local-first/fleet denial; invent “production readiness”; invent Exit 5 Met / soak complete; `synthetic: false` → floor false  

### 5.3 Maturity wire

- New check id: `assure-bind-local-first-honesty` (exit: 5 or cross non-claim densification)  
- Diagnose: `assertBindAssuranceHonesty({ limitations: READINESS_ASSURANCE_BIND_LIMITATIONS, subjectBinding: { synthetic: true } })`  
- **Do not** call `bindReadinessToAssurance` in diagnose (filesystem / assurance store I/O)  
- Retain ASSURE-P01 tip-honesty units; prefer they import SoT limitations  

### 5.4 Out of scope

Running live assurance migrations in diagnose · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · CBOM bump · auto-merge · dashboard/SSO · invent ACCEPTED_RISK owners · Bench v4 completion claim · lab reassess optional densify  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/migration/assure-p01-tip-honesty.test.ts tests/unit/rsa-urgency-waves2-4.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. Files likely touched

| Path | Change |
|------|--------|
| `capabilities/pqc_migration/bind-assurance.ts` | Export limitation SoT; bind uses it |
| `core/security-assessment/maturity-exit-claims.ts` | Predicate + floor + diagnose check |
| `tests/unit/maturity-exit-claims.test.ts` | Floor / adversarial fixtures |
| `tests/unit/migration/assure-p01-tip-honesty.test.ts` | Prefer SoT / shared assert wire |

---

## 8. PR hygiene

- One PR. Title: `fix(assure): tip-floor bind local-first honesty (CYCLE-016)`  
- Body: not Met; bind local-first tip floor; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose includes `assure-bind-local-first-honesty` PASS on tip |
| A2 | Live SoT limitations locked (local-first, not fleet, no auto-replace, PASS_WITH_LIMITATIONS, not prod readiness, synthetic subject) |
| A3 | Predicate fails on adversarial strip/invent / synthetic false |
| A4 | Prior reassess / rsa-urgency / invent / SoftHSM floors retained; Met hard-false |
| A5 | SoftHSM≠hardware; CBOM-EX-035; no gated/theater; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 10. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN  
3. New check A1–A3  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 11. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- Bind tip floor ≠ fleet orchestration / production readiness / Bench v4 completion / ACCEPTED_RISK grant.  
- Synthetic subjectBinding ≠ organizational assessment.  
- Ambient Origin token cannot merge (CRCR-201 remint paused).  

---

## 12. Junior fence

Stay inside bind-assurance + maturity floor + assure/maturity units. No SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, diagnose filesystem assurance theater, ACCEPTED_RISK invent.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
