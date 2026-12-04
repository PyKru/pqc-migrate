# CRI-DISCOVERY-JWKS-01 — Phase B Implementation Pack

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-JWKS-01` Phase B |
| Baseline | `origin/main` tip `63c556d337b10aad8aab740446f168d6475b046a` |
| Grant | Project store Phase B authorization gate — **ISSUED** |
| Phase A pack | [`../cri-discovery-jwks-01-phase-a/`](../cri-discovery-jwks-01-phase-a/) |
| Status | **IR VERIFIED_WITH_LIMITATIONS** — product tip `dba2455…`; see [`independent-review.md`](./independent-review.md) |

## Deliverables

| Doc | Role |
|---|---|
| [`operator-guide.md`](./operator-guide.md) | Operator matrix / honesty / parse pin / IR-O4 budgets |
| [`implementation-report.md`](./implementation-report.md) | Tip SHA, surfaces, test evidence for IR |
| [`independent-review.md`](./independent-review.md) | Independent Review (VERIFIED_WITH_LIMITATIONS) |

## Frozen contract (summary)

- `collectorId=jwks`, `collectionSourceKind=filesystem_jwks` (**≠** provenance `sourceKind`), `observationKind=DIRECTLY_OBSERVED`
- Content classification required (JWKS `keys[]` or single JWK); extension-only matching forbidden
- Public JWK parameters only; private/`oct` refused; mixed partial when crisp; ambiguity → whole-file refuse
- Parse pin: bounded recursive-descent JSON in `discovery/collectors/jwks-parse.ts` (no `JSON.parse` merge, no `jose`/OIDC fetch)
- IR-O4 budgets B1–B7 pinned; RFC 7638 thumbprints; `x5u` string-only; leaf `x5c` via existing X.509 helpers

## Explicit non-goals

Live OIDC / `jwks_uri` fetch · private JWK extract · PKCS#12/JKS product changes · Model A/B merge · assurance expansion · hold changes · historical verdict rewrites · CL-06 reopen · CERT_EXT expand
