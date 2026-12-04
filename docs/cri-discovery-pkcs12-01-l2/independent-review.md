---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-DISCOVERY-PKCS12-01 L2 — Independent Review

| Field | Value |
|---|---|
| Mission | Phase B IR **L2** adversarial hardening (budget / CRL canaries + wipe honesty docs) |
| Role | Independent Reviewer `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` |
| Mode | Challenge only — no product redesign by IR |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/70 |
| Branch | `cursor/discovery-pkcs12-01-l2-canaries-859f` |
| Tip under review | `9a69067e97b9307906978bea0d78daa95d1cc69c` (**MATCH**) |
| Base | `5d4c88b7f7f42075d1efe30997c9a87aad4f5ef7` (ancestor **PASS**) |
| Prior Phase B IR | [`../cri-discovery-pkcs12-01-phase-b/independent-review.md`](../cri-discovery-pkcs12-01-phase-b/independent-review.md) — **VERIFIED_WITH_LIMITATIONS** (L1 closed; L2/L3 were open) |
| Gate budgets | Phase B gate §6 — nest4 / bags64 / expand4MiB / wall 2s / file scope 2MiB |
| Recorded (IR) | 2026-12-04T00:38Z (UTC) |
| **IR verdict** | **VERIFIED_WITH_LIMITATIONS** |

### One-line summary

Tip `9a69067…` closes Phase B **L2** with real BAG_COUNT / DECODE_TOO_LARGE / CRL-only adversarial fixtures and honest S6 wipe docs; wall-time canary is **Date.now mock-only** (deterministic, not a live 2s soak) — retained as non-blocking **L-WALL**; Phase B historical verdict and collector secret-safety unchanged.

---

## Disposition

| Field | Value |
|---|---|
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |
| **Blocking findings** | **None** |
| **Phase B L2 (missing canaries)** | **CLOSED** |
| **Phase B L3 (pkijs heap wipe)** | **Still OPEN** — better documented; no unsupported zeroization claim |
| **Merge** | Human approval may proceed. **Do not merge as IR action.** |
| **Self-VERIFIED** | **Absent** — worker report “Not VERIFIED” |

---

## Tip / scope challenge

| Check | Result |
|---|---|
| Exact tip `9a69067…` | **PASS** |
| Base `5d4c88b…` ancestor | **PASS** |
| TipΔ | Fixtures + 4 tests + wipe/operator/known-limitations docs + parse `finally` comment only |
| Collector redesign | **None** — budgets pre-existed; no bag/password/pin change |
| Worker tip SHA in impl report | Stale (`181828a` vs HEAD `9a69067`) — docs-only drift; non-blocking |

---

## Challenge matrix

| # | Challenge | IR result |
|---|---|---|
| **1** | Canaries actually exercise budgets (not just message strings) | **PASS** — `buildBagCountBombP12(maxBagCount+1)` walks 65 SafeBags → live `bagTotal` trip; `buildDecodeTooLargeP12` (~2.2MiB+ opaque `crlBag` payloads) with `maxFileBytes: 5_000_000` so parse `decodeBytes` (not safe-fs) trips `DECODE_TOO_LARGE`; zero pkcs12 assets |
| **2** | Wall-time canary honesty (mock vs real) | **PASS with L-WALL** — `Date.now` stub arms `deadlineMs` then advances past `maxDecodeMs` so walk returns `PARSE_BUDGET`. Deterministic and path-honest; **does not** prove wall-clock soak under real load |
| **3** | CRL-only refuse/skip matches bag doctrine | **PASS** — `buildCrlOnlyP12` → `CRL_BAG_SKIPPED`, no cert obs; aligns Phase A `crlBag` out-of-MVP + parse path when `crlSkipped && certDers.length===0` |
| **4** | No private-key leakage in new fixtures/diagnostics | **PASS** — L2 fixtures use opaque `crlBag` OIDs (no key/shrouded/password material); C6 PKCS canaries clean on collector results; wall-time parse JSON scanned for password/B64/HEX markers |
| **5** | Wipe docs do not claim zeroization | **PASS** — `wipe-honesty.md` + operator guide + known-limitations explicitly **non-claim** scrubbing `pkijs.PFX` internals / FIPS / anti-forensics |
| **6** | No silent rewrite of Phase B historical verdict / assurance | **PASS** — Phase B IR remains **VERIFIED_WITH_LIMITATIONS**; no assurance/hold/verdict edits in tipΔ |
| **7** | No collector redesign / secret-safety weaken | **PASS** — parse delta is S6 honesty comment only; refuse-first bag doctrine / empty-pw MVP / pin untouched |
| **8** | Existing 19 + new canaries green; tsc; conformance | **PASS** — pkcs12 suites **23/23**; `tsc --noEmit` **0**; conformance harness **2 files / 26 tests PASS** (worker “10/10” not reproduced as a count; suite green) |

---

## Limitations (non-blocking)

| Id | Limitation | Status |
|---|---|---|
| **L-WALL** | Wall-time canary uses `Date.now` mock rather than a real ≥2s decode soak. Code path for `PARSE_BUDGET` is exercised; live wall-clock enforcement under pathological CPU remains unsoak-tested. | **OPEN** (accepted) |
| **L3** (Phase B carry-forward) | pkijs heap wipe residual — documented, not remediated as zeroization. | **OPEN** (out of L2 close scope) |

---

## Explicit non-findings

| Item | Why |
|---|---|
| Budget codes asserted without oversized fixtures | Bag-count and decode fixtures construct over-cap inputs |
| CRL invent / complete truststore claim | CRL-only refuses with `CRL_BAG_SKIPPED` |
| Zeroization marketing | Docs forbid the claim |
| Phase B IR upgraded to VERIFIED | Not rewritten |
| Password provider / JKS / JWKS | Out of tipΔ |

---

## Local verification (IR)

| Command | Result |
|---|---|
| Tip SHA | `9a69067e97b9307906978bea0d78daa95d1cc69c` |
| Ancestor of `5d4c88b` | PASS |
| `vitest` pkcs12 + collection-source-kind | **23/23 PASS** |
| `vitest` discovery conformance | **26 PASS** |
| `npx tsc --noEmit` | **exit 0** |

---

## Verdict rationale

Phase B L2 gap (missing BAG_COUNT / DECODE / wall / CRL canaries) is closed with fixtures that trip real budget counters for bag-count and decode expansion, plus CRL-only doctrine coverage and honest wipe documentation. The wall-time canary’s mock-only nature is an explicit residual (**L-WALL**), so the verdict remains **VERIFIED_WITH_LIMITATIONS** rather than clean VERIFIED. No escalate; no merge by IR.

---

*CRI-DISCOVERY-PKCS12-01 L2 Independent Review — store + in-repo pack.*
