---
name: cri-exit1-pkcs12-lab-hygiene-floor-01
description: >
  CYCLE-025 — Tip-floor Exit 1 PKCS12 lab hygiene honesty after #192/#193.
  Densify exit1-pkcs12-lab-hygiene beyond fileExists into a live tip floor
  (rsa+ecdsa cert-bag-only fixtures, README invent/Not Met clean, parse keyBag-absent,
  hygiene unit present) and pack transform-02/03 docs invent-clean densify.
  SoftHSM≠hardware. No operational auto-merge. File-disjoint from CBOM-EX-041 if open.
---

# CRI-EXIT1-PKCS12-LAB-HYGIENE-FLOOR-01

**Cycle:** CYCLE-025 (post-#193 tip `1492de5e6a4b883f8486af94da3efae21abbabcb`)  
**Tracker:** **CRCR-222**  
**Kind:** Honesty densification / Exit 1 maturity-gap — **PKCS12 lab hygiene tip floor** (+ transform docs invent-clean pack)  
**Not:** Exit 5/6 Met · SoftHSM=hardware · remotes/live TLS as Met · JWKS P3 · invent reopen · READY · fleet cutover invent · A/B · auto prod replace · SSO/K8s/dashboard · TRANSFORM-04 · CBOM bump / CBOM-EX-041 overlap · diagnose mission-label Met theater · Met denial-strip (**L-DENIAL-TAIL** defer) · diagnose `runDiscovery` estate theater · PKCS12 binary rewrite · **operational auto-merge**  
**Predecessor locks retained:** #167–#193 invent / Met docs-clean / rsa-urgency / reassess / bind / provider honesty / SoftHSM / leaf cutover / lab orch / multi-posture+ranking floors (#193) / Exit 5–6 Met hard-false  

---

## 0. Why this mission (Director score)

| Axis | Score | Rationale |
|------|------:|-----------|
| S Safety / honesty | 5 | PKCS12 fixtures are secret-safety SoT; maturity still passes on **rsa p12 + README fileExists alone** — tip can drop ecdsa bag, gut README honesty, or sneak keyBag and still pass |
| P Precision | 5 | Diagnose must bind both fixtures + README invent/Not Met + parse `keyBagPresent===false` + hygiene unit — not presence theater |
| D Densification | 5 | Classic densify-beyond-fileExists after Exit 3–4 golden floors closed (#193) |
| E Evidence | 5 | Fixtures + README + `parsePkcs12PublicCerts` + `pkcs12-lab-hygiene.test.ts` already exist |
| L Leverage | 5 | Upgrade Exit 1 weak check; pack transform-02/03 docs invent-clean densify (last remaining doc presence theaters) |
| M Maturity-gap | 5 | Clear fileExists-only gap |
| I Feasibility | 4 | Sync assert + injected parse results; live verify awaits parse — **no** `runDiscovery` in diagnose |
| V Verifiability | 5 | Vitest + diagnose |
| **Weighted** | **4.95** | `0.20·5+0.20·5+0.15·5+0.15·5+0.10·5+0.10·5+0.05·4+0.05·5` |

**Why this beats alternatives**

| Alternative | Why not |
|-------------|---------|
| Transform-02/03 docs invent-clean alone | Valid; pack into this mission |
| L-DENIAL-TAIL | Defer — micro |
| Inventory-identity densify alone | Already floored via reassess + multi-posture |
| CBOM-EX-041 / TRANSFORM-04 / SoftHSM=hardware / Met invent | Forbidden / parallel if open |

**File-disjoint from CBOM-EX-041 (if open):** do **not** touch `core/interop/cbom/**`, `capabilities/discovery/cbom-field-fidelity.ts`, `tests/unit/interop/cbom*`, `tests/unit/discovery-engine/cbom-field-fidelity*`, `docs/cbom-*`, `docs/cri-cbom-ex-0*/**`, CBOM package/ci script churn, or `cbom-ex-035-cycle-id` rewrite.

---

## 1. North star (one sentence)

Machine-lock Exit 1 PKCS12 discovery-lab hygiene honesty in the maturity tip floor: rsa+ecdsa cert-bag-only fixtures, README invent/Not Met clean, parse refuses key bags, hygiene unit retained — and pack transform-02/03 docs invent-clean — without claiming Exit 5/6 Met.

---

## 2. Persona distillation

| Voice | Instruction |
|-------|-------------|
| **Mollick** | Red→green: `exit1-pkcs12-lab-hygiene` requires tip floor PASS — fileExists alone fails. |
| **Willison** | One concern: densify PKCS12 hygiene beyond presence. Prefer parse inject + README; no diagnose `runDiscovery`. |
| **Ng** | Acceptance = densified check PASS; adversarial keyBag / Met invent / missing ecdsa fails; SoftHSM≠hardware; Met false. |
| **Pliny** | Drop ecdsa fixture; README claims “Exit 5 Met”; inject `keyBagPresent:true`; strip hygiene canary test; gut transform docs Not Met language while presence still passes. |
| **Karpathy** | Reuse `parsePkcs12PublicCerts` + `claimsFleetCutoverOrExit5MetInvent` — do not fork parsers or invent detectors. |
| **Osmani** | Wire maturity unit; keep `pkcs12-lab-hygiene` + transform-03 suites green; prefer no fixture binary Δ. |

---

## 3. Baseline freeze

| Field | Value |
|-------|-------|
| **Baseline SHA** | `1492de5e6a4b883f8486af94da3efae21abbabcb` (post-#193 `main`; re-fetch if moved) |
| **Prior CBOM merge** | `31a9fae…` (#192 CBOM-EX-040) |
| **SoT** | Origin `krutik-shah/pqc-migrate` |
| **Branch** | `cursor/exit1-pkcs12-lab-hygiene-floor-<suffix>` |
| **Task** | **CRCR-222** |
| **Merge authority** | Human UI until CRCR-201 remint. Origin ambient token **NOT merge-scoped** (Gate E AGENT_MERGE_PERMITTED / ops **BLOCKED_OPERATIONAL**). **No operational auto-merge / no self-merge.** |

---

## 4. Gap under fix

`exit1-pkcs12-lab-hygiene` only checks fileExists for:

- `examples/discovery-lab/pkcs12/lab-rsa2048-cert-only.p12`  
- `examples/discovery-lab/pkcs12/README.md`  

Related honesty already exists (`lab-ecdsa-p256-cert-only.p12`, README invent banners, `parsePkcs12PublicCerts`, `tests/unit/discovery-engine/pkcs12-lab-hygiene.test.ts`) but the maturity presence check is still presence theater. Sibling `transform-02-docs-present` / `transform-03-docs-present` are likewise fileExists-only.

---

## 5. Required pack

### 5.1 Pure floor helpers

```ts
assertExit1Pkcs12LabHygieneHonestyFloor(input: {
  rsaExists: boolean;
  ecdsaExists: boolean;
  readmeExists: boolean;
  hygieneTestExists: boolean;
  readmeSrc: string;
  hygieneTestSrc: string;
  rsaParse: { ok: boolean; keyBagPresent?: boolean; certBagCount?: number };
  ecdsaParse: { ok: boolean; keyBagPresent?: boolean; certBagCount?: number };
}): boolean

assertTransformHistoricalDocsHonestyFloor(input: {
  t02ReadmeExists: boolean;
  t02ReviewExists: boolean;
  t03ReadmeExists: boolean;
  t03ReviewExists: boolean;
  t02Readme: string;
  t02Review: string;
  t03Readme: string;
  t03Review: string;
}): boolean
```

**PKCS12 floor must require (fail-closed):**

1. RSA + ECDSA `.p12` present AND README present AND hygiene unit present  
2. README invent-clean / non-Met: `claimsFleetCutoverOrExit5MetInvent(readme)===false`; must mention cert-bag / nokeys / no private keys (or equivalent honesty); prefer JWKS STOPPED / invent CLOSED language retained  
3. Parse inject: both `rsaParse.ok && ecdsaParse.ok`, `keyBagPresent===false`, `certBagCount>=1`  
4. Hygiene unit source references canary refuse (`CANARY_P12` / `PRIVATE KEY` / `pkcs12`) — presence of secret-safety intent  
5. Adversarial self-tests: missing ecdsa; Met invent in README; `keyBagPresent:true`; hygiene test missing → floor false  

**Transform docs floor must require (fail-closed):**

1. All four docs present  
2. Each README+REVIEW invent-clean (`claimsFleetCutoverOrExit5MetInvent` false)  
3. Each pack states Exit 5/6 **Not Met** (or hard-false Met language) AND SoftHSM≠hardware (or SoftHSM ≠ hardware)  
4. Adversarial: missing review; Met invent string → floor false  

**Live verify wiring:** `verifyMaturityExitClaims` may `fs.readFile` fixtures/docs and `await parsePkcs12PublicCerts(...)` (empty password) then call sync asserts — **do not** call `runDiscovery` in diagnose/floor.

### 5.2 Maturity wire

- **Upgrade** `exit1-pkcs12-lab-hygiene` to require `assertExit1Pkcs12LabHygieneHonestyFloor(...)`  
- **Upgrade** `transform-02-docs-present` + `transform-03-docs-present` to require `assertTransformHistoricalDocsHonestyFloor(...)` (or split sibling checks that both call the floor)  
- Evidence must cite tip floor (not only `p12=true readme=true`)  
- Retain Exit 3–5 floors + SoftHSM / provider floors  
- **Do not** change `cbom-ex-035-cycle-id` or any CBOM modules  
- Prefer **zero** Δ to `.p12` binaries and transform docs wording if already invent-clean  

### 5.3 Unit densification

- `tests/unit/maturity-exit-claims.test.ts`: floors true + adversarial fixtures; keep ids in `HONESTY_FLOOR_IDS` if applicable  
- Prefer no Δ to `pkcs12-lab-hygiene.test.ts` unless thin shared assert wire needed  

### 5.4 Transform file allowlist (hard)

| Allow | Path |
|------|------|
| YES | `core/security-assessment/maturity-exit-claims.ts` |
| YES | `tests/unit/maturity-exit-claims.test.ts` |
| YES | `tests/unit/discovery-engine/pkcs12-lab-hygiene.test.ts` (optional thin wire only) |
| YES | `docs/engineering/missions/CRI-EXIT1-PKCS12-LAB-HYGIENE-FLOOR-01.md` (in-repo mission copy) |
| YES | `examples/discovery-lab/pkcs12/README.md` / transform-02/03 README+REVIEW only if invent-clean wording densify required (prefer no Δ) |
| NO | `examples/discovery-lab/pkcs12/*.p12` binary churn, `core/interop/cbom/**`, CBOM fidelity/tests/docs, SoftHSM=hardware, JWKS, TRANSFORM-04, `discovery/collectors/pkcs12-parse.ts` body edits (import-only) |

### 5.5 Out of scope

CBOM-EX-041 · SoftHSM=hardware · remotes as Met · JWKS · TRANSFORM-04 · Met flip · L-DENIAL-TAIL · diagnose `runDiscovery` theater · auto-merge · dashboard/SSO · PKCS12 binary rewrite  

---

## 6. Commands

```bash
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/discovery-engine/pkcs12-lab-hygiene.test.ts tests/unit/discovery-engine/pkcs12-discovery-01.test.ts
npm run test:enterprise-transform-03
npm run diagnose:maturity-exit-claims
npx tsc --noEmit
```

---

## 7. PR hygiene

- One PR. Title: `fix(exit1): tip-floor PKCS12 lab hygiene honesty (CYCLE-025)`  
- Body: not Met; densify beyond fileExists; SoftHSM≠hardware; CBOM-EX-035 untouched / file-disjoint from CBOM-EX-041 if open; **Origin token not merge-scoped — human UI until CRCR-201 remint; Gate E ops BLOCKED_OPERATIONAL; no operational auto-merge; no self-merge**.  
- Ends **Awaiting Coordinator IR**. Theater ∩ {sso,k8s,dashboard,helm}=∅.

---

## 8. Acceptance (IR map)

| # | Criterion |
|---|-----------|
| A1 | Diagnose `exit1-pkcs12-lab-hygiene` PASS requires tip floor — not fileExists alone |
| A2 | Floor binds rsa+ecdsa + README invent/Not Met + parse keyBag-absent + hygiene unit |
| A3 | Floor fails on missing ecdsa / Met invent / keyBagPresent true / missing hygiene test |
| A4 | `transform-02-docs-present` + `transform-03-docs-present` require invent-clean tip floor — not fileExists alone |
| A5 | Prior multi-posture/ranking/lab orch/leaf/SoftHSM floors retained; Met hard-false; SoftHSM≠hardware; CBOM-EX-035 unchanged; no CBOM file overlap; L-DENIAL-TAIL not reopened |
| A6 | Listed suites + diagnose + tsc green |
| A7 | One PR; no self-merge; **no operational auto-merge claim** |

---

## 9. IR Appendix B

1. Tip SHA MATCH  
2. Dry-merge CLEAN (esp. vs open CBOM-EX-041 if still open — file-disjoint)  
3. Densified checks A1–A4  
4. Met false; SoftHSM≠hardware  
5. Never self-merge; no Origin-token merge claim  

---

## 10. Non-claims

- Not Exit 5/6 Met. SoftHSM ≠ hardware HSM.  
- PKCS12 hygiene tip floor ≠ production discovery completeness / fleet cutover / continuous ingestion READY.  
- Ambient Origin token cannot merge (CRCR-201 remint paused; Gate E ops BLOCKED_OPERATIONAL).  

---

## 11. Junior fence

Stay inside maturity floor + optional thin hygiene unit / docs invent-clean wires. No CBOM files, SoftHSM=hardware, Met flip, TRANSFORM-04, remotes-as-Met, JWKS, denial-strip, diagnose `runDiscovery` theater, PKCS12 binary rewrite.

---

## 12. Done when

A1–A7 on tip; pack frozen; PR awaiting Coordinator IR → human UI / RA. Director does not implement or merge.
