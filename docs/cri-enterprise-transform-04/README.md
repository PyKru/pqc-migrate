# CRI-ENTERPRISE-TRANSFORM-04

| Field | Value |
|---|---|
| Mission | Comprehensive CRI enterprise transformation (post-#201), one PR |
| Tracker | **CRCR-230** |
| SoT | Origin `krutik-shah/pqc-migrate` |
| Baseline tip | `51c1da5d1c108e5c53fdfa1e496ef05bacb32339` (#201 merge on `main`) |
| Branch | `cursor/cri-enterprise-transform-04-91aa` |
| Delivery | **One** coherent PR — never self-merge |
| Status | **Awaiting Coordinator IR** · Exits 5–6 **Not Met** · SoftHSM≠hardware |
| Prior | TRANSFORM-01/02/03 · tip floors CYCLE-013→028 · CBOM-EX-037→044 |

## Shipped in this pack (authorized)

1. **WP-MISSION-04** — verifier + reassess mission → `CRI-ENTERPRISE-TRANSFORM-04`; Met seals hard-false retained
2. **WP-CBOM-045** — `externalReferences` hashes/properties XML RT + no-invent; matrix honesty; field-fidelity cycle stays **CBOM-EX-035**
3. **WP-AUTHZ-FLOOR** — `assertAuthzDecisionHonestyFloor` densifies `authz-decision-ne-cutover`
4. **WP-IDENTITY-PROV** — expanded refuse-merge / provenance invent-clean golden
5. **WP-DISCOVERY-HONEST** — honesty retain; no invent on sparse CBOM companions
6. **WP-CI-04** — `test:enterprise-transform-04` + CI job + `test:cbom-ex-045`
7. **WP-DOCS-04** — this pack + REVIEW_MAP + LIMITATIONS/CONTRACTS honesty cites
8. **WP-SECURITY-RET / WP-MIG-HONESTY-RET / WP-RISK-RI** — prior floors retained (regression)

## Hard non-claims

- SoftHSM ≠ hardware · JWKS Phase 3 STOPPED · invent CLOSED
- `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` hard-false
- `closesProductionOrchestrationGap === false`
- EXTERNAL_HOLD ranks 6–9 remain NOT APPROVED · Rank 11 auto replace FORBIDDEN
- Authorized Decision ≠ production cutover · CycloneDX ≠ internal domain model
- Never claim six maturity exits from green CI alone

See [REVIEW_MAP.md](./REVIEW_MAP.md).
