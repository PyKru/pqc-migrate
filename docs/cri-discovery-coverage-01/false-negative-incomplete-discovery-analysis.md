# CRI-DISCOVERY-COVERAGE-01 — False-negative & incomplete-discovery analysis

| Field | Value |
|---|---|
| Tip | `2c8592db1db6be315ac9d6072fbf688021074dc8` |
| Rule | Incomplete discovery ≠ proof of absence. Empty/partial runs must not be marketed as full estate coverage. |
| Sources | known-limitations · COLLECT-02/03/05 limitations · source-code accuracy review · conformance exemptions · SoT-01 contracts |

---

## 1. Incomplete-discovery classes

| Class | Meaning | Tip signal |
|---|---|---|
| **Scope miss** | Crypto outside included collectors / roots | `includeCollectors`, scoped FS roots, telemetry roots unset |
| **Parser miss** | Material present but extract fails | Exotic YAML (K2-04); nginx `include`/`if`/`map` (K3-05) |
| **Vertical miss** | No collector for surface | Apache, PKCS#12, JWKS, live API |
| **Semantic miss** | Observed weaker class than reality | Config/deps never prove runtime; advertise≠negotiate |
| **Harness miss** | Offline test green without live truth | tls-endpoint shape-double (R1) |
| **Bridge miss** | Inventory row unbridged / id alignment soft | `bridged=false` retained; H1 observationId best-effort |

---

## 2. False-negative register (reproducible)

| ID | Surface | FN mechanism | Severity | Lane |
|---|---|---|---|---|
| **FN-01** | Apache/`httpd` SSL directives | `tls-config` matches nginx/HAProxy only — Apache estates emit zero config assets | **M–H** (where Apache is edge) | **ENG** |
| **FN-02** | PKCS#12 / JKS truststores | No collector; PEM-only `certificates` skips containers | **M** | **ENG**† |
| **FN-03** | Languages outside supported set | `source-code` extensions closed set — Rust/PHP/Ruby/etc. silent | **M** | **ENG** honesty |
| **FN-04** | Nested / non-root manifests | Dep collector root-oriented — nested `package.json` missed (accuracy review) | **M** | **ENG** honesty |
| **FN-05** | Alias / dynamic / reflection crypto use | Regex API shapes only — no AST/reachability (L-DISC-IR-04) | **M** | **ENG** honesty |
| **FN-06** | Live cluster Secrets not on disk export | FS `kubernetes-tls` never queries API | **H** if operator expects live | **HOLD**/EXT |
| **FN-07** | Cloud ACM / LB / KMS material | No cloud collectors | **H** enterprise cloud | **HOLD**/EXT |
| **FN-08** | TLS 1.3 named group / full suite matrix | Probe budget + Node limits; config declare ≠ negotiate | **M** | Partial / EXT for live |
| **FN-09** | Cert path present only in terminator config | `tls-config` records path string — does not open → no X.509 asset from that path alone | **M** (by design) | Locked honesty — pair with `certificates` roots |
| **FN-10** | Passive NetFlow-only estates | NetFlow alone ≠ TLS semantics | **M** | Documented |
| **FN-11** | OpenSSL absent on host | Cert signature extract omit fail-closed (L-DISC-IR-06) | **L–M** | Environmental |
| **FN-12** | Unauthorized tls-endpoint | No default scan without `authorizeTls` | **Expected** fail-closed | Security honesty |

† Secret-risk gated.

---

## 3. False-positive / over-claim siblings (context)

Incomplete discovery analysis must track the dual failure mode:

| Sibling | Example | Tip control |
|---|---|---|
| FP source patterns | Python comment matched as ECDSA use | Accuracy review; lower source bands |
| Overclaim live from FS | Treating k8s-tls as cluster inventory | SoT-01 wording |
| Overclaim CBOM confidence | Asset max confidence | COLLECT-05 per-evidence-only |
| Overclaim conformance | Shape-double as R1 | 04A EXTERNAL residual |

---

## 4. Incomplete ≠ closed gap

| Situation | Correct disposition |
|---|---|
| CollectorFailure / partial / skipped | Honest incomplete — retain failures |
| Zero observations under empty roots | **Not** “estate has no crypto” |
| Unbridged evidence | Slot retained `bridged=false` — not discard |
| Deferred Apache (K3-04) | Documented vertical miss — candidate ENG |
| ADV-DISC-009 live API | Accepted authorization boundary — not silent FN in FS collector |

---

## 5. Implications for next engineering

The largest **authorizable, tip-documented vertical FN** remaining after SoT-01 is **FN-01 (Apache/`httpd` TLS config)**. Live/cloud FNs (FN-06/07) stay HOLD/EXT. Hint-grade source/deps FNs (FN-03–05) are honesty residuals — improve only under accuracy missions, not as silent “coverage complete” claims.

See [`prioritized-next-engineering-initiative.md`](./prioritized-next-engineering-initiative.md).
