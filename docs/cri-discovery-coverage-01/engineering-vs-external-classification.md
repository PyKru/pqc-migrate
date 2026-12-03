# CRI-DISCOVERY-COVERAGE-01 — Engineering vs external classification

| Field | Value |
|---|---|
| Tip | `2c8592db1db6be315ac9d6072fbf688021074dc8` |
| Purpose | Separate **authorizable engineering** from **external / hold-gated** gaps so the next initiative cannot launder HOLD work as ENG |
| Prior pack | `docs/cri-next-engineering-discovery/` (baseline tip `91f33ef` — SoT ENG items now closed on this tip) |

Lane vocabulary: **ENG** · **ENG†** (needs product/threat-model grant) · **EXT** · **HOLD** · **CLOSED**.

---

## 1. Classification table

| ID | Gap / residual | Lane | Why |
|---|---|---|---|
| VG-DISC-01/02/03 (SoT honesty) | Operator matrix / K8s wording / CBOM interop docs | **CLOSED** | Landed SoT-01 `#64` @ tip; IR VERIFIED |
| BS-DISC-03 / K3-04 | Apache/`httpd` TLS config coverage | **ENG** | Local FS; same family as `tls-config`; documented deferred |
| BS-DISC-04 | PKCS#12 / JKS extract | **ENG†** | High secret risk — threat-model gate before impl |
| BS-DISC-05 | JWKS filesystem | **ENG†** | Lower PQC pressure; still needs collector mission |
| BS-DISC-06/07 / FN-03–05 | Source/deps accuracy residuals | **ENG** (honesty) or later accuracy mission | Not hold-gated; not “coverage complete” |
| EQ-03 / H1–H3 | COLLECT-05 hygiene | **ENG** hygiene L | Must **not** reopen CL-06 |
| VG-DISC-04 | Option A 4/8 | **ENG** partial by contract | Exemptions written — not silent defect |
| VG-DISC-06 | Durable Model B store | **ENG†** / deferred | Platform grant; merge still **HOLD** |
| BS-DISC-01 / R1 | Live tls-endpoint correctness | **EXT** | 04A left EXTERNAL; shape-double ≠ live |
| BS-DISC-02 | Live cloud / live K8s API | **HOLD** / local-first | ADV-DISC-009 |
| CRI-00 org CONFIRMED | Authority disposition | **HOLD** | EXTERNAL_HOLD; owners unknown |
| Phase 3 expansion / org authority | Product expansion | **HOLD** | Lab ≠ org-authoritative |
| BENCH-02 seal / 03/04 expand | Bench honesty land | **HOLD** | Unchanged |
| Model A/B merge | Dual inventory merge | **HOLD** by design | ADR 0002 / `refuseCrossModelMerge` |
| Auto cert replace | Production mutator | **HOLD** / FORBIDDEN | Not backlog |
| Certification / FIPS / hardware | Third-party attestation | **EXT** | Forbidden claim path |
| CL-06 / COLLECT-05 reopen | Aggregation defect | **CLOSED** | OBJECTIVE_ALREADY_SATISFIED |
| 04A R2–R5 + C6 | Harness residuals | **CLOSED** | IR VERIFIED |
| VG-PQM-01 | CONTRACTS orchestration path lag | **ENG** (out of discovery vertical) | Optional later; not selected here |
| Remote RI adapters enablement | `enabled: false` | **ENG†**/EXT grant | Not discovery coverage next |

---

## 2. Decision rules used

| Prefer as next ENG | Reject as next ENG |
|---|---|
| Tip-reproducible code↔doc↔limitation delta | Speculative product vision |
| Local-first, hold-safe authorization | CRI-00 / Phase 3 / BENCH disposition |
| Narrow acceptance + tests | Live cloud/API collectors |
| Coverage or honesty without CL-06 reopen | Reopening CLOSED residuals |
| Same-family vertical expansion with low secret risk | High secret-risk parsers without gate |

---

## 3. Selected lane for recommendation

**ENG** — Apache/`httpd` TLS terminator config coverage (K3-04 / BS-DISC-03 / FN-01).

Not selected despite ENG†/ENG availability: PKCS#12 (secret risk), JWKS (lower pressure), COLLECT-05 H1 (hygiene), PQM CONTRACTS (non-discovery), source-language expansion (accuracy mission shape).

Not selected by lane: all **EXT** / **HOLD** / **CLOSED** rows above.
