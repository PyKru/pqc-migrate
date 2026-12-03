# CRI-DISCOVERY-COVERAGE-01 — Cryptographic blind-spot register

| Field | Value |
|---|---|
| Tip | `2c8592db1db6be315ac9d6072fbf688021074dc8` |
| Rule | Tip-reproducible only — code / docs / tests / collect packs. No speculation. |
| Severity | **H** easy overclaim or large PQC-surface miss · **M** medium · **L** hygiene |
| Lane | **ENG** · **EXT** · **HOLD** |
| CL-06 | **Not a blind spot** — CLOSED |

---

## A. Active blind spots (discovery surfaces)

| ID | Sev | Lane | Blind spot | What tip *does* see | Reproduce |
|---|---|---|---|---|---|
| **BS-DISC-01** | H | **EXT** | Live `tls-endpoint` probe correctness | Shape-double conformance + authorized probe code path | 04A IR R1; adapter `mode: shape-double` |
| **BS-DISC-02** | H | **HOLD**/local-first | Live cloud / live K8s API crypto inventory | Filesystem `kubernetes-tls` Secret YAML only | ADV-DISC-009; zero cloud/kube clients in collectors |
| **BS-DISC-03** | M | **ENG** | Apache/`httpd` declared TLS policy | nginx + HAProxy via `tls-config` only | K3-04; no apache collector module; no `SSLEngine` fixtures |
| **BS-DISC-04** | M | **ENG**† | PKCS#12 / JKS / PFX public-cert extract | PEM/DER via `certificates` only | COLLECT-03 selection rank 2 deferred (secret risk) |
| **BS-DISC-05** | M | **ENG**† | Static JWKS / OIDC keyset files | — | COLLECT-03 selection rank 3 deferred |
| **BS-DISC-06** | M | **ENG** (honesty) | Source languages outside TS/JS/Py/Go/Java; nested deps | Narrow regex + root manifests | `source-code.ts` extensions; source-code accuracy review FN |
| **BS-DISC-07** | M | **ENG** (honesty) | Runtime use / negotiated session from config or manifests | Declared/inferred observation kinds only | known-limitations; observationKind contracts |
| **BS-DISC-08** | M | **EXT**/HOLD | SoftHSM / PKCS#11 / hardware HSM inventory as hardware truth | Lab fixtures only | SoftHSM≠hardware lock; certification forbidden |
| **BS-DISC-09** | L | **ENG** hygiene | COLLECT-05 H1–H3 (observationId alignment, discoverySources order, test-count) | Full indexed evidence emission | COLLECT-05 IR residuals — **not** CL-06 reopen |
| **BS-DISC-10** | L | **EXT**/HOLD | Third-party CBOM IV / BENCH-04 tip honesty land | Local schema CI | ADV-DISC-008; BENCH hold |

† Needs explicit collector mission + secret-safety / threat-model gate; not automatic next step.

---

## B. Closed or non-blind (do not re-open as misses)

| Item | Why not a blind spot now |
|---|---|
| Operator omission of `kubernetes-tls` / `tls-config` | Closed by SoT-01 @ tip `#64` |
| Live-vs-FS K8s wording | Closed — limitations distinguish ADV-DISC-009 live API from FS collector |
| CL-06 first-bridged-only CBOM props | Closed by COLLECT-05 |
| COLLECT-04A R2–R5 + C6 harness residuals | IR VERIFIED closed |
| Model A/B unmerged inventories | **By design** (ADR 0002) — dual SoT, not a silent miss |
| Auto production cert replace | **FORBIDDEN** — not coverage backlog |

---

## C. Cross-surface confusion hazards (operator)

| Hazard | Correct reading |
|---|---|
| “K8s TLS covered” ⇒ live cluster inventory | **False** — FS Secret manifests only |
| “tls-config found cert path” ⇒ cert parsed | **False** — path refs not opened |
| “Conformance green for tls-endpoint” ⇒ live R1 done | **False** — shape-double ≠ live |
| “High confidence” ⇒ calibrated accuracy / assurance | **False** — ordinal band only |
| “No observations” ⇒ no crypto present | **False** — incomplete roots / failures ≠ absence proof |

---

## D. Ranking for coverage initiative selection

1. **ENG coverage expansion** — BS-DISC-03 (Apache/`httpd` TLS config) — same family as shipped `tls-config`, low secret risk, tip-documented deferred.  
2. **Keep EXTERNAL visible** — BS-DISC-01 (R1), BS-DISC-02 (live cloud/K8s).  
3. **Grant-gated later** — BS-DISC-04/05 (PKCS#12/JWKS).  
4. **Honesty residuals** — BS-DISC-06/07 (document + optional later hardening).  
5. **Do not schedule from this pack alone** — holds, CL-06 reopen, hardware claims, BENCH seal.
