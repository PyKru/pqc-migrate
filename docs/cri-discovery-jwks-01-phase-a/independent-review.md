---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-DISCOVERY-JWKS-01 Phase A — Independent Review

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-JWKS-01` Phase A — threat model / public-JWK contract / private refusal / bounds / no-network / canaries / ADR |
| Role | Independent Reviewer `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` |
| Mode | Contract challenge only — **no** parser / collector / registry product code |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/71 |
| Branch | `cursor/discovery-jwks-01-phase-a-8d06` |
| Tip under review | `72b6acd857d53c48d095731b155397ef7acc9d63` (**MATCH**) |
| Baseline | `38ee7e3e571949b3af1753741b2d7e54b3cb3055` (ancestor **PASS**) |
| TipΔ | Docs-only under `docs/cri-discovery-jwks-01-phase-a/` (8 contract files + this IR) |
| Holds | CRI-00 · Phase 3 · BENCH — **unchanged** |
| CL-06 | **CLOSED** — pack forbids reopen |
| PKCS#12 L3 | **Not reopened** — residual acceptance undisturbed |
| Recorded (IR) | 2026-12-04T05:48Z (UTC) |
| **IR verdict** | **VERIFIED_WITH_LIMITATIONS** |

### One-line summary

Phase A pack at `72b6acd…` is a refuse-first, no-egress JWKS secret-safety contract suitable to gate Phase B; IR sustains public-JWK-only / private-refusal / bounded JSON / no-network / canaries / ADR D1–D11 with IR-O1…O6 dispositions, while recording non-blocking limitations (numeric budgets deferred; minor README open-decision wording drift; `.json` heuristic collision residual).

---

## Disposition

| Field | Value |
|---|---|
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |
| **Blocking findings** | **None** for Phase A contract acceptance |
| **Phase B coding** | **Not authorized** by this IR alone — still needs coordinator Phase B grant (D11) |
| **Merge gate** | Docs pack may merge under human approval. **Do not** start parser/collector work from this PR alone. |
| **Non-blocking limitations** | L1–L3 below |

---

## Tip / scope challenge

| Check | Result |
|---|---|
| Exact tip SHA | **PASS** — `72b6acd857d53c48d095731b155397ef7acc9d63` |
| Base `38ee7e3` ancestor | **PASS** |
| Product/parser/collector/registry code in tipΔ | **None** — docs-only (8 files under pack path) |
| Self-VERIFIED claim | **Absent** — pack correctly marked ready for IR only |
| Store ↔ repo parity | Pack files match except README prior-gate wording (store vs “not mirrored in this tip”) — non-blocking |

---

## Challenge matrix (mission checklist)

| # | Challenge | IR result |
|---|---|---|
| **1** | Public-JWK-only boundary; private/mixed refusal honesty | **PASS** — observation allowlist by `kty`; J1–J8; crisp mixed → partial public + `PRIVATE_JWK_REFUSED`; ambiguity → whole-file refuse; classify-then-refuse (not redact-last). **IR-O1/O2** resolved below. |
| **2** | No-network / no live OIDC / no remote fetch | **PASS** — hard refuse `jwks_uri` / OIDC discovery / `x5u` fetch / cloud/K8s JWKS APIs; URL strings recordable only; AC-JWKS-12; CVR/`jose` explicitly not discovery egress authority |
| **3** | Bounded JSON + resource exhaustion | **PASS** with **L1** — dimensions locked (file / keys / nesting / strings / decode / parse); hard fails + honesty under pressure; numeric caps deferred (IR-O4) |
| **4** | Algorithm-spoofing / malformed / oversized canaries | **PASS** — AC-JWKS-06…09, 19; alg/`kty` mismatch honesty; `alg=none` no upgrade; pollution hard-fail/ignore |
| **5** | Sibling collector vs existing without weaken | **PASS** — `collectorId=jwks` sibling; no CERT_EXT/PKCS creep; AC-JWKS-13/14; PKCS#12 **no changes**; tipΔ does not touch sibling collectors |
| **6** | `collectionSourceKind` vs provenance distinctness | **PASS** — future `filesystem_jwks` ≠ provenance `sourceKind`; Option A; AC-JWKS-18 guard |
| **7** | Open IR-O1…O6 | **Resolved** — see next section (IR-O4 is Phase B product-IR blocker, not Phase A blocker) |
| **8** | Phase A ≠ Phase B grant explicit | **PASS** — README + D11 + Phase B gate criteria; coding forbidden until separate coordinator grant |
| **9** | No PKCS12 L3 reopen / no hold / CL-06 / verdict rewrites | **PASS** — tipΔ confined to JWKS Phase A docs; L3 residual language undisturbed; holds/CL-06/historical verdicts forbidden to change |

---

## IR-O1…O6 resolutions

| ID | Resolution | Phase B impact |
|---|---|---|
| **IR-O1** | **Refuse `oct` members** (never emit `k`); whole-file refuse only if remaining members cannot be proven public-only / file is ambiguous. `oct` without `k` → refuse as incomplete secret-bearing. | Normative for MVP |
| **IR-O2** | **Affirm mixed-keyset partial public extract** when classification is crisp (parallel PKCS#12 S7); ambiguity → whole-file refuse (`AMBIGUOUS_JWK_STRUCTURE`). Softening ambiguity rule requires new IR. | Normative |
| **IR-O3** | **`x5c`:** inventory **leaf public cert metadata and/or fingerprint/count** via existing X.509 helpers when present; never private material; never `x5u` fetch. Full-chain inventory not required for MVP. | Normative preference |
| **IR-O4** | Phase B MUST pin exact integers for file / keys / nesting / string / decode(/optional wall-time) budgets **before** Phase B product IR VERIFIED. Dimensions already locked. | **Phase B product-IR blocker** (not Phase A) |
| **IR-O5** | Accept **both** top-level `{keys:[…]}` JWKS and **single JWK object** files under the same public/private rules; document in operator matrix. Filename hints never sufficient alone — content classification required. | Normative |
| **IR-O6** | Prefer **RFC 7638 thumbprint + bit length / `crv`** (and declared `alg`/`kty`) in observations; raw public `n`/`x`/`y` optional only under explicit string/size budgets. | Normative preference |

---

## Limitations (non-blocking for Phase A)

| Id | Limitation |
|---|---|
| **L1** | Numeric budgets (keys count, nesting, string length, decode expansion, optional wall-time) are required but unspecified — Phase B must pin before product IR VERIFIED (IR-O4). |
| **L2** | README “Open decisions” blurb lists “filename heuristics vs content sniff” / “CVR/`jose` fixtures” as if they were IR-O ids; ADR IR-O1…O6 numbering differs (content sniff folded into IR-O5; CVR separation is D7/D10). Editorial drift only — ADR wins. |
| **L3** | Broad `.json` candidate heuristic without content sniff would collide with non-JWKS JSON; pack already requires shape sniff / allowlist — Phase B must not weaken this into extension-only matching. |

---

## Explicit non-findings

| Item | Why |
|---|---|
| Missing parser/collector on tip | Correct Phase A restriction |
| No live OIDC | Correct — forbidden |
| No PKCS#12 product edits | Honored |
| CL-06 reopen / hold / verdict rewrite | Forbidden and restated |
| Worker self-VERIFIED | Not claimed |
| Phase B coding authorized | **Not** — D11 |

---

## Verdict rationale

All nine challenges pass for a Phase A contract pack. IR-O1/O2/O3/O5/O6 are dispositioned as normative MVP preferences; IR-O4 remains a Phase B product-IR pin requirement. Residual limitations are editorial/budget-deferral/heuristic honesty — none block Phase A acceptance. Therefore **VERIFIED_WITH_LIMITATIONS**.

**This IR does not authorize Phase B coding** and does not merge.

---

*CRI-DISCOVERY-JWKS-01 Phase A Independent Review — store + in-repo pack.*
