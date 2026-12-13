# CRI-ENTERPRISE-TRANSFORM-02

| Field | Value |
|---|---|
| Mission | Comprehensive CRI enterprise transformation (post-#163), one PR |
| SoT | Origin `krutik-shah/pqc-migrate` |
| Baseline | `origin/main` @ `d4048164088b405c62d5b11513cc2145ddfdfe4e` (#163 merge) |
| Branch | `feat/cri-enterprise-transformation-02` |
| Delivery | **One** coherent PR — never self-merge |
| Exits 5–6 | **Not Met** (claim verifier hard-false) |

## What this PR ships (authorized)

| Wave | Content | Exit leverage |
|---|---|---|
| **W4** | PKCS12 cert-bag-only fixtures in `examples/discovery-lab/pkcs12` + golden collector include + secret-safety tests | Exit 1 hygiene |
| **W8** | Reassess→RI→plan evidence schema lock (`discovery-reassess-evidence.ts`) | Exit 6-adjacent lab ops honesty (still Not Met) |
| **CBOM-EX-031/032** | Cert identity + TLS handshake companions Wire→DTO fidelity | Evidence quality |
| **CBOM-EX-033/034** | 1.6→1.7 ref migrate + unknown-specVersion locks; XML protocol type/version | Evidence quality |
| **Verifier** | Mission label → TRANSFORM-02; Exit-6 READY/auto-replace cites; PKCS12/reassess/CBOM/docs/authz checks | Cross-cutting honesty |
| **Authz** | Unauthorized production-mutate refuse + authorized≠cutover goldens | Operational controls |
| **CI** | `test:enterprise-transform-02` + CI job | Continuous challenge |

## Explicit non-claims

- `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` remain hard-false (Exit 5 Not Met · Exit 6 Not Met)
- SoftHSM ≠ hardware · JWKS Phase 3 STOPPED · invent stream CLOSED
- `closesProductionOrchestrationGap === false` retained
- No SSO / K8s / dashboard / microservice theater as readiness
- No remotes / live cloud / production crypto mutate
- Never self-merge

## Review

See [REVIEW_MAP.md](./REVIEW_MAP.md).
