---
name: cri-rsa-urgency-pure-pq-destination-floor-01
description: >
  CYCLE-014 — Tip-floor Wave 2 pure-PQ destination honesty after #179.
  Pin hybridRole=transition-only, SLH-DSA evaluation-only, autoReplaceCerts=false
  on all cutover waves, and destination disclaimer invent-clean / not-a-break.
  Not Met. SoftHSM≠hardware. No operational auto-merge.
---

# CRI-RSA-URGENCY-PURE-PQ-DESTINATION-FLOOR-01

**Cycle:** CYCLE-014 (post-#179 tip `7b9fe45fbfeac7539657b6bf9add367ba88abba0`)  
**Kind:** Honesty densification / Exit 5–6 maturity-gap — RSA-urgency **Wave 2 pure-PQ destination** tip floor  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · GATE promotion · **operational auto-merge** · silent pq-only cutover  
**Predecessor locks retained:** #167–#179 invent / Met docs-clean / banner+report / historical playbook / custody realism / SoftHSM invent / auto-replace forbidden  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Destination profile is the planning end-state SoT; hybrid must stay transition-only; Wave D never auto-replace; not an RSA-break claim — product + units exist; **maturity lacks a destination tip floor** (only wave autoReplace + Rank11 fragments) |
| P Precision | 5 | Operators reading “Pure-PQ destination (Wave 2)” need diagnose-backed honesty |
| D Densification | 5 | Completes rsa-urgency Wave 2 after Waves 3–4 tip floors (#178/#179) |
| E Evidence | 5 | New maturity check + shared assert; waves2-4 already prove shape |
| L Leverage | 4 | Reuses live `PURE_PQ_DESTINATION` + `PURE_PQ_CUTOVER_WAVES` constants |
| M Maturity-gap | 5 | Clear gap vs historical/custody floor pattern |
| I Feasibility | 5 | Pure constants — no env I/O |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.85** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·4+0.10·5+0.05·5+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Custody `liveServiceVerified` densify | Micro residual from #179 IR; low leverage |
| Bind-assurance local-first tip floor | Valid; secondary to completing Wave 2 rsa-urgency arc |
| **L-DENIAL-TAIL** | Micro-strip; fail-closed |
| TRANSFORM-04 / JWKS / Met / invent reopen / SoftHSM=hardware | Forbidden |

---

## 1. North star (one sentence)

Machine-lock Wave 2 pure-PQ destination honesty in the maturity tip floor: hybrid stays transition-only, SLH-DSA stays evaluation (not default app signature), every cutover wave keeps `autoReplaceCerts=false`, and the destination disclaimer stays invent-clean / not-an-RSA-break — without Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: diagnose gains `rsa-urgency-pure-pq-destination-honesty`; flipping hybrid forever / auto-replace / default SLH-DSA fails the floor. |
| **Willison** | One concern: destination tip floor. Assert on live `PURE_PQ_DESTINATION` + `PURE_PQ_CUTOVER_WAVES`. |
| **Ng** | Acceptance = new check PASS; adversarial invent fails; SoftHSM≠hardware retained; Met false. |
| **Pliny** | `hybridRole: "forever"`; `autoReplaceCerts: true` on any wave; `slhDsa.defaultAppSignature: true`; strip not-a-break; soak/Met invent in disclaimer. |
| **Karpathy** | Import live destination constants — do not fork parallel destination strings. |
| **Osmani** | Wire waves2-4 Wave 2 expectations through shared assert; optional report HTML densify. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `7b9fe45fbfeac7539657b6bf9add367ba88abba0` (post-#179 `main`; re-fetch if moved) |
| **Prior head** | `0630c001f27a36304908c9cc75ab699519a28f75` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/rsa-urgency-pure-pq-destination-floor-<suffix>` |
| **Task** | **CRCR-208** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped**. **No operational auto-merge claim.** |

---

## 4. Gap under fix

`PURE_PQ_DESTINATION` + `PURE_PQ_CUTOVER_WAVES` + planning + Wave 2 report appendix + `rsa-urgency-waves2-4` units encode hybrid transition-only / SLH-DSA evaluation / never auto-replace / not-an-RSA-break. Maturity only has:

- `exit5/6-auto-replace-forbidden*` (wave flags + Rank11 + leaf extract profiles)  

No tip floor pins the **destination profile object + disclaimer + hybrid role + SLH-DSA role** the way historical playbook and custody realism are now floored.

---

## 5. Required pack

### 5.1 Pure predicate

```ts
assertPurePqDestinationHonesty(input: {
  destination: {
    kem: string;
    signature: string;
    aead: string;
    hybridRole: string;
    slhDsa: { role: string; defaultAppSignature: boolean };
    disclaimer: string;
  };
  cutoverWaves: Array<{ id: string; autoReplaceCerts: boolean; summary?: string }>;
}): boolean
```

**Must require (fail-closed):**

1. `destination.kem === "ML-KEM-768"` (or live SoT equality to `PURE_PQ_DESTINATION.kem`)  
2. `destination.signature === "ML-DSA-65"`  
3. `destination.aead === "AES-256-GCM"`  
4. `destination.hybridRole === "transition-only"`  
5. `destination.slhDsa.role === "evaluation"`  
6. `destination.slhDsa.defaultAppSignature === false`  
7. Every `cutoverWaves[*].autoReplaceCerts === false` (require waves A–D present preferred)  
8. `claimsOpsSoakCompleteInvent(disclaimer) === false`  
9. `claimsFleetCutoverOrExit5MetInvent(disclaimer) === false`  
10. Disclaimer conveys transition-only hybrid + not-a-classical-RSA-break sense (e.g. `/transition-only/i` + `/not a claim that RSA-2048 is classically broken/i` or equivalent SoT substrings)  
11. Prefer: Wave D summary/actions retain never-auto / manual cert language when present  

### 5.2 Maturity wire

- New check id: `rsa-urgency-pure-pq-destination-honesty`  
- Diagnose: assert against live `PURE_PQ_DESTINATION` + `PURE_PQ_CUTOVER_WAVES` (import from destination-profile / planning re-export)  
- Floor self-tests: mutate hybrid forever, autoReplace true, defaultAppSignature true, strip not-a-break, Met invent → assert false  
- Retain existing auto-replace-forbidden checks  

### 5.3 Report / unit densification

- Wire `tests/unit/rsa-urgency-waves2-4.test.ts` Wave 2 expectations through `assertPurePqDestinationHonesty`  
- Optional: foundation HTML contains `Pure-PQ destination` + invent-clean on destination disclaimer  

### 5.4 Out of scope

Silent pq-only cutover · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · CBOM bump · auto-merge · dashboard/SSO theater · custody `liveServiceVerified` micro-densify  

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
| `core/security-assessment/maturity-exit-claims.ts` | Destination honesty predicates + maturity check |
| `tests/unit/maturity-exit-claims.test.ts` | Floor / adversarial fixtures; `HONESTY_FLOOR_IDS` |
| `tests/unit/rsa-urgency-waves2-4.test.ts` | Shared assert wire |
| `capabilities/pqc_migration/destination-profile.ts` | Prefer no behavior change — import only |

---

## 8. PR hygiene

- One PR. Title: `fix(rsa-urgency): tip-floor pure-PQ destination honesty (CYCLE-014)`  
- Body: not Met; Wave 2 destination tip floor; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose includes `rsa-urgency-pure-pq-destination-honesty` PASS on tip |
| A2 | Live `PURE_PQ_DESTINATION` + waves locked (hybrid transition-only, SLH-DSA evaluation, autoReplace all false, not-a-break disclaimer) |
| A3 | Predicate fails on adversarial hybrid forever / autoReplace true / default SLH-DSA / invent |
| A4 | Prior custody/historical/report/banner/invent floors retained; Met hard-false |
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
- Destination tip floor ≠ executed cutover / GATE promotion / RSA classically broken today.  
- Planning ≠ execution ≠ cutover. Hybrid transition-only ≠ forever pure-PQ Met.  
- Ambient Origin token cannot merge (CRCR-201 remint paused).  

---

## 12. Junior fence

Stay inside destination-profile + maturity floor + rsa-urgency units. No SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip micro-work, custody micro-residuals.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
