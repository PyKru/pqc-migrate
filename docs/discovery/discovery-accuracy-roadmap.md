# Discovery accuracy & intelligence roadmap

Derived from independent review at `1014174`. Priority 0–1 hardening + store `DISC-ACCURACY-IR` **PASS_WITH_LIMITATIONS** are on tip (disposition: [`accuracy-hardening-independent-review-disposition.md`](./accuracy-hardening-independent-review-disposition.md)). **Do not** treat that as production accuracy or a grant to expand collectors without a new scope.

## Recommended execution order

1. **Independent review** — complete (this document set). Freeze unrelated feature work.  
2. **Triage** — accept ADV-DISC-001..009; separate defects vs design limits.  
3. **Approve hardening scope** — Priority 0–2 only for next milestone.  
4. **Implement + regression tests** — no new cloud collectors.  
5. **Independent re-verification** — **Done** — store `DISC-ACCURACY-IR` **PASS_WITH_LIMITATIONS** (reviewed tip `1c4012e`; tip disposition above). L-DISC-IR residuals retained; **not** production accuracy.

## Priority 0 — Correctness (blockers)

| ID | Fix |
|----|-----|
| ADV-DISC-001 | Stop mapping public-key alg → `signatureAlgorithmRef`; export only when signature alg known |
| ADV-DISC-002 | Record signature algorithm (+ keyUsage) on certificate assets; stop hard-coding roles |
| ADV-DISC-003 | Strip comments/strings or demote to UNKNOWN/low confidence; never priority≈active use |

## Priority 1 — Evidence & identity

- Observation IDs distinct from asset IDs  
- Surface conflicting subjects/environments  
- Link TLS endpoint ↔ certificate fingerprints via `relatedAssetIds`  
- Nested manifest discovery  

## Priority 2 — Source precision

- Line/column evidence  
- TS/JS AST for imports/calls (narrow)  
- Explicit `potential-use` vs `parsed-api-call`  

## Priority 3 — TLS intelligence

- First-class negotiated cipher / protocol  
- Separate probe-accepted vs default-negotiated  
- Cert signature on TLS path  

## Priority 4 — CBOM fidelity

- Authoritative schema validation in CI — **done** (`DISC-ADV-008-SCHEMA`; pinned schemas + `cbom-schema` CI job)  
- Extension documentation  
- Deterministic serial numbers when desired — **done** (runId-derived)  
- Residual: third-party CycloneDX tool interoperability proof (≠ BENCH-04 track execution)  

## Priority 5 — Risk explainability

- Separate observation / classification / exposure / confidence / priority  
- Never “RSA ⇒ max priority” alone  

## Priority 6 — Versioned corpus

- Check in labeled fixtures with corpus version  
- Report precision/recall per collector with denominator  

## Explicit non-goals for next milestone

- Cloud/K8s collectors  
- Universal language coverage  
- Production accuracy marketing  
