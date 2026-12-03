---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-COLLECT-02 — Independent review (Phase 3)

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **3** |
| Slice | **CRI-COLLECT-02** SSH filesystem provenance vertical |
| Role | **Independent Reviewer** (adversarial; **do not implement Phase 4**) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/49 (**draft**) |
| Branch | `engineering/cri-integrated-platform-evolution` |
| **Reviewed tip** | `2c5ad953a4bc1083bf99caf7c49b1ae70736b599` |
| Base lineage | `067d684` (baseline) → this slice |
| IW pack challenged | [`collector-audit.md`](./collector-audit.md) · [`contract-extension.md`](./contract-extension.md) · [`implementation-report.md`](./implementation-report.md) · [`known-limitations.md`](./known-limitations.md) |
| Freeze | `CRI_COLLECT_02_COLLECTOR_EXPANSION` |
| Recorded | 2026-12-03T07:39Z (UTC) |
| **Verdict** | **REMEDIATION_REQUIRED** |
| **Phase 4 Model A** | **BLOCKED** until §6 remediations land + IR re-check |

### Verdict rationale (one line)

SSH Option A overlay correctly keeps `filesystem_ssh` ≠ provenance `sourceKind`, `PARSED_FROM_CONFIGURATION`, private-key refusal, certification-false, and passive-network untouched — but **ssh-host-key** `contentFingerprint` hashes parsed key material while provenance/`sourceReference` and INV-CUST bind the **file path**, so digests disagree and INV-CUST cannot authorize CONFIRMED; IW’s “INV-CUST gate enforced” claim is incomplete and provenance path+digest honesty fails adversarial challenge.

---

## 1. Tip / scope gate

| Check | IR |
|---|---|
| Origin PR #49 `head` | `2c5ad953a4bc1083bf99caf7c49b1ae70736b599` (**exact**) |
| Draft | **Yes** |
| Slice files | `capabilities/discovery/ssh-provenance.ts`, `discovery/collectors/ssh.ts`, compat re-export, tests, operator/docs pack (+ Phase 2 R1 tip-pin docs) |
| Passive-network / SoftHSM / Model A / tls / cloud | **Not modified** in collector code |
| Suite | **198** files · **1197** passed · **3** skipped |
| Boundaries | **584** / Phase-0 **352** · unexpected **0** · TX-DEP-006 `cvr→migration` **0** |

---

## 2. Adversarial challenge matrix

### 2.1 sourceKind collision — **PASS**

| Probe | IR |
|---|---|
| Live lab SSH evidence | `collectionSourceKind=filesystem_ssh` · provenance `sourceKind=automated_harness` |
| Forced `provenanceSourceKind: "filesystem_ssh"` | **Throws** (`collection profile filesystem_ssh must not be written…`) |
| CBOM | Emits both kinds distinctly; no MAC secrets |
| Unit gap | Named test does not assert the throw path (only default harness) — non-blocking vs runtime guard |

### 2.2 Private key refusal — **PASS**

Lab/temp file with `BEGIN OPENSSH PRIVATE KEY` → **0** SSH assets · `PRIVATE_KEY_REFUSED` partial. Unit **PASS**.

### 2.3 `PARSED_FROM_CONFIGURATION` vs `DIRECTLY_OBSERVED` — **PASS**

All SSH assets on tip lab: observationKind **only** `PARSED_FROM_CONFIGURATION` (no silent upgrade to `DIRECTLY_OBSERVED`). Bridge comments lock weaker honesty vs certificates.

### 2.4 provenance ≠ certification — **PASS**

`trustClass=locally_reproducible`; `provenanceImpliesCertification === false` on live + bridge.

### 2.5 Passive-network untouched — **PASS**

`git diff 067d684..2c5ad95` has **no** `discovery/collectors/passive-network/**` changes; `ssh.ts` does not import/reference passive-network; hard-negative unit present.

### 2.6 SoftHSM-as-hardware — **PASS**

No SoftHSM/hardware claims in SSH collector/bridge; docs explicitly “not involved / do not claim hardware”.

### 2.7 INV-CUST gate + path/digest honesty — **FAIL (blocking)**

| Probe | Result |
|---|---|
| Provenance without receipts | `assessExposures` → **`UNKNOWN`**, `trusted: false` (unit covers this) |
| Provenance **with** INV-CUST receipts (IR adversarial) | Still **`UNKNOWN`**, `trusted: false` for **ssh-host-key** |
| Root cause | Host-key evidence sets `contentFingerprint: fingerprintBytes(keyData)` (parsed base64 material) while `sourceReference` is the **file path**; INV-CUST receipt `contentSha256` = **raw file** sha256 → **mismatch** |
| Lab measurement | e.g. evidenceFp `6bc35aa7…` ≠ receipt/file `99deb600…` |
| Contrast | `ssh-config` uses `fingerprintBytes(text)` of full file → **matches** receipt; **certificates** COLLECT-01 fingerprints match receipts and CONFIRMED works with custody |
| Provenance wire effect | `EvidenceReference` pairs **file** `sourcePath` with **non-file** digest → integrity story contradicts INV-CUST over verified bytes |
| IW claim challenged | “INV-CUST required for CONFIRMED \| Enforced (unit)” — unit only locks negative path; **positive CONFIRMED path not demonstrated** and currently **fails** for host keys |

This is not “SSH cannot confirm because PARSED” alone: the integrity gate reports missing path+digest binding even when a receipt for the file exists, because the expected digest is the evidence fingerprint, not the file hash.

---

## 3. What still looks good (non-blocking)

- One vertical only; certificates vertical preserved.  
- Option A pattern (overlay helpers, no second inventory SoT).  
- Private-key / observation-kind / sourceKind / certification / passive / SoftHSM challenges **PASS**.  
- Regression suite green; boundaries unexpectedly clean; TX-DEP-006 closed.

---

## 4. Findings

### Blocking — remediations required

| ID | Severity | Issue | Required fix |
|---|---|---|---|
| **R1** | **Blocking** | SSH **host-key** `contentFingerprint` ≠ raw file / INV-CUST digest while provenance binds `sourcePath` to that fingerprint | Align host-key evidence fingerprint with **raw file bytes** (COLLECT-01 pattern) **or** stop attaching file-path provenance/CBOM digests that imply file binding when digest is key-material-only; document the chosen binding rule |
| **R2** | **Blocking** | INV-CUST positive path missing / broken for host keys | After R1, add unit: SSH asset + matching `inventoryCustodyReceipts` → decisive state reachable per existing exposure rules (or an explicit honesty lock if CONFIRMED remains impossible — must not claim “INV-CUST gate enforced” without the positive test) |
| **R3** | Low | Bridge unit titled “refuses filesystem_ssh…” does not call forced `provenanceSourceKind` | Assert throw on forced `filesystem_ssh` (runtime already throws) |

### Limitations (carry after remediation)

- CBOM first-bridged-row props (COLLECT-01 CL-06) unchanged.  
- Observation kind remains weaker than certificates by design.  
- Edges **584** (↑4 vs baseline **580**) expected for new discovery→shared/capabilities wiring — unexpected still empty.

---

## 5. Challenge of IW “PENDING / honesty locks” packaging

| IW lock claim | IR |
|---|---|
| kinds distinct / cert false / PARSED locked / private refused / passive untouched / no SoftHSM | **Confirmed** |
| INV-CUST required for CONFIRMED “Enforced (unit)” | **Overstated** — negative-only; positive path fails for host keys (R1/R2) |
| Self-ready for Phase 4 after IR | **Blocked** by remediations |

---

## 6. Phase 4 (Discovery Model A) authorization

**BLOCKED.**

Coordinator must **not** dispatch Phase 4 Model A until:

1. **R1** fingerprint/provenance binding honesty fixed on tip.  
2. **R2** INV-CUST positive-path unit (or explicit non-CONFIRMED honesty rewrite without overclaim).  
3. **R3** recommended with the same patch.  
4. Fresh Independent Review re-check of Phase 3 (or delta IR) on the remediated tip.  

IR did **not** implement Phase 4 and did **not** merge.

---

## 7. Bottom line

**REMEDIATION_REQUIRED** on tip `2c5ad953a4bc1083bf99caf7c49b1ae70736b599`.

CRI-COLLECT-02 SSH vertical ships several correct honesty locks, but host-key provenance digests are not file-bound while INV-CUST is — adversarial INV-CUST challenge fails and IW gate claims need repair. **Phase 4 Model A is BLOCKED** pending §4 remediations.
