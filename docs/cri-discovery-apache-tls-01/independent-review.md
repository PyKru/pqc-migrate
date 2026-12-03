---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-DISCOVERY-APACHE-TLS-01 — Independent review

| Field | Value |
|---|---|
| Mission | **CRI-DISCOVERY-APACHE-TLS-01** (K3-04 / BS-DISC-03 / FN-01) |
| Role | Independent Reviewer `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` |
| Worker | `bc-a5e70090-36e3-5ef9-9f31-5d125039100b` (not self-accepted) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/66 |
| Branch | `cursor/discovery-apache-tls-01-100b` |
| Worker tip reviewed | `3dae67dc0d685d875aa08ada47640aa2a807e734` |
| Base tip | `8b8e7482c7a6f59b7400e778fb5a72355ec5ab12` (ancestor **PASS**) |
| Mode | Config-declared FS Apache/`httpd` SSL only — **no** live TLS / cloud |
| Holds | CRI-00 · Phase 3 · BENCH — **unchanged** |
| CL-06 | **CLOSED** — bridge/aggregation untouched in tipΔ |
| Recorded (IR) | 2026-12-03T23:28Z (UTC) |
| **IR verdict** | **VERIFIED** |

### One-line summary

Sibling collector `apache-tls` on tip `3dae67d…` correctly closes K3-04 as config-declared inventory (bounded Include graph, private-key refuse, Option A provenance, `tls-config-declared` confidence, CBOM per-evidence-only) with regressions green — **no live TLS**; merge remains human-gated.

---

## Disposition

| Field | Value |
|---|---|
| **Verdict** | **VERIFIED** |
| **Blocking findings** | **None** |
| **Merge gate** | May merge under normal review after human approval. **Do not** treat as live TLS / cloud authorization. Holds unchanged. |
| **Non-blocking residuals** | See § Residuals below |

---

## Challenge results

| # | Challenge | Result |
|---|---|---|
| 1 | Exact tip SHA `3dae67dc0d685d875aa08ada47640aa2a807e734`; base `8b8e748` ancestor | **PASS** |
| 2 | Parsing correctness (mission-closed SSL directive set) | **PASS** — line-oriented extract; SSL markers + Include-only entries; null without markers |
| 3 | Directive precedence / merge | **PASS** with residual — arrays unique-preserve; scalars last-seen; cross-include `sslEngineConflict` notes; **within-file** SSLEngine flip is silent last-wins (see residuals) |
| 4 | Include graph safety | **PASS** — depth 8 / files 64 / glob 32; shell/env/`$` refused; out-of-scope refused; symlink refuse; cycle via `visited`; IncludeOptional missing quiet |
| 5 | Private-key non-access | **PASS** — path refs never opened; PEM body in entry/include → `PRIVATE_KEY_REFUSED`; no asset |
| 6 | Evidence preservation / provenance | **PASS** — `filesystem_apache_tls` ≠ `automated_harness`; Option A overlay; certification false; entry-file fingerprint |
| 7 | Confidence | **PASS** — band `tls-config-declared`; ordinal ≤ 0.7; no inflation |
| 8 | Resource bounds | **PASS** — scope maxFileBytes / maxDepth / maxFiles; INCLUDE_BUDGET; FILE_TOO_LARGE partial |
| 9 | FP/FN honesty | **PASS** — coexist with `tls-config` without merge; no negotiated/runtime fields; absence ≠ proof; exotic Include → partial |
| 10 | CBOM / CL-06 | **PASS** — per-evidence-only; no path-ref `dependsOn` to certificates; aggregation/bridge diff empty vs base |
| 11 | Regressions | **PASS** — see suites |
| 12 | Registry / operator matrix | **PASS** — 9 ids including `apache-tls`; matrix ⊇ registry; K3-04 closed in COLLECT-03 limitations |

---

## Suites (IR re-ran @ tip)

| Suite | Result |
|---|---|
| `apache-tls-discovery-01.test.ts` | **19**/19 |
| `discovery-engine/conformance/` | **26**/26 |
| `tls-config-collect-03` + COLLECT-05 aggregation + SoT-01 honesty + orchestrator extract | **35**/35 |
| **Total (handoff set)** | **80**/80 |

---

## Residuals (non-blocking)

| Id | Note |
|---|---|
| **R1** | `configuration-resolution.md` asks conflicting `SSLEngine` to be noted; **cross-include** `mergeExtract` emits `sslEngineConflict`, but **within a single file** last-wins without a note. Acceptable for VERIFIED; optional follow-up honesty test. |
| **R2** | Candidate walk admits any file under path segments `tls`/`apache`/`httpd`/… (then content-gated). Slightly broad; not a safety defect. |
| **R3** | Line-oriented parse is not full `httpd -t` / expression language — correctly documented as not complete dump equivalence. |

---

## Explicit non-findings

| Item | Why |
|---|---|
| Live TLS / cloud inventory | Not implemented; non-goals locked |
| CL-06 reopen | Product bridge untouched |
| Model A/B merge | Separate discoverySources; ADR 0002 intact |
| Certification / FIPS / CONTINUOUS_INGESTION_READY | Not claimed |
| Folding Apache into `tls-config` | Correctly avoided — sibling collector preserves COLLECT-03 boundary |

---

## Recommendation

**VERIFIED** for CRI-DISCOVERY-APACHE-TLS-01 on worker tip `3dae67dc0d685d875aa08ada47640aa2a807e734`. Config-declared only; no live TLS. Holds unchanged. Do not merge without approval.
