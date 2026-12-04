
# CRI-DISCOVERY-PKCS12-01 Phase A — Architecture Decisions (ADR)

| Field | Value |
|---|---|
| ADR id | `ADR-PKCS12-PHASE-A-001` |
| Mission | `CRI-DISCOVERY-PKCS12-01` Phase A |
| Baseline tip | `8c4da17c518862109bf7fb9b1f5e3b2e0b90d301` |
| Status | **Proposed for Independent Review** — not self-VERIFIED; **not** implemented |
| Closes gap | BS-DISC-04 / FN-02 (design only) |

---

## Context

On tip `8c4da17`, nine collectors are registered; `certificates` is PEM/DER-only (`CERT_EXT`). PKCS#12/JKS remains COLLECT-03 rank #2 deferred for secret risk. Sibling collectors already separate `collectionSourceKind` from provenance `sourceKind` (Option A) and refuse private-key PEM. Phase A locks discovery architecture **before** any parser/registry/product code.

## Decisions

### D1 — Collector identity

| Item | Decision |
|---|---|
| `collectorId` | **`pkcs12`** |
| Module path (future) | `discovery/collectors/pkcs12.ts` (illustrative — not created in Phase A) |
| Provenance helper (future) | `capabilities/discovery/pkcs12-provenance.ts` mirroring certificates/k8s-tls Option A |
| Default registry | **Include** in `defaultCollectors` / `REGISTRY` only in Phase B after IR of Phase A **and** implementation IR |
| Relationship to `certificates` | **Sibling**, not an in-place extension of `CERT_EXT` — avoids silent PEM parser confusion and keeps refuse semantics explicit |

### D2 — `CollectionSourceKind`

| Item | Decision |
|---|---|
| New enum member (Phase B types change) | **`filesystem_pkcs12`** |
| JKS (if same collector) | Still `filesystem_pkcs12` **or** additive `filesystem_jks` — **open IR item D-ARCH-JKS-KIND**; do not overload `filesystem_x509` |
| Never write into | `EvidenceProvenance.sourceKind` |

### D3 — `ObservationKind`

| Item | Decision |
|---|---|
| Public cert extracted from certBag / JKS trusted cert | **`DIRECTLY_OBSERVED`** — same honesty class as `certificates` / `kubernetes-tls` public material |
| Not used | `PARSED_FROM_CONFIGURATION` (that is terminator path-ref collectors) |
| Not invented | `RUNTIME_USAGE_CONFIRMED` / negotiated kinds |

### D4 — Provenance (Option A)

| Item | Decision |
|---|---|
| Overlay | Required Option A helper — parallel to `withCertificatesProvenanceOverlay` |
| Provenance `sourceKind` | Shared enum only (`automated_harness` / `operator_export` / …) |
| Provenance evidence kind | e.g. `discovery-pkcs12-artifact` (final string locked in Phase B impl docs) |
| `provenanceImpliesCertification` | **false** |
| INV-CUST | Still required for exposure CONFIRMED; bind **container file bytes** (and document cert DER fingerprint separately) |
| Guard test | Fail if `filesystem_pkcs12` appears in provenance `sourceKind` |

### D5 — Confidence

| Item | Decision |
|---|---|
| New band (Phase B `confidence.ts`) | **`pkcs12-cert-parse`** (name illustrative) |
| Ordinal intent | Align near `k8s-tls-secret-parse` / `direct-x509-parse` — public X.509 from container, **not** handshake, **not** config-declared |
| Honesty | ADV-DISC-007: ordinal band ≠ calibrated probability ≠ risk ≠ assurance |
| Basis must state | Parsed from PKCS#12/JKS **public cert bag**; private key bags refused; not runtime |

### D6 — CBOM rules

| Item | Decision |
|---|---|
| Bridge | Existing `discoveryInventoryToCbom` only |
| Confidence policy | **`per-evidence-only`** — no asset-level max; CL-06 **CLOSED** (no reopen) |
| Forbidden invent | `dependsOn` from P12 to other assets without separate evidence; runtime edges; assurance elevation |
| Emission | Every `pkcs12` evidence row preserved when bridged |

### D7 — Parser pin (no invented crypto)

| Item | Decision |
|---|---|
| Algorithm invention | **Forbidden** |
| Preferred direction | Use **platform/vetted** APIs already in Node/`openssl` ecosystem as available on the product baseline; if insufficient for bag-classified refuse, evaluate a **maintained** parser dependency under separate grant — never a bespoke ASN.1 crypto scheme |
| Differentials | Single pinned path for product behavior; adversarial plan AC-P12-20 |
| FIPS / hardware | **No claims** |

### D8 — Future registry / matrix / conformance

Phase B (only after Phase A IR) MUST add — without Phase A doing it:

1. `REGISTRY` + `REGISTERED_COLLECTOR_IDS` entry `pkcs12`  
2. Operator matrix row in `docs/discovery/collector-support-matrix.md`  
3. Conformance adapter + C1–C9 cells; C6 includes PKCS bag/password canaries  
4. Known-limitations / coverage matrix updates (BS-DISC-04 progress — not silent close without IR)  
5. Optional exemption write-up if any Option A field cannot be met — **written exemption**, not silent skip  

### D9 — Secret & bag contracts incorporated by reference

This ADR **incorporates**:

- `secret-safety-contract.md` (S1–S8, D-SEC-01…05)  
- `bag-classification.md` (refuse/extract doctrine)  
- `adversarial-canary-plan.md` (AC-P12-01…20)  
- `threat-model.md` (ADV-P12-*)  

### D10 — Explicit non-decisions / holds

| Topic | Stance |
|---|---|
| JWKS collector | **Not** authorized — remains RETAINED_IN_QUEUE |
| Live cloud / K8s API | HOLD |
| Cert/key replacement | FORBIDDEN |
| Model A/B merge | Blocked (ADR 0002) |
| CRI-00 / Phase 3 / BENCH | Unchanged |
| Historical IR verdicts | No rewrite |
| Runtime assurance invent | Forbidden |
| Phase A self-VERIFIED | **Forbidden** — IR is a separate agent |

---

## Open decisions for Independent Review

| ID | Question | Worker recommendation |
|---|---|---|
| **IR-O1** | Empty-password-only MVP vs ship optional `Pkcs12SecretProvider` in first Phase B PR? | Prefer **empty-password-only MVP**; provider as documented extension behind tests AC-P12-05/14 |
| **IR-O2** | JKS in same Phase B PR vs PKCS#12-only then follow-on? | Prefer **PKCS#12-only MVP** with JKS contract already binding; follow-on collector or same module under D-ARCH-JKS |
| **IR-O3** | `filesystem_jks` vs reuse `filesystem_pkcs12` for JKS? | Defer until IR-O2; if same module, one kind may be acceptable if operator docs are explicit |
| **IR-O4** | Exact Node/openssl API pin for bag classification | Require Phase B to name pin + justify refuse semantics before merge |
| **IR-O5** | Whether unknown bags always whole-container refuse even when certBags already decoded | Phase A doctrine: **yes, refuse emit** if unknown appears — IR may soften only with strong proof of non-key |

---

## Consequences

- Phase B implementers have a refuse-first contract and labeling plan.  
- IR can challenge secret-safety without product code existing yet.  
- No tip code changes in Phase A beyond optional docs mirror PR.  
- JWKS and holds remain untouched.

---

## Phase B gate criteria (explicit)

Phase B coding is **not** authorized by this ADR alone. Gate opens only when **all** hold:

1. **Independent Review** of this Phase A pack returns an explicit pass disposition (VERIFIED / VERIFIED_WITH_LIMITATIONS as IR defines) — **not** worker self-VERIFIED.  
2. Coordinator **grants** Phase B implementation mission.  
3. Implementation stays inside S1–S8, bag doctrine, canary plan, and D1–D10.  
4. No parallel JWKS product work under one-PR preference until PKCS#12 Phase B lands or ranking changes.  
5. Holds listed in D10 remain unchanged.

Until then: **no parser, no collector module, no registry/matrix product edits.**
