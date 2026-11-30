# Evidence package specification

**Schema:** `pqc-migrate-evidence-package/v1`  
**Package version:** `0.1.0`  
**Module:** `core/evidence/package.ts`  
**CLI:** `npm run evidence:package -- --path <estate> --out <dir>` · `npm run pqc -- evidence package …` · `npm run pqc -- pilot evidence …`  
**Verify:** `npm run pqc -- evidence verify --dir <dir>`

---

## Purpose

A reproducible, independently reviewable bundle for design-partner evaluation. It makes cryptographic intelligence **verifiable** without requiring reviewers to re-run the entire engineering environment blindly.

---

## Contents

| File | Description |
|------|-------------|
| `manifest.json` | Metadata, file digests, bundle integrity, simulated-vs-verified map |
| `ASSESSMENT-SUMMARY.md` | Human-readable summary |
| `VERIFY.txt` | Integrity verification instructions |
| `metadata.json` | Git commit, version, environment, risk methodology version, posture |
| `inventory-snapshot.json` | Discovery/cert summaries (no private key material) |
| `assessment-findings.json` | Risk assessment output |
| `maturity.json` | Maturity model result |
| `migration-plan.json` | Sequencing / plan |
| `provider-capability-snapshot.json` | Providers, SoftHSM matrix, OQS probe, honesty map |
| `cbom.json` | CycloneDX 1.6 export |
| `cbom-unmapped.json` | Fields not mapped to standard CBOM |
| `validation-results.json` | Hybrid round-trip + optional test summary |
| `known-limitations.md` | Copy of `LIMITATIONS.md` at package time |

---

## Forbidden content

- Private keys / PEM private key armor  
- Passwords, API secrets, cloud secret access keys  
- Credentials of any kind  

Generation **throws** if secret-like patterns are detected in artifacts.

---

## Integrity

1. Each listed file has `sha256` in `manifest.files`.  
2. Sort by path; concatenate `path:sha256\n`.  
3. SHA-256 of that concatenation equals `manifest.integrity.bundleSha256`.  
4. `verifyEvidencePackage(dir)` automates the check.

Reproducibility expectation: same estate + same commit + same posture yields equivalent assessment *structure*; timestamps and UUIDs (CBOM serialNumber) differ per run. Integrity is per-artifact, not a claim of bit-identical regeneration across hosts.

---

## Risk methodology version

`riskMethodologyVersion` is pinned as `0.1.0-weights-v1` and includes the weight vector used for the run.
