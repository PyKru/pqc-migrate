# Mandatory adversarial acceptance matrix

**Commit:** `482f113` · **Probe:** `npx tsx scripts/passive-network-independent-review-probe.ts`  
**Evidence:** `docs/evidence/discovery/passive-network-review/acceptance-probe-results.md`

| ID | Scenario | Result | Notes |
|----|----------|--------|-------|
| PASS-ADV-01 | TCP/443 NetFlow w/o TLS metadata | **PASS** | No cryptographicEvidence |
| PASS-ADV-02 | JA3-only | **PASS** | |
| PASS-ADV-03 | JA4-only | **PASS** | |
| PASS-ADV-04 | TLS 1.3 cipher w/o KEX | **PASS** | Limitation recorded |
| PASS-ADV-05 | Offer PQC / select classical | **PASS** (post SEM-01 impl.) | Offers modeled; selected classical; no negotiated PQC — historical review was PARTIAL |
| PASS-ADV-06 | ClientHello / incomplete | **PARTIAL** | Status failed/incomplete but TLS asset still created |
| PASS-ADV-07 | Sig capabilities ≠ negotiated | **PARTIAL** | Preferences unused; opaque sigalg mapping |
| PASS-ADV-08 | Multi-service one IP | **PASS** | SNI split |
| PASS-ADV-09 | Multi-sensor same conn | **PASS** | |
| PASS-ADV-10 | Conflicting sensors | **PARTIAL** | Evidence kept; no conflicts[] |
| PASS-ADV-11 | Malformed Zeek | **PARTIAL** | Safe continue; weak failure accounting |
| PASS-ADV-12 | Malformed Suricata | **PASS** | |
| PASS-ADV-13 | Oversized | **PASS** | |
| PASS-ADV-14 | Symlink escape | **PASS** | |
| PASS-ADV-15 | Artifact modified after import | **PASS** (post integrity impl.) | Historical FAIL; re-hash API detects mutation — Medium |
| PASS-ADV-16 | Duplicate import idempotent | **PASS** | |
| PASS-ADV-17 | Stale observation | **PARTIAL** | No recency preference |
| PASS-ADV-18 | Passive-only vendor appliance | **PASS** | |
| PASS-ADV-19 | Intelligence param mismatch | **PASS** | Via intelligence suite |
| PASS-ADV-20 | Unknown/GREASE group | **PASS** | Opaque, not PQC |

### Extra independent cases

| ID | Result | Severity if failed |
|----|--------|--------------------|
| PASS-REV-ALG-01 (cert PK vs hybrid KEX algorithm field) | **PASS** (post SEM-02 impl.) | Historical independent review: **FAIL**; remediation separates KEX vs cert PK |
| PASS-REV-NETFLOW-ENRICH | **PASS** | — |
