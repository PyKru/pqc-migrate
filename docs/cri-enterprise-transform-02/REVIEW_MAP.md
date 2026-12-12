# Review map — CRI-ENTERPRISE-TRANSFORM-02

| Field | Value |
|---|---|
| Baseline SHA | `d4048164088b405c62d5b11513cc2145ddfdfe4e` |
| Branch | `feat/cri-enterprise-transformation-02` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` (do not pin a lagged parent hash in-tree) |
| IR tip | `7b5b69e4574064931d6a8896d7f9b13bfe2137bf` (**VERIFIED_WITH_LIMITATIONS**) |
| Status | **IR VERIFIED_WITH_LIMITATIONS** @ IR tip · current tip may advance — re-IR if head ≠ IR tip · never self-merge |
| Exits 5–6 | **Not Met** · SoftHSM≠hardware |

## How to review (order)

1. **Honesty first** — confirm `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` remain hard-false; SoftHSM≠hardware; orch gap open.
2. **PKCS12 lab** — `examples/discovery-lab/pkcs12/*` cert-only; `tests/unit/discovery-engine/pkcs12-lab-hygiene.test.ts`; golden collectors include `pkcs12`.
3. **Reassess evidence** — `capabilities/discovery/discovery-reassess-evidence.ts` + unit test; READY forbidden.
4. **CBOM-EX-031/032** — cert identity + TLS handshake Wire→DTO fidelity.  
5. **CBOM-EX-033/034** — convert 1.6→1.7 ref migrate / unknown-specVersion; XML protocol type/version.
6. **Verifier / authz** — `maturity-exit-claims.ts` mission=`CRI-ENTERPRISE-TRANSFORM-02`; authz honesty unit.
7. **CI** — `npm run test:enterprise-transform-02`.

## File groups

| Group | Paths |
|---|---|
| PKCS12 lab | `examples/discovery-lab/pkcs12/**`, golden path collector lists |
| Reassess evidence | `capabilities/discovery/discovery-reassess-evidence.ts`, `discovery/discovery-reassess.ts` re-exports |
| CBOM-EX-031 | `core/interop/cbom/{types,ingest}.ts`, `capabilities/discovery/cbom-{bridge,field-fidelity}.ts`, tests |
| Verifier | `core/security-assessment/maturity-exit-claims.ts`, `tests/unit/maturity-exit-claims.test.ts` |
| Authz | `tests/unit/enterprise-transform-02-authz.test.ts` |
| Docs/CI | `docs/cri-enterprise-transform-02/**`, `package.json`, `.github/workflows/ci.yml` |

## Maturity posture (honest)

| Exit | Claim in this PR |
|---|---|
| 1 Integrated local discovery | Lab Met strengthened (PKCS12 hygiene); not weakened |
| 2 Evidence-backed RI | Retained from #162 |
| 3 Asset-correlated risk | Retained from #162 |
| 4 Reproducible planning | Multi-posture retained; PKCS12 in golden collectors |
| 5 Lab validation/recovery | **Not Met** — #163 evidence retained; no Met seal |
| 6 Enterprise ops | **Not Met** — evidence schema / honesty only; externally gated |

## Externally blocked / out of scope

R3 durable Model B · R4 org criticality · R5 formal Exit-5 Met pack · CRI-00 · remotes/live APIs · JWKS Phase 3 docs · invent reopen · SoftHSM=hardware · READY seals · A/B merge · auto prod replace · SSO/K8s/dashboard theater · closing `closesProductionOrchestrationGap`
