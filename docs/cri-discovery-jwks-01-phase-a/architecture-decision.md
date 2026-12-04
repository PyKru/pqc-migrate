# CRI-DISCOVERY-JWKS-01 Phase A — Architecture Decisions (ADR)

| Field | Value |
|---|---|
| ADR id | `ADR-JWKS-PHASE-A-001` |
| Mission | `CRI-DISCOVERY-JWKS-01` Phase A |
| Baseline tip | `38ee7e3e571949b3af1753741b2d7e54b3cb3055` |
| Status | **Proposed for Independent Review** — not self-VERIFIED; **not** implemented |
| Closes gap | BS-DISC-05 / COLLECT-03 rank #3 (design only) |
| Prerequisite | PKCS#12 Phase A/B VERIFIED_WITH_LIMITATIONS on main; JWKS dependency retain released by PKCS#12 completion |

---

## Context

On tip `38ee7e3`, registry includes `pkcs12` among filesystem collectors; `certificates` remains PEM/DER; no JWKS filesystem collector, no `filesystem_jwks` kind, no JWKS conformance cells. Roadmap recon Milestone 3 and coverage BS-DISC-05 document the vertical miss. CVR OIDC/`jose` exists elsewhere and must **not** be confused with discovery inventory. Phase A locks discovery architecture **before** any JWKS parser/registry/product code.

## Decisions

### D1 — Collector identity (sibling boundary)

| Item | Decision |
|---|---|
| `collectorId` | **`jwks`** |
| Module path (future) | `discovery/collectors/jwks.ts` (illustrative — **not** created in Phase A) |
| Provenance helper (future) | `capabilities/discovery/jwks-provenance.ts` mirroring certificates/pkcs12 Option A |
| Default registry | **Include** in `defaultCollectors` / `REGISTRY` only in Phase B after Phase A IR **and** coordinator Phase B grant **and** implementation IR |
| Relationship to siblings | **Sibling**, not an in-place extension of `certificates`, `pkcs12`, or CVR OIDC — avoids silent PEM/PKCS/OIDC confusion and keeps refuse + no-egress semantics explicit |
| PKCS#12 | **No changes** authorized by this mission |

### D2 — `CollectionSourceKind`

| Item | Decision |
|---|---|
| New enum member (Phase B types change) | **`filesystem_jwks`** |
| Never write into | `EvidenceProvenance.sourceKind` |
| Never overload | `filesystem_x509` / `filesystem_pkcs12` |

### D3 — `ObservationKind`

| Item | Decision |
|---|---|
| Public JWK extracted from local keyset | **`DIRECTLY_OBSERVED`** |
| Not used | `PARSED_FROM_CONFIGURATION` (terminator path-ref collectors) |
| Not invented | Runtime / negotiated / IdP-assurance kinds |

### D4 — Provenance (Option A)

| Item | Decision |
|---|---|
| Overlay | Required Option A helper — parallel to certificates/pkcs12 |
| Provenance `sourceKind` | Shared enum only (`automated_harness` / `operator_export` / …) |
| Provenance evidence kind | e.g. `discovery-jwks-artifact` (final string locked in Phase B impl docs) |
| `provenanceImpliesCertification` | **false** |
| INV-CUST | Still required for exposure CONFIRMED; bind **file bytes** (document JWK thumbprint separately) |
| Guard test | Fail if `filesystem_jwks` appears in provenance `sourceKind` (AC-JWKS-18) |

### D5 — Confidence

| Item | Decision |
|---|---|
| New band (Phase B `confidence.ts`) | **`jwks-public-parse`** (name illustrative) |
| Ordinal intent | Align near direct public material parses — **not** handshake, **not** config-declared, **not** IdP session |
| Honesty | ADV-DISC-007: ordinal band ≠ calibrated probability ≠ risk ≠ assurance |
| Basis must state | Parsed from local JWKS **public** parameters; private refused; not live OIDC |

### D6 — CBOM rules

| Item | Decision |
|---|---|
| Bridge | Existing `discoveryInventoryToCbom` only |
| Confidence policy | **`per-evidence-only`** — CL-06 **CLOSED** (no reopen) |
| Forbidden invent | `dependsOn` without separate evidence; runtime edges; assurance elevation |
| Emission | Every `jwks` evidence row preserved when bridged |

### D7 — Parse pin (no invented crypto)

| Item | Decision |
|---|---|
| Algorithm invention | **Forbidden** |
| Preferred direction | Platform JSON + explicit public-field allowlist / private-field refuse; optional use of already-present vetted JWK helpers **only** if they do not force private emit or network — pin named in Phase B |
| Differentials | Single pinned path for product behavior; AC-JWKS-20 |
| FIPS / hardware | **No claims** |
| CVR `jose` remote JWKS | **Not** the discovery pin; do not import live-fetch paths |

### D8 — Future registry / matrix / conformance

Phase B (only after Phase A IR **and** separate Phase B grant) MUST add — without Phase A doing it:

1. `REGISTRY` + `REGISTERED_COLLECTOR_IDS` entry `jwks`  
2. Operator matrix row in `docs/discovery/collector-support-matrix.md`  
3. Conformance adapter + C1–C9 cells; C6 includes private-JWK / no-egress canaries  
4. Known-limitations / coverage matrix updates (BS-DISC-05 progress — not silent close without IR)  
5. Optional exemption write-up if any Option A field cannot be met — **written exemption**, not silent skip  

### D9 — Contracts incorporated by reference

This ADR **incorporates**:

- `threat-model.md` (ADV-JWKS-*)  
- `public-jwk-observation-contract.md`  
- `private-jwk-refusal.md` (J1–J8)  
- `bounded-json-policy.md`  
- `no-network-egress-contract.md`  
- `adversarial-canary-plan.md` (AC-JWKS-01…20)  

### D10 — Explicit non-decisions / holds

| Topic | Stance |
|---|---|
| Live OIDC / remote JWKS fetch | **Forbidden** in Phase B MVP; new grant required to reopen |
| Private JWK inventory / extract | **Forbidden** |
| PKCS#12 / JKS product changes | **Out of scope** |
| Live cloud / K8s API | HOLD |
| Cert/key replacement | FORBIDDEN |
| Model A/B merge | Blocked |
| CL-06 | CLOSED — no reopen |
| CRI-00 / Phase 3 / BENCH | Unchanged |
| Historical IR verdicts | No rewrite |
| Runtime assurance invent | Forbidden |
| Phase A self-VERIFIED | **Forbidden** — IR is a separate agent |
| Phase B coding from Phase A alone | **Forbidden** — see D11 |

### D11 — Explicit authorization gate (Phase A ≠ Phase B)

| Gate | Rule |
|---|---|
| Phase A pack acceptance / IR disposition | Authorizes **contract challenge only** — docs readiness for IR |
| Phase B implementation | Requires **separate coordinator grant** after Phase A IR pass (or pass-with-limitations) |
| Merging this docs PR | Does **not** authorize parser/collector/registry work |
| Worker self-VERIFIED | **Never** substitutes for Independent Review |

---

## Open decisions for Independent Review

| ID | Question | Worker recommendation |
|---|---|---|
| **IR-O1** | Refuse all `oct` members vs whole-file refuse when any `oct` present? | Prefer **refuse `oct` members**; whole-file only if ambiguity prevents proving remaining members are public-only |
| **IR-O2** | Affirm mixed-keyset partial public extract (J5) vs always whole-file when any private member exists? | Prefer **partial public extract** when classification is crisp (parallel PKCS#12 S7); ambiguity → whole-file |
| **IR-O3** | Depth of `x5c` handling (ignore vs leaf public cert metadata vs full chain inventory)? | Prefer **leaf public metadata or fingerprint/count** via existing X.509 helpers; no private material; no `x5u` fetch |
| **IR-O4** | Exact numeric budgets (file / keys / nesting / strings)? | Phase B must pin before product IR VERIFIED; recommend aligning file cap with sibling collectors |
| **IR-O5** | Require `keys` array only vs also accept single JWK object files? | Prefer support **both** with same public/private rules; document in operator matrix |
| **IR-O6** | Emit raw public `n`/`x` vs fingerprint-first to bound observation size? | Prefer **fingerprint + bit length / crv** in observations; keep raw optional behind explicit size budgets |

---

## Consequences

- Phase B implementers have a refuse-first, no-egress contract and labeling plan.  
- IR can challenge private-JWK safety and network boundary without product code existing yet.  
- No tip product code changes in Phase A beyond optional docs mirror PR.  
- PKCS#12, holds, CL-06, and historical verdicts remain untouched.  
- **Phase A acceptance does not open Phase B coding.**

---

## Phase B gate criteria (explicit)

Phase B coding is **not** authorized by this ADR alone. Gate opens only when **all** hold:

1. **Independent Review** of this Phase A pack returns an explicit pass disposition (VERIFIED / VERIFIED_WITH_LIMITATIONS as IR defines) — **not** worker self-VERIFIED.  
2. Coordinator **grants** Phase B implementation mission (**separate** from Phase A).  
3. Implementation stays inside public-JWK contract, J1–J8, bounded JSON, no-network, canary plan, and D1–D11.  
4. Holds listed in D10 remain unchanged.  
5. No PKCS#12 product edits; no Model A/B; no CL-06 reopen; no verdict rewrites.

Until then: **no JWKS parser, no collector module, no registry/matrix product edits.**
