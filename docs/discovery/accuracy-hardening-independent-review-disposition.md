# Discovery Accuracy Hardening — Independent Review Tip Disposition

**Purpose:** Tip-facing honesty record that `DISC-ACCURACY-IR` closed ADV-DISC P0/P1 accuracy hardening with limitations.  
**Package:** `0.1.0`  
**This document is not** production accuracy, enterprise readiness, certification, or self-approval of the tip honesty land.

| Field | Value |
|-------|--------|
| Review task | `DISC-ACCURACY-IR` |
| Store IR (authoritative verdict) | Project store `internal/disc-accuracy-independent-review.md` |
| Verdict | **PASS_WITH_LIMITATIONS** |
| Reviewed tip (IR) | `origin/main` @ `1c4012e6296fad99dc9568f6850b989e98015e0d` |
| Pre-hardening engine baseline | `10141747d1035cdc6935c06b5a0f7e0eca141467` |
| Hardening ancestors (of reviewed tip) | `fae6c89` · `8dfdf22` · `5b6f5b8` · `dcd7c5f` |
| Tip honesty land | Docs/register sync only — implementer **NOT APPROVED** / no self-approval of IR |

---

## What was independently closed

| ID | Severity (original) | Disposition |
|----|---------------------|-------------|
| ADV-DISC-001 | High | **Closed** — CBOM `signatureAlgorithmRef` from signature alg only; PK via `pqcmigrate:publicKeyAlgorithm` |
| ADV-DISC-002 | High | **Closed** — openssl DER signature extract; roles from `keyUsage`; fail-closed `unknown` |
| ADV-DISC-003 | High | **Closed** — comment/string partition demotes to `UNKNOWN` / priority ≤10 |
| ADV-DISC-005 | Medium | **Closed** — `observationIds` preserved; subject conflicts surfaced |
| ADV-DISC-006 | Medium | **Closed** — nested manifests discovered |

Suite evidence recorded by IR at reviewed tip: `npm run test:discovery` **60/60**; targeted P0/P1/corpus/classify suites **12/12**.

---

## Retained limitations (must travel with any accuracy-hardening citation)

These were **non-blocking** for `DISC-ACCURACY-IR`. Follow-on Worker IDs (`DISC-ADV-004-007`, `DISC-ADV-008-SCHEMA`) later tipped separately (#17/#18) and have their own store IRs — citing this disposition does **not** upgrade those follow-ons to unqualified PASS or production accuracy.

| ID | Severity | Why retained |
|----|----------|--------------|
| **L-DISC-IR-01** (ADV-DISC-004) | Limitation | Negotiated TLS semantics incomplete at IR tip; residual TLS 1.3 named-group / advertise-vs-negotiate honesty remains |
| **L-DISC-IR-02** (ADV-DISC-007) | Limitation | Confidence is ordinal / evidence-band honesty — **not** Bayesian or production-calibrated |
| **L-DISC-IR-03** (ADV-DISC-008) | Limitation | At IR tip, authoritative CycloneDX schema CI was absent; local validate ≠ external tool interoperability |
| **L-DISC-IR-04** | Limitation | No AST / reachability; partitioner scoped to common comment/string forms |
| **L-DISC-IR-05** | Limitation | Corpus v1: 5 labeled fixtures; ≥0.6 precision/recall **on that set only** ≠ production accuracy |
| **L-DISC-IR-06** | Limitation | Signature extract depends on host `openssl`; absence → fail-closed omit `signatureAlgorithmRef` |
| **L-DISC-IR-07** | Limitation | Empty `keyUsage` defaults roles coarsely (`certificate-authentication`) |

ADV-DISC-009 (no cloud collectors) remains an **accepted limitation**.

---

## Explicit non-claims

- **Not** production accuracy, production-trustworthy inventory, or third-party certification.
- Does **not** invent CRI-00 owners or nonzero `ACCEPTED_RISK`.
- Does **not** claim A1 custody, hybrid assurance, or cryptographic agility **complete**.
- Does **not** authorize Phase 3 org disposition, BENCH-03/04 beyond existing grants, continuous ingest, or scale product expansion.
- Does **not** rewrite frozen pre-hardening review snapshots (`independent-review.md` @ `1014174`).
- Tip honesty land is **NOT APPROVED** — assign Independent Reviewer for SoD of this docs sync before treating tip language as sealed.
