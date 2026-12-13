# Review map — CRI-ENTERPRISE-TRANSFORM-04

| Field | Value |
|---|---|
| Baseline | `51c1da5d1c108e5c53fdfa1e496ef05bacb32339` |
| Branch | `cursor/cri-enterprise-transform-04-91aa` |
| Status | **Awaiting Coordinator IR** |
| Exit 5 | **Not Met** (`claimsExit5Met` hard-false) |
| Exit 6 | **Not Met** (`claimsExit6Met` hard-false) |
| SoftHSM | ≠ hardware (**KEEP**) |
| Merge | Human UI · Gate E ops **BLOCKED_OPERATIONAL** · no self-merge |

## Honesty first

1. Met seals hard-false · SoftHSM≠hardware · orch gap open · READY forbidden · invent CLOSED · JWKS STOPPED
2. Mission label `CRI-ENTERPRISE-TRANSFORM-04` on diagnose
3. CBOM-EX-045 hashes/properties RT + no-invent; matrix honesty; cycle id remains **CBOM-EX-035**
4. Authz tip floor — soft refuse + YES + ≠cutover
5. Identity/provenance — ADR 0002 non-merge retained
6. CI aggregate `test:enterprise-transform-04` + diagnose green after `npm ci`
7. Diff allowlist ∩ NO paths = ∅
8. Non-claims — not Exit 5/6 Met; not consumer certified; not EXTERNAL_HOLD closed
9. PR hygiene — one PR; Awaiting Coordinator IR; no operational auto-merge

## Work packages

| WP | Evidence |
|---|---|
| WP-MISSION-04 | diagnose mission + reassess const |
| WP-CBOM-045 | `tests/unit/interop/cbom-xml-external-ref-hashes-properties.test.ts` |
| WP-AUTHZ-FLOOR | `assertAuthzDecisionHonestyFloor` + maturity unit |
| WP-IDENTITY-PROV | `enterprise-transform-04-identity-golden.test.ts` |
| WP-DISCOVERY-HONEST | honesty retain / no invent |
| WP-CI-04 | `package.json` + CI job |
| WP-DOCS-04 | this pack + LIMITATIONS/CONTRACTS |
| WP-SECURITY-RET / WP-MIG-HONESTY-RET / WP-RISK-RI | prior floors green |

## Blockers retained

See store `docs/engineering/enterprise-transform/blocker-register.md` — B-MERGE-01 · EXTERNAL_HOLD · FORBIDDEN Met/orch/SoftHSM/JWKS/READY/Rank11.
