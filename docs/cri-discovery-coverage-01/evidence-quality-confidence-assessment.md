# CRI-DISCOVERY-COVERAGE-01 — Evidence quality & confidence assessment

| Field | Value |
|---|---|
| Tip | `2c8592db1db6be315ac9d6072fbf688021074dc8` |
| Confidence SoT | `capabilities/discovery/confidence.ts` (`calibrateConfidence`) |
| CBOM emission SoT | `capabilities/discovery/cbom-aggregation.ts` — `confidencePolicy=per-evidence-only` |
| Contracts | COLLECT-01…05 · discovery-operator-sot-01 CBOM confidence contract |
| Forbidden claim | Calibrated probability · production accuracy · INV-CUST CONFIRMED · certification |

---

## 1. Confidence model (what tip actually emits)

| Property | Tip behavior |
|---|---|
| Nature | **Ordinal evidence bands** in `[0,1]` — honesty scores, not probabilities |
| Calibration | Band table + observation class; explicit `nonClaims` on every emission |
| Aggregation (discovery→CBOM) | **Per-evidence only** — no asset-level `Math.max` confidence |
| Policy property | `pqcmigrate:confidencePolicy=per-evidence-only` |
| Conflicting bands | All rows retained — no winner elevation |
| Legacy path | Assessment export may still attach component-level `pqcmigrate:confidence` — **orthogonal** to discovery bridge |

### Band inventory (collector-relevant)

| Band | Typical ordinal | Evidence class |
|---|---|---|
| `direct-x509-parse` | 0.95 | Certificates / Secret `tls.crt` parse path |
| `k8s-tls-secret-parse` | 0.90 | kubernetes-tls FS |
| `direct-tls-handshake` | 0.88 | Authorized live probe |
| `ssh-host-key-parse` / `telemetry-established` | ~0.85 | SSH pub / established passive |
| `tls-config-declared` / `ssh-config-declared` | ~0.70 | Declared config |
| `telemetry-incomplete` / source tiers / dependency-inferred | 0.35–0.70 | Weaker classes |
| `unknown-low` | floor | Fail-closed residual |

---

## 2. Evidence-quality axes (orthogonal — never collapse)

| Axis | Tip strength | Residual |
|---|---|---|
| **Integrity** | contentFingerprint / provenance digests on Option A collectors; C3 harness | tls-endpoint offline = shape-double (R1 EXT); source fingerprint = truncated text |
| **Provenance** | Option A on 4/8; `provenanceImpliesCertification=false` | 4 explicit C2 exemptions |
| **Observation honesty** | Kind locked per collector contract | Config/telemetry must not promote to direct |
| **Completeness** | Failures/partials structured; empty ≠ absence | Operator still may over-read empty inventory |
| **Confidence** | Per-evidence ordinal; COLLECT-05 closed CL-06 | Not calibrated; H1 observationId best-effort |
| **Assurance** | Explicit non-claims | CRI-00 blocks org CONFIRMED |

---

## 3. Quality by collector

| Collector | Integrity | Observation honesty | Confidence fit | Quality verdict |
|---|---|---|---|---|
| certificates | **Strong** (bytes + Option A) | Direct parse appropriate | High band justified for parse — not assurance | **High** lab evidence quality |
| kubernetes-tls | **Strong** (Secret file bytes → crt; key refused) | Config→parse honest | `k8s-tls-secret-parse` | **High** for FS Secret; **zero** for live API |
| tls-config | **Moderate** (config bytes; path refs unbound) | Declared-only locked | `tls-config-declared` | **Good** for policy declare; **weak** for material proof |
| ssh | **Strong**/moderate | Config ≠ session | Split key vs config bands | **Good** with session caveat |
| tls-endpoint | **Conditional** | Direct when live | Handshake band | **Offline harness ≠ live quality** (R1) |
| passive-network | **Moderate** (artifact hash) | Telemetry kinds | Completeness-sensitive bands | **Useful** with sensor bounds |
| source-code | **Weak–moderate** | Pattern ≠ use proof | Lower source bands | **Hint-grade** (accuracy review) |
| dependencies | **Weak** | Inferred | dependency-inferred | **Hint-grade** |

---

## 4. Confidence misuse risks (mitigated on tip docs)

| Misuse | Tip mitigation |
|---|---|
| Treat max confidence as asset score | Discovery CBOM forbids asset-level max (CL-06 closed) |
| Treat high band as CONFIRMED custody | Provenance non-claims + INV-CUST gate separate |
| Treat shape-double pass as live R1 | 04A + matrix mark EXTERNAL |
| Treat FS k8s-tls as cloud inventory | SoT-01 + known-limitations wording |
| Collapse integrity into confidence | Confidence contract axes table |

---

## 5. Evidence-quality residuals (not reopeners)

| Id | Residual | Class |
|---|---|---|
| EQ-01 | Ordinal ≠ calibrated (ADV-DISC-007 / L-DISC-IR-02) | Honesty lock |
| EQ-02 | Option A only 4/8 | Contractual partial |
| EQ-03 | COLLECT-05 H1 per-slot `observationId` best-effort | Hygiene L |
| EQ-04 | tls-config does not bind opened cert fingerprints | By design (K3-03) |
| EQ-05 | Source-code FP on comments; FN on nested deps | Accuracy partial |
| EQ-06 | Live R1 / third-party IV / BENCH | EXTERNAL / HOLD |

**Assessment:** Tip discovery evidence is **lab-strong and contract-honest** for registered local collectors, with **per-evidence confidence discipline** after COLLECT-05/SoT-01. It is **not** production-accuracy, org-authoritative, or live-cloud complete. Highest remaining *quality* hazard for operators is still **over-reading** exempt/external surfaces (R1, live API) — now correctly labeled; highest remaining *coverage* ENG lever is undeclared Apache TLS policy (see initiative).
