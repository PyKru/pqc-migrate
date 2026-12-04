---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-DISCOVERY-PKCS12-01 Phase B — Independent Review

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-PKCS12-01` Phase B — PKCS#12 public certBag collector |
| Role | Independent Reviewer `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` |
| Mode | Product challenge — no implementation edits by IR |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/69 |
| Branch | `cursor/discovery-pkcs12-01-phase-b-e5a7` |
| Tip under review | `aa3e6787be99b59b18d0d83cea30ba74d2253345` (**MATCH** challenge SHA + worker report) |
| Baseline freeze | `b51c13b550bb373910a3f80a678c6d143dc9f2a7` (ancestor **PASS**) + Phase B grant |
| Grant | `/cursor/stores/bc-bd076739-f4ef-4374-9b14-c29d9ade6a85/docs/cri-discovery-pkcs12-01-phase-b-gate/authorization-gate.md` — **PHASE_B_GRANT ISSUED** |
| Phase A | `docs/cri-discovery-pkcs12-01-phase-a/` (merged on baseline) |
| Holds | CRI-00 · Phase 3 · BENCH — **unchanged** |
| CL-06 | **CLOSED** — no reopen |
| Recorded (IR) | 2026-12-04T00:26Z (UTC) |
| **IR verdict** | **VERIFIED_WITH_LIMITATIONS** |

### One-line summary

Tip `aa3e678…` delivers grant-aligned empty-password PKCS#12 public-cert extract with exact `pkijs@4.0.1`/`asn1js@4.1.0` pin, IR-O5 whole-container unknown-bag refuse, bag/budget doctrine, Option A provenance split, and passing AC-P12 + C6 canaries; residual non-blockers are `tsc --noEmit` typing on cert DER extract, incomplete budget/CRL adversarial coverage, and library-internal key material wipe residual.

---

## Disposition

| Field | Value |
|---|---|
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |
| **Blocking findings** | **None** under Phase B grant freeze |
| **Merge gate** | Product PR may merge under human approval. **Do not merge as IR action.** |
| **Self-VERIFIED** | **Absent** — worker report correctly states “Not VERIFIED” |
| **Non-blocking limitations** | L1–L3 below |

---

## Tip / scope challenge

| Check | Result |
|---|---|
| Exact tip SHA `aa3e6787be99b59b18d0d83cea30ba74d2253345` | **PASS** |
| Baseline `b51c13b…` ancestor | **PASS** |
| TipΔ commits | `7ac4332` product · `a38ae22`/`aa3e678` tip-SHA docs |
| Grant scope honored | **PASS** — PKCS#12 MVP only; no JKS / JWKS / live / Model A-B / assurance / hold / historical verdict edits |
| L1 Phase A bag table editorial | **PASS** — `bag-classification.md` unknown row now IR-O5 whole-container refuse |

---

## Challenge matrix (hard checklist)

| # | Challenge | IR result |
|---|---|---|
| **1** | Private-key leakage (bytes/params/diagnostics/CBOM/tests/canaries B64/HEX/PEM/password) | **PASS** — key/shrouded bags OID-classified without bagValue decode; PEM rename refuse; C6 extended with `CANARY_P12_*` / B64/HEX; AC-P12-02/03/04/10/15 + mutant harness green; CBOM AC-P12-18 no invented dependsOn |
| **2** | Password handling: empty-pw MVP only; no silent retry; no password in logs/CLI/fixtures | **PASS** — single empty `TextEncoder` secret; wipe in `finally`; non-empty → `PASSWORD_REQUIRED` (AC-P12-04); no `Pkcs12SecretProvider`; canary password absent from C6 blobs |
| **3** | O4 pin exact `pkijs@4.0.1` + `asn1js@4.1.0`; Node `X509Certificate` only for certBag DER | **PASS** — exact deps in `package.json`/`package-lock.json`; Node `X509Certificate` only in `observationFromCertDer`; no `node-forge` / `createSecureContext` / dual-parser product path. Fixture openssl minting is harness-only (not inventory parse) |
| **4** | O5 strict unknown-bag whole-container refuse | **PASS** — `unknownPresent` → `AMBIGUOUS_BAG_STRUCTURE` with **no** cert emit (AC-P12-09); Phase A L1 table aligned |
| **5** | Resource budgets (2MiB / nest4 / bags64 / expand4MiB / 2s) | **PASS** with **L2** — constants match gate §6; `FILE_TOO_LARGE` + `NESTING_BUDGET` tested; bag-count / decode-expand / wall-time paths coded but lack dedicated adversarial fixtures |
| **6** | Bag doctrine: refuse key/shrouded/secret/ambiguous; certBag public only | **PASS** — AC-P12-01/02/03/09/13; mixed crisp cert+key → public extract + `PRIVATE_KEY_BAG_REFUSED`; secret-only → `SECRET_BAG_REFUSED`. **L2 note:** AC-P12-12 CRL-only path exists (`CRL_BAG_SKIPPED`) but no dedicated unit canary |
| **7** | `collectionSourceKind filesystem_pkcs12` ≠ provenance `sourceKind` | **PASS** — overlay sets collection kind; provenance defaults `automated_harness`; AC-P12-19 guard throws on misuse |
| **8** | No JWKS / JKS / live / Model A/B / assurance / hold / historical verdict changes | **PASS** — tipΔ confined to discovery PKCS12 surfaces + matrices/docs; no JKS collector; JWKS still queued; assurance/holds untouched |
| **9** | Conformance + registry + matrix honesty; sibling collectors not weakened | **PASS** — registry/orchestrator/scope/matrix/inventory/adapters updated; support matrices mark Implemented + empty-pw honesty; sibling collectors unchanged beyond `pkcs12` registration; conformance suite **51/51** green locally |
| **10** | Adversarial canaries AC-P12 + gate canaries | **PASS** — AC-P12-01…04, 06–11, 13, 15, 18–20 + §8 B64/HEX/RAW/password via C6; 05/16/17 correctly deferred with provider/JKS |

---

## IR-O1…O5 (Phase B product)

| ID | Gate lock | Product evidence |
|---|---|---|
| **IR-O1** | Empty-password-only MVP | **Honored** — no provider; empty secret only |
| **IR-O2** | No JKS in first Phase B PR | **Honored** |
| **IR-O3** | `filesystem_jks` deferred | **N/A** (deferred) |
| **IR-O4** | Pin `pkijs@4.0.1` + `asn1js@4.1.0` + Node X509 on certBag | **Honored** |
| **IR-O5** | Unknown bag → whole-container refuse | **Honored** (+ L1 editorial) |

---

## Limitations (non-blocking)

| Id | Limitation |
|---|---|
| **L1** | `npx tsc --noEmit` fails on `discovery/collectors/pkcs12-parse.ts:167` (`certValue.valueBlock` typing vs `PkiObject \| OctetString`). Runtime extract + vitest green; `next build` green. Recommend narrow cast / type guard in a follow-up; **not** a secret-safety fail. |
| **L2** | Budget adversarial coverage incomplete vs gate §6: no dedicated BAG_COUNT_BUDGET / DECODE_TOO_LARGE / wall-clock PARSE_BUDGET fixtures; AC-P12-12 CRL-only canary absent (code path present). Caps are enforced in parser. |
| **L3** | S6 residual: product wipes empty-password buffer and drops raw file `Buffer`; does not explicitly scrub `pkijs.PFX` internal decrypted state after `parseInternalValues`. Acceptable under pinned library process-local inventory so long as key bag octets are never copied into observations (verified by canaries). |

---

## Explicit non-findings

| Item | Why |
|---|---|
| Silent empty success on password P12 | AC-P12-04 refuses with `PASSWORD_REQUIRED` |
| Partial cert emit under unknown bag | AC-P12-09 zero pkcs12 assets |
| Dual parser / forge / tls PFX inventory | Absent from collector/parse modules |
| JKS / JWKS product | Out of tipΔ |
| Model A/B merge / assurance invent / hold change | Absent |
| Worker self-VERIFIED | Not claimed |
| Sibling collector weakening | Diff is additive registration only |

---

## Local verification (IR)

| Command | Result |
|---|---|
| Tip SHA | `aa3e6787be99b59b18d0d83cea30ba74d2253345` |
| Ancestor of baseline | PASS |
| Installed pin | `pkijs@4.0.1`, `asn1js@4.1.0` |
| `vitest` pkcs12 + collection-source-kind + cbom-agg + conformance | **5 files / 51 tests PASS** |
| `npx tsc --noEmit` | **FAIL** (L1) |
| `npm run build` | PASS |

---

## Verdict rationale

All ten hard challenges pass under the Phase B grant. Residual gaps are typecheck hygiene, incomplete budget/CRL canary fixtures, and inherent library-heap wipe limits — none overturn refuse-first secret-safety or O4/O5 pin doctrine. Therefore **VERIFIED_WITH_LIMITATIONS**.

**IR does not merge.** Human merge may proceed; prefer a small follow-up for L1 typing + L2 budget/CRL canaries.

---

*CRI-DISCOVERY-PKCS12-01 Phase B Independent Review — store + in-repo pack.*
