---
name: cri-rsa-urgency-historical-playbook-floor-01
description: >
  CYCLE-012 — Tip-floor Wave 3 historical RSA playbook honesty after #177.
  Pin HISTORICAL_HONESTY, canMigrateWithMlKemAlone=false, and report appendix
  honesty in maturity. Not Met. SoftHSM≠hardware. No operational auto-merge.
---

# CRI-RSA-URGENCY-HISTORICAL-PLAYBOOK-FLOOR-01

**Cycle:** CYCLE-012 (post-#177 tip `c322727aa159dce571250116ba0514f2a51a321b`)  
**Kind:** Honesty densification / Exit 5–6 maturity-gap — RSA-urgency **Wave 3 historical playbook** tip floor  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS · JWKS P3 · invent reopen · READY · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · **operational auto-merge**  
**Predecessor locks retained:** #167–#177 invent / Met docs-clean / banner + report honesty floors / authz  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | Historical ciphertext honesty is load-bearing under rsa-urgency: ML-KEM cannot decrypt past RSA; rewrap ≠ un-leak; not a break claim — product exists but **maturity tip floor does not pin it** |
| P Precision | 5 | Operators under compressed timelines need break-glass playbook honesty in diagnose evidence |
| D Densification | 4 | Integrates Wave 3 SoT + report appendix into Exit 5–6 honesty infrastructure (same pattern as report floor) |
| E Evidence | 5 | New maturity check + units; waves2-4 already green — tip-floor them |
| L Leverage | 4 | Reuses `HISTORICAL_HONESTY` / `buildHistoricalRsaPlaybook` / report appendix chrome |
| M Maturity-gap | 5 | Clear gap: only `transform-02-docs-present` mentions historical docs presence — not playbook honesty |
| I Feasibility | 4 | Known modules; empty/minimal discovery enough for classify invariants |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.65** | `0.20·5+0.20·5+0.15·4+0.15·5+0.10·4+0.10·5+0.05·4+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not CYCLE-012 |
|-------------|-------------------|
| **L-DENIAL-TAIL** | Micro-strip densify; fail-closed invent; low leverage vs Wave 3 integration |
| Force live renderer into diagnose | Against #176/#177 doctrine (synthetic diagnose; live bind in units) |
| SoftHSM/custody maturity densify alone | Important but Wave 3 historical gap is larger rsa-urgency honesty hole |
| TRANSFORM-04 / CBOM-EX-038 / JWKS / Met / invent reopen | Forbidden / gated |

---

## 1. North star (one sentence)

Machine-lock Wave 3 historical RSA playbook honesty in the maturity tip floor: live `HISTORICAL_HONESTY` + every classified finding `canMigrateWithMlKemAlone === false` + report-appendix honesty invent-clean — without claiming Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: diagnose gains a named historical-playbook check; stripping honesty language fails it. |
| **Willison** | One concern: historical playbook tip floor. Prefer pure asserts on SoT + minimal playbook build. |
| **Ng** | Acceptance = new check PASS; invent fixtures fail; Met false; SoftHSM≠hardware. |
| **Pliny** | Honesty missing ML-KEM/cannot-decrypt; invent Met/soak/break; finding with `canMigrateWithMlKemAlone: true` must fail. |
| **Karpathy** | Import live `HISTORICAL_HONESTY` / `buildHistoricalRsaPlaybook`; do not duplicate strings. |
| **Osmani** | Optional synthetic appendix HTML fragment mirroring report (`Appendix — Break glass…` + honesty) — keep diagnose free of full estate discovery when possible. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `c322727aa159dce571250116ba0514f2a51a321b` (post-#177 `main`; re-fetch if moved) |
| **Prior head** | `27a6537a943e7fce6604f107f01f94fe761f52d6` |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/rsa-urgency-historical-playbook-floor-<suffix>` |
| **Task** | **CRCR-206** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped**. **No operational auto-merge claim.** |

---

## 4. Gap under fix

Wave 3 historical playbook is implemented (`capabilities/pqc_migration/historical-playbook.ts`), covered by `tests/unit/rsa-urgency-waves2-4.test.ts`, and rendered in foundation report appendix — but maturity diagnose has **no** check pinning:

- `HISTORICAL_HONESTY` content invariants  
- `canMigrateWithMlKemAlone === false` on findings  
- Appendix honesty invent-clean / not-a-break language  

Only adjacent tip surface is presence-only transform-02 docs.

---

## 5. Required pack

### 5.1 Pure predicates

Add (names may vary; behavior required):

```ts
assertHistoricalPlaybookHonesty(playbook: {
  honesty: string;
  classifiedFindings: { canMigrateWithMlKemAlone: boolean }[];
  title?: string;
}): boolean
```

**Must require:**

1. `honesty` matches live `HISTORICAL_HONESTY` **or** contains all of:  
   - `/does not un-leak past harvests/i`  
   - `/ML-KEM/i` + cannot-decrypt / historical RSA sense  
   - `/not a claim that RSA-2048 is classically broken/i` (or equivalent not-a-break)  
2. `claimsOpsSoakCompleteInvent(honesty) === false`  
3. `claimsFleetCutoverOrExit5MetInvent(honesty) === false`  
4. Every `classifiedFindings[i].canMigrateWithMlKemAlone === false` (empty findings OK if honesty holds)  
5. Prefer `title` matches `/Break glass/i` when present  

### 5.2 Maturity wire

- New check id: `rsa-urgency-historical-playbook-honesty` (exit: cross or 6 non-claim densification)  
- Diagnose: import live `HISTORICAL_HONESTY` + `buildHistoricalRsaPlaybook` on a **minimal empty discovery** (or fixture with ≥1 RSA dep if needed for finding invariant self-test) — **prefer no full estate walk**; empty discovery still validates honesty constant path  
- Self-test: assert predicate true on live playbook; false if honesty stripped; false if a finding claims `canMigrateWithMlKemAlone: true`  
- Retain all prior floors (report honesty, banner, invent, SoftHSM≠hardware)  

### 5.3 Report appendix densification (required unit; optional diagnose synthetic)

- Unit: foundation HTML under any posture contains playbook honesty substrings (`does not un-leak past harvests`, Break glass) — waves2-4 already partial; **wire through** `assertHistoricalPlaybookHonesty` on `bundle.historicalPlaybook` and/or assert HTML invent-clean  
- Optional: synthetic appendix fragment in diagnose (like report floor) including escaped `HISTORICAL_HONESTY` + unique appendix chrome — not required if live constant + playbook build suffice  

### 5.4 Out of scope

L-DENIAL-TAIL · SoftHSM=hardware · remotes · JWKS · TRANSFORM-04 · Met flip · CBOM bump · invent reopen · auto-merge · rewriting crypto/execution paths  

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
| `core/security-assessment/maturity-exit-claims.ts` | Historical playbook honesty predicates + maturity check |
| `tests/unit/maturity-exit-claims.test.ts` | Floor units / adversarial fixtures |
| `tests/unit/rsa-urgency-waves2-4.test.ts` | Optional wire through shared assert |
| `capabilities/pqc_migration/historical-playbook.ts` | Only if export needed for diagnose — prefer existing exports |

---

## 8. PR hygiene

- One PR. Title: `fix(rsa-urgency): tip-floor historical playbook honesty (CYCLE-012)`  
- Body: not Met; Wave 3 historical honesty tip floor; SoftHSM≠hardware; CBOM-EX-035; **Origin token not merge-scoped — human UI until CRCR-201 remint; no operational auto-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 9. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose includes `rsa-urgency-historical-playbook-honesty` PASS on tip |
| A2 | Live `HISTORICAL_HONESTY` / playbook honesty invariants locked (un-leak + ML-KEM/historical + not-a-break) |
| A3 | Predicate fails if any finding `canMigrateWithMlKemAlone === true` or honesty invent/Met/soak |
| A4 | Prior report/banner/invent/SoftHSM floors retained; Met hard-false |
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

- Not Exit 5/6 Met. SoftHSM ≠ hardware. Lab ≠ ops soak.  
- Historical playbook honesty ≠ ability to decrypt past harvests.  
- ML-KEM alone cannot open historical RSA-OAEP.  
- Ambient Origin token cannot merge (CRCR-201 remint paused).  

---

## 12. Junior fence

Stay inside historical-playbook SoT + maturity floor + rsa-urgency units. No Met-strip work, Met flip, TRANSFORM-04, remotes, JWKS, SoftHSM=hardware.

---

## 13. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
