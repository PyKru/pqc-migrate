# Review map — CRI-ENTERPRISE-TRANSFORM-03

| Field | Value |
|---|---|
| Baseline SHA | `95b9502c92b3c3b50fa9f7942cf951f273fcef07` |
| Branch | `feat/cri-enterprise-transformation-03` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` (do not pin a lagged parent hash in-tree) |
| Status | **Awaiting Coordinator IR** · never self-merge |
| Exits 5–6 | **Not Met** · SoftHSM≠hardware |

## How to review (order)

1. **Honesty first** — confirm `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` remain hard-false; SoftHSM≠hardware; orch gap open; stage≠cutover.
2. **Expanded goldens** — `platform-golden-path` + multi-posture include `source-code` / `dependencies` / `passive-network` with `passiveTelemetryRoots`.
3. **CBOM-EX-035/036** — semantic Wire→DTO + XML cert related assets; cycle id `CBOM-EX-035`.
4. **Authz mutate** — `requireMutateAuthorization` / exact-`YES`; soft tokens refuse; authorized≠cutover.
5. **Policy elevated** — `elevated-audit:` prefix; hybrid→RSA refuse without audit.
6. **Identity golden** — expanded lab estate ADR 0002 refuse-merge.
7. **CI** — `npm run test:enterprise-transform-03` + `diagnose:maturity-exit-claims`.

## File groups

| Group | Paths |
|---|---|
| Verifier / mission | `core/security-assessment/maturity-exit-claims.ts`, `capabilities/discovery/discovery-reassess-evidence.ts` |
| CBOM-EX-035 | `core/interop/cbom/{types,ingest}.ts`, `capabilities/discovery/cbom-field-fidelity.ts`, `tests/unit/interop/cbom-field-fidelity-semantic.test.ts` |
| CBOM-EX-036 | `tests/unit/interop/cbom-xml-cert-related-assets.test.ts` |
| Authz mutate | `shared/domain/policy/authorization.ts`, `capabilities/pqc_migration/orchestration.ts`, `migration/execution/index.ts`, `tests/unit/enterprise-transform-03-authz-mutate.test.ts` |
| Goldens / identity | `tests/integration/platform-*-golden*.test.ts`, `tests/unit/discovery-engine/enterprise-transform-03-identity-golden.test.ts` |
| Policy | `core/policy-engine/index.ts`, `tests/unit/enterprise-transform-policy-ri-feed.test.ts` |
| Docs/CI | `docs/cri-enterprise-transform-03/**`, `LIMITATIONS.md`, `CONTRACTS.md`, `package.json`, `.github/workflows/ci.yml` |

## Maturity posture (honest)

| Exit | Claim in this PR |
|---|---|
| 1 Integrated local discovery | Lab Met strengthened (expanded collectors); not weakened |
| 2 Evidence-backed RI | Retained |
| 3 Asset-correlated risk | Identity golden on expanded estate |
| 4 Reproducible planning | Multi-posture retained with expanded inventory |
| 5 Lab validation/recovery | **Not Met** — stage≠cutover honesty only |
| 6 Enterprise ops | **Not Met** — externally gated |

## Externally blocked / out of scope

R3 durable Model B · R4 org criticality · R5 formal Exit-5 Met pack · CRI-00 · remotes/live APIs · JWKS Phase 3 docs · invent reopen · SoftHSM=hardware · READY seals · A/B merge · auto prod replace · SSO/K8s/dashboard theater · closing `closesProductionOrchestrationGap` · org IdP / hardware soak / org pilot
