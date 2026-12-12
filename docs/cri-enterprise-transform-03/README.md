# CRI-ENTERPRISE-TRANSFORM-03

| Field | Value |
|---|---|
| Mission | Comprehensive CRI enterprise transformation (post-#164), one PR |
| SoT | Origin `krutik-shah/pqc-migrate` |
| Baseline tip | `95b9502c92b3c3b50fa9f7942cf951f273fcef07` (#164 merge on `main`) |
| Branch | `feat/cri-enterprise-transformation-03` |
| Delivery | **One** coherent PR — never self-merge |
| Status | **Awaiting Coordinator IR** · Exits 5–6 **Not Met** · SoftHSM≠hardware |
| Prior | [#162](https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/162) · [#163](https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/163) · [#164](https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/164) |

## Shipped in this pack (authorized)

1. Mission/verifier bump → `CRI-ENTERPRISE-TRANSFORM-03`
2. Golden collectors expand: `source-code` · `dependencies` · `passive-network` (+ `passiveTelemetryRoots`)
3. CBOM-EX-035 semantic Wire→DTO fidelity (`algorithmMeaning` / `conflicts` / `certificateSignatureAlgorithm` / `negotiatedCipher`)
4. CBOM-EX-036 XML cert `relatedCryptographicAssets` lock
5. Mutate-path `AuthorizationDecision` + exact-`YES` token wiring (orch/execute)
6. Elevated posture `elevated-audit:` anti-downgrade lock
7. Expanded-lab identity/correlation golden (ADR 0002 refuse-merge)
8. Exit-5 stage-name≠cutover + assurance≠Met honesty checks (Met seals stay hard-false)

## Hard non-claims

- SoftHSM ≠ hardware · JWKS Phase 3 STOPPED · invent CLOSED
- `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` hard-false
- `closesProductionOrchestrationGap === false`
- Passive telemetry fixtures ≠ live capture · authorized ≠ production cutover

See [REVIEW_MAP.md](./REVIEW_MAP.md).
