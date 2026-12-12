---
name: cri-rsa-urgency-custody-realism-floor-01
description: >
  CYCLE-013 — Tip-floor Wave 4 custody realism honesty after #178.
  Pin SoftHSM fixture / hardwareBacked=false, autoReplaceProductionCerts=false,
  wholeProductFips1403Claimed=false, and report custody appendix invent-clean.
  Not Met. SoftHSM≠hardware. No operational auto-merge.
---

# CRI-RSA-URGENCY-CUSTODY-REALISM-FLOOR-01

**Cycle:** CYCLE-013 (post-#178 tip `28f9c65fae84dc887aa60da2c49482bde8cb03d5`)  
**Kind:** Honesty densification / Exit 5–6 maturity-gap — RSA-urgency **Wave 4 custody realism** tip floor  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met evidence · JWKS P3 · invent reopen · READY · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · GATE 0.2.0-cloud promotion · **operational auto-merge**  
**Predecessor locks retained:** #167–#178 invent / Met docs-clean / banner+report floors / historical playbook floor / SoftHSM invent detector / auto-replace forbidden  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Wave 4 custody is the enterprise SoftHSM≠hardware / no FIPS whole-product / no auto cert replace surface — product + report exist; **maturity lacks a unified custody tip floor** (only narrow SoftHSM invent + auto-replace checks) |
| P Precision | 5 | Operators reading “Custody realism” need diagnose-backed honesty, not unit-only waves2-4 |
| D Densification | 5 | Completes rsa-urgency Wave 3→4 tip-floor arc after historical playbook (#178) |
| E Evidence | 5 | New maturity check + shared assert; waves2-4 already prove shape |
| L Leverage | 4 | Reuses `custodyStatusReport` hard-false literals + report custody section |
| M Maturity-gap | 5 | Clear gap vs historical floor pattern just established |
| I Feasibility | 4 | Live `custodyStatusReport()` returns hard-coded honesty flags (env may affect availability/status strings, not the false seals) |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.80** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·4+0.10·5+0.05·4+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Pure-PQ destination Wave 2 tip floor | Valid; lower urgency than custody SoftHSM/FIPS/auto-replace honesty after Wave 3 just landed |
| **L-DENIAL-TAIL** | Micro-strip; fail-closed; low leverage |
| Historical appendix HTML synthetic in diagnose | Optional leftover from #178 — smaller than Wave 4 |
| TRANSFORM-04 / JWKS / Met / invent reopen / SoftHSM=hardware | Forbidden |

---

## 1. North star (one sentence)

Machine-lock Wave 4 custody realism in the maturity tip floor: SoftHSM remains a non-hardware fixture, production cert auto-replace stays false, whole-product FIPS 140-3 stays unclaimed, and custody disclaimer/report surfaces stay invent-clean — without Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: diagnose gains `rsa-urgency-custody-realism-honesty`; flipping any hard-false seal fails the floor. |
| **Willison** | One concern: custody tip floor. Assert on live `custodyStatusReport()` return shape + disclaimer invent-clean. |
| **Ng** | Acceptance = new check PASS; adversarial true seals fail; SoftHSM≠hardware retained; Met false. |
| **Pliny** | `hardwareBacked: true`; `autoReplaceProductionCerts: true`; `wholeProductFips1403Claimed: true`; `gatePromoted: true`; soak/Met invent in disclaimer; role≠fixture. |
| **Karpathy** | Call live `custodyStatusReport` / import SoftHSM fixture note — do not fork parallel custody strings. |
| **Osmani** | Wire waves2-4 custody expectations through shared assert; optional synthetic custody HTML chrome densify. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `28f9c65fae84dc887aa60da2c49482bde8cb03d5` (post-#178 `main`; re-fetch if moved) |
| **Prior head** | `b6f1e8c59de5960f921733e8f5cbdef168029716` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/rsa-urgency-custody-realism-floor-<suffix>` |
| **Task** | **CRCR-207** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped**. **No operational auto-merge claim.** |

---

## 4. Gap under fix

`custodyStatusReport()` + foundation “Custody realism (Wave 4)” appendix + `rsa-urgency-waves2-4` units encode SoftHSM fixture / no hardware / no auto-replace / no whole-product FIPS. Maturity only has:

- `exit6-softhsm-ne-hardware` (invent detector self-test)  
- `exit5/6-auto-replace-forbidden*` (wave flags / rank11)  

No tip floor pins the **custody report object + disclaimer** the way historical playbook is now floored.

---

## 5. Required pack

### 5.1 Pure predicate

```ts
assertCustodyRealismHonesty(custody: {
  softHsm: { hardwareBacked: boolean; role: string; notes?: string[] };
  certTlsPolicy: { autoReplaceProductionCerts: boolean };
  fipsPosture: { wholeProductFips1403Claimed: boolean; note?: string };
  cloudKms?: { gatePromoted?: boolean; wholeProductFips1403Claimed?: boolean; liveServiceVerified?: boolean };
  sealedHsm?: { hardwareBacked?: boolean; wholeProductFips1403Claimed?: boolean };
  localSealedKms?: { hardwareBacked?: boolean; wholeProductFips1403Claimed?: boolean };
  disclaimer: string;
  hardwareCloudRelease?: string;
}): boolean
```

**Must require (fail-closed):**

1. `softHsm.hardwareBacked === false`  
2. `softHsm.role` is fixture / software-fixture (match SoT `"fixture"`)  
3. Prefer SoftHSM fixture note / invent detector clean on joined notes + disclaimer (`noteClaimsSoftHsmHardwareInvent` false on each note + disclaimer)  
4. `certTlsPolicy.autoReplaceProductionCerts === false`  
5. `fipsPosture.wholeProductFips1403Claimed === false`  
6. If present: `cloudKms.gatePromoted === false`, `cloudKms.wholeProductFips1403Claimed === false`  
7. If present: sealed HSM/KMS `hardwareBacked === false` and `wholeProductFips1403Claimed === false`  
8. `claimsOpsSoakCompleteInvent(disclaimer) === false`  
9. `claimsFleetCutoverOrExit5MetInvent(disclaimer) === false`  
10. Disclaimer conveys SoftHSM-not-hardware / no certification invent (substring or SoftHSM invent false + `/not hardware/i` or fixture language)

### 5.2 Maturity wire

- New check id: `rsa-urgency-custody-realism-honesty` (exit: cross or 6 non-claim densification)  
- Diagnose: `const custody = custodyStatusReport(); assertCustodyRealismHonesty(custody)` (+ retain SoftHSM invent check)  
- Self-test fixtures: mutate copies with each true seal → assert false  
- Do **not** claim GATE promotion / live AWS as Met evidence; soak may flip adapter status strings — honesty seals stay false  

### 5.3 Report / unit densification

- Wire `tests/unit/rsa-urgency-waves2-4.test.ts` custody expectations through `assertCustodyRealismHonesty(bundle.custody)`  
- Optional: HTML contains `Custody realism` + SoftHSM fixture / autoReplaceProductionCerts=false — invent-clean  

### 5.4 Out of scope

Promoting GATE 0.2.0-cloud · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · CBOM bump · auto-merge · dashboard/SSO theater  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/rsa-urgency-waves2-4.test.ts tests/unit/rsa-urgency-posture.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. Files likely touched

| Path | Change |
|------|--------|
| `core/security-assessment/maturity-exit-claims.ts` | Custody realism predicates + maturity check |
| `tests/unit/maturity-exit-claims.test.ts` | Floor / adversarial fixtures |
| `tests/unit/rsa-urgency-waves2-4.test.ts` | Shared assert wire |
| `core/providers/custody-status.ts` | Only if export typing needed — prefer no behavior change |

---

## 8. PR hygiene

- One PR. Title: `fix(rsa-urgency): tip-floor custody realism honesty (CYCLE-013)`  
- Body: not Met; Wave 4 custody tip floor; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose includes `rsa-urgency-custody-realism-honesty` PASS on tip |
| A2 | Live `custodyStatusReport()` honesty seals locked (SoftHSM fixture/non-hardware, auto-replace false, FIPS whole-product false, gatePromoted false) |
| A3 | Predicate fails on adversarial true seals / SoftHSM invent / Met-soak invent in disclaimer |
| A4 | Prior historical/report/banner/invent/SoftHSM floors retained; Met hard-false |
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
- Custody tip floor ≠ GATE promotion / live vendor FIPS whole-product certification.  
- cloud-kms-mock ≠ live; soak recorded ≠ Met.  
- Ambient Origin token cannot merge (CRCR-201 remint paused).  

---

## 12. Junior fence

Stay inside custody-status + maturity floor + rsa-urgency units. No SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip micro-work.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
