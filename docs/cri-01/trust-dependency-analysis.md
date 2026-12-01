# CRI-01 Trust Dependency Analysis

| Field | Value |
|---|---|
| Assignment | `CRI-01-ARCHITECTURE-PROPOSAL-01` |
| Status | **Proposal only — not an authorization** |
| CRI-00 | Disposition **incomplete**; tracking `CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION` |
| Phase 2 | `PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS` @ `ff9682c` |

## Untrusted research input (required controls)

| Control | Requirement |
|---|---|
| Provenance preservation | CVR disclosure digest + retrieval metadata always retained |
| Integrity verification | Where broker/OS boundary available; never invent integrity |
| Explicit trust classification | Every evidence object carries `trustClass` |
| No silent elevation | Quarantined/untrusted bytes must not become integrity-trusted conclusions without custody + policy |
| No production-authenticated reviewer claims | Without CRI-00/IAM authorization and IR-INT-03 posture |
| No third-party assurance from local runs | Lab execution ≠ external certification |

## Threat boundaries (CRI-01 scope)

```text
[Untrusted research corpus]
        │ ingest (CVR)
        ▼
[Quarantine / labeled untrusted store] ── IR-INT-01 (docs-only today)
        │ optional broker custody
        ▼
[Integrity-verified evidence objects] ── depends F-TB-IR-01/04 + IR-INT-02
        │ optional authenticated review
        ▼
[Review-attested assessments] ── depends F-TB-IR-05 + IR-INT-03
        │
        ✕ organizational exposure / migration ── Phase 3 / later CRI — UNAUTHORIZED
```

## Dependency on unresolved CRI-00 findings

| Finding | IR-INT | Impact on CRI-01 capabilities |
|---|---|---|
| F-TB-IR-01 | IR-INT-02 | Integrity-trusted “broker required” ingest needs SOCK∧REQUIRE |
| F-TB-IR-02 | — | IPC/token custody bounds broker trust claims |
| F-TB-IR-03 | — | Broker remains TCB; must stay visible |
| F-TB-IR-04 | IR-INT-01 **DOCUMENTED_ONLY** | **Blocks** integrity-trusted conclusions on non-broker artifacts |
| F-TB-IR-05 | IR-INT-03 partial | **Blocks** production authenticated-review claims if unrestricted |
| F-TB-IR-06 | — | Attestation key custody visibility |
| F-TB-IR-07 | — | Linux-only isolation claims |
| F-TB-IR-08 | — | Assurance completeness language |

## Capability vs trust (proposal matrix)

| CRI-01 capability (proposed) | Allowed under current CRI-00 hold? | Notes |
|---|---|---|
| Taxonomy & domain modeling (docs) | **Yes** (this assignment) | No runtime trust elevation |
| Analysis of **explicitly untrusted/quarantined** inputs (future impl) | Proposal-only; needs **separate A5** | Must not claim integrity-trusted |
| Integrity-trusted evidence processing | **No** until CRI-00 + A5 | IR-INT-01/02 |
| Production authenticated expert review of CRI conclusions | **No** | IR-INT-03 / F-TB-IR-05 |
| Organizational exposure / risk | **No** | Not CRI-01; Phase 3 unauthorized |
| Production-facing trust-dependent recommendations | **No** | Unauthorized |

## Existing capabilities reused (not duplicated)

| Capability | Location |
|---|---|
| Case / disclosure / claim / assessment / scope | `cvr/` domain |
| Research ingest, extract, normalize, assess, integrity gate | `cvr/research/` |
| Evidence broker custody | `cvr/evidence-broker/` |
| OIDC + WebAuthn + authz + attestation | `cvr/identity/` |
| Inventory / CBOM (downstream consumers) | existing product modules — CRI-01 maps foundations **to** algorithms, does not replace CBOM |
| Retraction / correction | CVR disclosure fields |

## Unresolved assumptions

1. Organizational A1–A5 appointments still unknown (CRI-00).  
2. Production enforcement of IR-INT-* unverified.  
3. Narrow untrusted-scope CRI-01 implementation remains **unauthorized** until separate A5.  
4. CIRG case is a design fixture, not proof of underlying unpublished results.
