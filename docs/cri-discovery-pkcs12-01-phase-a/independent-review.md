---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-DISCOVERY-PKCS12-01 Phase A — Independent Review

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-PKCS12-01` Phase A — threat model / secret-safety / bag doctrine / canaries / ADR |
| Role | Independent Reviewer `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` |
| Mode | Contract challenge only — **no** parser / collector / registry product code |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/68 |
| Branch | `cursor/discovery-pkcs12-01-phase-a-1b2d` |
| Tip under review | `a6705f4becbc0763365aea2b11700b6c19292531` (**MATCH** worker report) |
| Base tip | `8c4da17c518862109bf7fb9b1f5e3b2e0b90d301` (ancestor **PASS**) |
| TipΔ | Docs-only under `docs/cri-discovery-pkcs12-01-phase-a/` (6 contract files + this IR) |
| Holds | CRI-00 · Phase 3 · BENCH — **unchanged** |
| CL-06 | **CLOSED** — pack forbids reopen |
| Recorded (IR) | 2026-12-04T00:05Z (UTC) |
| **IR verdict** | **VERIFIED_WITH_LIMITATIONS** |

### One-line summary

Phase A pack at `a6705f4…` is a refuse-first, HOLD-respecting PKCS#12 secret-safety contract suitable to gate Phase B; IR sustains S1–S8 / bag doctrine / canaries / ADR D1–D10 with resolved IR-O1…O5, while recording non-blocking limitations (unknown-bag table wording vs mixed-container policy; numeric budgets deferred; broken in-repo links to store-only gate docs).

---

## Disposition

| Field | Value |
|---|---|
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |
| **Blocking findings** | **None** for Phase A contract acceptance |
| **Phase B coding** | **Not authorized** by this IR alone — still needs coordinator Phase B grant |
| **Merge gate** | Docs pack may merge under human approval. **Do not** start parser/collector work from this PR alone. |
| **Non-blocking limitations** | L1–L4 below |

---

## Tip / scope challenge

| Check | Result |
|---|---|
| Exact tip SHA | **PASS** — `a6705f4becbc0763365aea2b11700b6c19292531` |
| Base `8c4da17` ancestor | **PASS** |
| Product/parser/collector/registry code in tipΔ | **None** — docs-only |
| Self-VERIFIED claim | **Absent** — pack correctly marked ready for IR only |

---

## Challenge matrix (mission checklist)

| # | Challenge | IR result |
|---|---|---|
| **1** | Private-key leakage paths (bytes, params, diagnostics, CBOM, tests) | **PASS** — S1/S8 cover obs/evidence/CBOM/failures/logs/exceptions; canaries AC-P12-02/03/13/15; C6 extension required. Residual: binary/base64 key markers beyond PEM must land in Phase B harness (threat residual already named). |
| **2** | Password handling (CLI/logs/fixtures/retry/empty; IR-O1) | **PASS** — S2–S5; empty-password-only default; no argv/env product defaults; fixtures empty/ephemeral. **IR-O1 resolved** below. |
| **3** | Partial extract vs whole-container refuse | **PASS** with **L1** — S7 + mixed-container steps 1–4 are sound (crisp cert+key → partial public + key refuse diagnostic; ambiguity → whole refuse). Table row for unknown OID contains an “unless already extracted” hedge that **conflicts** with mixed-container step 2; IR locks the **strict** reading (see IR-O5). |
| **4** | Malformed-container behavior | **PASS** — `MALFORMED_PKCS12`, `INTEGRITY_CHECK_FAILED`, AC-P12-06; no secret-echoing exception text. |
| **5** | Resource-exhaustion resistance | **PASS** with **L2** — contract requires file/bag/nesting/decode budgets; **numeric caps not specified** (correctly Phase B pin, but must be set before Phase B IR VERIFIED). |
| **6** | HOLD-lane boundaries | **PASS** — D10 + threat §6: no FIPS/hardware/CONFIRMED invent; no live cloud/K8s; no cert/key replace; no Model A/B merge; no verdict rewrite; JWKS remains queued. |
| **7** | Implementable without weakening existing collectors | **PASS** — sibling `pkcs12` (not `CERT_EXT` creep); documents certificates name-heuristic hazard; safe-fs / walk skip patterns reused. |
| **8** | Bag doctrine (shrouded/key/secret/unknown) | **PASS** — shrouded/key/secret refuse; certBag public extract; CRL out of MVP; unknown → refuse (strict). |
| **9** | `collectionSourceKind` ≠ provenance `sourceKind` | **PASS** — D2/D4; future `filesystem_pkcs12`; AC-P12-19 guard; Option A parallel. |
| **10** | IR-O1…O5 | **Resolved** — see next section (none are Phase A blockers; IR-O4 is a **Phase B merge blocker**) |

---

## IR-O1…O5 resolutions

| ID | Resolution | Phase B impact |
|---|---|---|
| **IR-O1** | **Empty-password-only MVP** for first Phase B PR. Optional `Pkcs12SecretProvider` is a documented extension behind AC-P12-05/14 — **not** required for MVP merge. | Non-blocking for Phase A; provider is follow-on ENG |
| **IR-O2** | **PKCS#12-only MVP**; JKS remains bound by the same secret-safety contract but ships as **follow-on** (same module or sibling) after PKCS#12 Phase B IR. | Non-blocking for Phase A |
| **IR-O3** | When JKS ships, prefer distinct **`filesystem_jks`** (operator honesty) unless a single-module design with explicit operator docs justifies reuse — do **not** overload `filesystem_x509`. | Deferred with O2 |
| **IR-O4** | Phase B MUST name a **single pinned** parse path and justify refuse/extract semantics **before** Phase B product merge. Dual-parser “best effort” remains forbidden. | **Phase B merge blocker** (not Phase A) |
| **IR-O5** | **Affirm strict doctrine:** if any unknown/unrecognized bag is present and cannot be proven non-key, **whole-container refuse** — **do not** emit cert observations from that file. Softening requires a new IR with evidence. | Normative; also remediates L1 reading |

---

## Limitations (non-blocking for Phase A)

| Id | Limitation |
|---|---|
| **L1** | `bag-classification.md` unknown-bag table “unless remaining certBags were already extracted” conflicts with mixed-container step 2. **IR-O5 wins.** Recommend editorial fix in a follow-up docs commit before Phase B coding (not required to accept this Phase A pack). |
| **L2** | Numeric budgets (max bags, nesting depth, decode expansion) are required but unspecified — Phase B must pin them in support contract / code. |
| **L3** | README links to `../cri-pkcs12-dependency-gate/` and `../cri-roadmap-recon/` are **store-present / in-repo-absent** on tip — broken relative links for GitHub readers. |
| **L4** | “Platform-conventional empty password equivalents” (D-SEC-01) is slightly underspecified — Phase B must enumerate exact unlock attempts. |

---

## Explicit non-findings

| Item | Why |
|---|---|
| Missing parser/collector on tip | Correct Phase A restriction |
| JWKS not included | Correct — RETAINED_IN_QUEUE |
| No assurance / live cloud / key replace | HOLD lanes respected |
| CL-06 reopen | Forbidden and restated |
| Worker self-VERIFIED | Not claimed |

---

## Phase B gate (reaffirmed)

Phase B coding opens only when **all** hold:

1. This IR disposition (**VERIFIED_WITH_LIMITATIONS**) accepted by coordinator  
2. Coordinator assigns Phase B implementation  
3. Implementer obeys S1–S8, bag doctrine (IR-O5 strict), canaries, D1–D10, IR-O1/O2 MVP scope  
4. IR-O4 parser pin named before Phase B merge  
5. Holds in D10 unchanged  

---

## Recommendation

**VERIFIED_WITH_LIMITATIONS** for CRI-DISCOVERY-PKCS12-01 Phase A on tip `a6705f4becbc0763365aea2b11700b6c19292531`. Contract is strong enough to guide refuse-first Phase B design. Do **not** merge as product implementation authorization. Do **not** start PKCS#12 parser work without a separate Phase B grant. Holds unchanged.
