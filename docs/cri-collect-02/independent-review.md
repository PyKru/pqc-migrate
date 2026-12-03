---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-COLLECT-02 — Independent review (Stage 2 / kubernetes-tls)

| Field | Value |
|---|---|
| Task | **CRCR-63** / Stage 2 after `CRI-SEC-REVIEW-02` |
| Vertical | **Kubernetes TLS Secret filesystem** (`kubernetes-tls`) |
| Role | **Independent Reviewer** (adversarial; **do not merge**) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/52 |
| Branch | `cursor/cri-sec-review-02-stage1-ae52` |
| **Reviewed tip** | `2703460f434e690caf9463a50fd478f1140b2429` |
| Parent | `ecd9f4a` (Stage 1 IR land) ← `5fcb0e1` (SEC Stage 1) |
| IW pack challenged | [`implementation-report.md`](./implementation-report.md) · [`contract-extension.md`](./contract-extension.md) · [`known-limitations.md`](./known-limitations.md) · [`operator.md`](./operator.md) · [`README.md`](./README.md) |
| Recorded | 2026-12-03T09:04Z (UTC) |
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |

### Verdict rationale (one line)

Tip `2703460` adds a Model B `kubernetes-tls` filesystem Secret vertical that correctly uses `filesystem_k8s_tls` ≠ provenance `automated_harness`, binds INV-CUST to Secret **file** bytes (distinct from cert `fingerprintSha256`), refuses private-key material, stays PARSED_FROM_CONFIGURATION / non-live / non-SoftHSM, and does not open Model A/B merge — residuals are honesty-locked parser/scope limits, not false-positive honesty failures.

---

## 1. Tip / scope gate

| Check | IR |
|---|---|
| Origin PR #52 head | `2703460f434e690caf9463a50fd478f1140b2429` (**exact**) |
| Vertical distinct from SSH | **Yes** — new `discovery/collectors/kubernetes-tls.ts` |
| Live K8s / cloud API client | **Absent** |
| SoftHSM / hardware claims | **Absent** (explicit non-claims only) |
| Dual-inventory merge | **Not opened** |
| Boundaries | **595** edges · unexpected **[]** · missingSot **[]** · head `2703460` |
| Suites | k8s-tls **10/10** · SSH+certificates **18/18** · IR adversarial **4/4** |

---

## 2. Adversarial challenge matrix

### 2.1 False ± — **PASS**

| Probe | IR |
|---|---|
| Lab `kubernetes.io/tls` Secret | Emits ≥1 certificate asset (**false+** path) |
| Opaque Secret without `tls.crt` | **No** asset; extract → `null` |
| ConfigMap / empty `tls.crt` | **No** assets |
| Private-key PEM as `tls.crt` | **0** assets + `PRIVATE_KEY_REFUSED` |
| Idempotent observationIds | Same across runs |

### 2.2 Provenance — **PASS**

| Lock | IR |
|---|---|
| `collectionSourceKind` | `filesystem_k8s_tls` |
| Provenance `sourceKind` | `automated_harness` (**never** collection profile) |
| Bridge refuse `filesystem_k8s_tls` as provenance | **Throws** |
| Evidence ref kind | `discovery-k8s-tls-secret-artifact` |
| `trustClass` | `locally_reproducible` |
| `provenanceImpliesCertification` | **false** |
| CBOM props | collection + provenance pointers; **no** MAC/HMAC |

### 2.3 Freshness / observation honesty — **PASS**

Observation kind **`PARSED_FROM_CONFIGURATION`** (weaker than certificates `DIRECTLY_OBSERVED` .pem paths) — locked. Notes state not live API. Method `k8s-tls-secret-x509-parse`. Confidence band ordinal (`k8s-tls-secret-parse`).

### 2.4 Private key refusal — **PASS**

| Path | IR |
|---|---|
| File looks like private key without `tls.crt` | Refused |
| Decoded `tls.crt` contains private-key PEM | `PRIVATE_KEY_REFUSED` |
| Lab fixture `tls.key` placeholder | Not decoded / not inventoried |

### 2.5 INV-CUST binding — **PASS**

| Check | IR |
|---|---|
| `contentFingerprint` | SHA-256 of **Secret YAML file bytes** |
| Provenance digest | Equals file fingerprint |
| Receipt `contentSha256` | Equals file fingerprint |
| Cert `fingerprintSha256` | **Distinct** from file bind (decoded tls.crt DER) |
| Exposure without receipts | **UNKNOWN** / untrusted |
| Exposure with matching receipts | **CONFIRMED_AFFECTED** / trusted |

### 2.6 Model A/B SoT — **PASS**

Collector is Model B only; ADR 0002 / dual-inventory merge not opened; `refuseCrossModelMerge` still throws. No second inventory SoT invented.

### 2.7 No live cloud — **PASS**

No Kubernetes client / kubeconfig / API calls in vertical. ADV-DISC-009 deferred; operator + notes explicit.

### 2.8 SoftHSM ≠ hardware — **PASS**

No SoftHSM-as-hardware claim; `pqmFacadeAuthorizesProductionMigration()===false`; holds text preserves SoftHSM ≠ hardware.

---

## 3. Findings

### Blocking
**None.**

### Limitations (accepted — WITH_LIMITATIONS)

1. **K2-02** PARSED_FROM_CONFIGURATION honesty (weaker than DIRECTLY_OBSERVED cert files).  
2. **K2-03** Not live Kubernetes API inventory.  
3. **K2-04** Minimal YAML extract — exotic folded forms may miss.  
4. **K2-05–K2-08** Provenance ≠ CONFIRMED; CBOM first-row props; no durable Model B store; collectors under `discovery/collectors/`.  
5. **K2-09** Stage 1 CodeQL dashboard still **PENDING_AUTH** — not claimed cleared.  
6. Hygiene: Stage 1 IR landed in repo docs on this PR lineage — acceptable packaging.

---

## 4. Challenge of IW packaging

| IW claim | IR |
|---|---|
| Filesystem Secret vertical ≠ live API | **Confirmed** |
| INV-CUST = Secret file bytes; cert fp distinct | **Confirmed** |
| Private keys refused | **Confirmed** |
| SSH / certificates unregression | **Confirmed** (18/18) |
| SoftHSM / dual-merge / READY non-claims | **Confirmed** |
| Self-PENDING for IR | Appropriate — this file is acceptance |

---

## 5. Holds (unchanged)

CRI-00 **EXTERNAL_HOLD** · product Phase 3 / BENCH expansion **NOT_AUTHORIZED** · FORBIDDEN auto-replace · no rename · no prod crypto · SoftHSM ≠ hardware · never emit `CONTINUOUS_INGESTION_READY` · no dual-inventory merge · ADV-DISC-009 live/cloud deferred · CodeQL alerts not claimed cleared.

---

## 6. Bottom line

**VERIFIED_WITH_LIMITATIONS** on tip `2703460f434e690caf9463a50fd478f1140b2429`.

`kubernetes-tls` filesystem Secret collector survives independent challenge on false ±, provenance, freshness, private-key refusal, INV-CUST binding, Model A/B SoT separation, no-live-cloud, and SoftHSM≠hardware. **IR did not merge.**
