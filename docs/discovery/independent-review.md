# Independent Cryptographic Discovery Review

**Review mode:** read-only (no production code changes)  
**Reviewer posture:** adversarial principal review  
**HEAD:** `10141747d1035cdc6935c06b5a0f7e0eca141467`  
**Package:** `0.1.0`  
**Date:** 2026-11-30

> **Later update (additive — does not rewrite this frozen snapshot):** After Priority 0–1 hardening landed, store `DISC-ACCURACY-IR` recorded **PASS_WITH_LIMITATIONS** (reviewed tip `1c4012e`). Tip disposition: [`accuracy-hardening-independent-review-disposition.md`](./accuracy-hardening-independent-review-disposition.md). This document remains the **pre-hardening** adversarial baseline.

## Scope and methodology

Independently reproduced baseline, traced `discovery/` pipeline through source, and adversarially probed TLS, certificates, source/deps, identity/dedupe, and CBOM. Claims in README/demo were treated as hypotheses until verified.

## Repository baseline (verified)

| Claim | Verified |
|-------|----------|
| Branch `main` | Yes |
| Commit | `1014174` (full `10141747d1035cdc6935c06b5a0f7e0eca141467`) |
| Package `0.1.0` | Yes |
| Node `v22.23.4` | Yes |
| Linux x86_64 ext4 | Yes |
| `npm run test:discovery` | **11/11** pass, exit 0 |
| `npm test` | **254/254** pass, exit 0, 0 skipped |
| Demo 12 assets + live TLS | **Yes** (`npm run demo:discovery`) |
| CBOM “CycloneDX 1.6 validated” | Historically **structural** only at review HEAD; **DISC-ADV-008-SCHEMA** later pins official JSON Schema + CI (this document is a frozen review snapshot) |

Working tree was **not** clean: unrelated dirty files under `docs/evidence/external/` and `docs/evidence/migration-readiness/` (not part of discovery engine).

Demo outputs: `docs/evidence/discovery/discovery-inventory.json`, `discovery-cbom.json`, `discovery-demo-report.json`.

## Overall verdict

**READY FOR DISCOVERY ACCURACY & INTELLIGENCE HARDENING**

The engine is a real, scoped, local-first collector framework with usable observation-kind enums and a demo. It is **not** yet a trustworthy migration-intelligence system: several High findings show semantic overclaim (CBOM signature field misuse, missing certificate signature algorithm, source comment false positives with high migration priority).

Green tests and a schema-valid CBOM do **not** prove semantic correctness.

## Top findings

| ID | Severity | Summary |
|----|----------|---------|
| ADV-DISC-001 | **High** | CBOM `signatureAlgorithmRef` set to public-key algorithm (`asset.algorithm`) |
| ADV-DISC-002 | **High** | Certificate collector never records signature algorithm; roles always include `digital-signature` without keyUsage |
| ADV-DISC-003 | **High** | Source regex treats comment-only algorithm mentions as `PARSED_FROM_SOURCE` with migrationPriority 65 |
| ADV-DISC-004 | **Medium** | TLS asset primary `algorithm` is peer certificate public-key; negotiated cipher not first-class; probe-accepted suites blended into notes |
| ADV-DISC-005 | **Medium** | No separate observation identity; dedupe can drop conflicting subject when fingerprints match |
| ADV-DISC-006 | **Medium** | Dependency collector only reads top-level `package.json` / `requirements.txt` / `pyproject.toml` under each root |
| ADV-DISC-007 | **Medium** | Confidence values are hardcoded (0.9/0.95/0.55/0.4), not calibrated |
| ADV-DISC-008 | **Low** | CBOM validator is a local structural subset; serialNumber random ⇒ non-deterministic export |
| ADV-DISC-009 | **Informational** | Cloud collectors correctly absent; synthetic lab only |

## Five-area assessment

| Area | Verdict |
|------|---------|
| TLS accuracy | Partial — authorization OK; negotiated vs capability semantics incomplete at inventory layer |
| Certificate intelligence | Incomplete — PK parsed; signature/keyUsage/chain/trust missing or wrong in export |
| Source-code accuracy | Weak precision — regex FP on comments; no reachability |
| Asset identity | Partial — fingerprint strategy OK; observation vs asset conflated; no environment isolation |
| CBOM conformance | Schema-shaped locally; **semantically incorrect** on certificate signature mapping |

## Product questions

1. **What cryptography exists?** Partially — certs/TLS/SSH/source/deps with gaps and overclaim.  
2. **Where is it used?** Endpoint/file often yes; symbol/line no; nested manifests no.  
3. **Evidence?** Present per observation, but incomplete semantics and hard-coded confidence.  
4. **Confidence?** Not calibrated — do not trust numeric confidence.  
5. **Migrate first?** Heuristic priority only — insufficient for defensible enterprise ranking.

## Recommended next milestone

Approve **Discovery Accuracy & Intelligence Hardening** with **Priority 0** = ADV-DISC-001..003 before any new collectors. Follow: review → triage → scoped hardening → independent re-verification.

Companion docs: `tls-accuracy-review.md`, `certificate-intelligence-review.md`, `source-code-accuracy-review.md`, `asset-identity-review.md`, `cbom-conformance-review.md`, `discovery-accuracy-matrix.md`, `discovery-threat-model.md`, `discovery-accuracy-roadmap.md`, `independent-review-summary.md`.
