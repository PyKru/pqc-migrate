# CRI-DISCOVERY-JWKS-01 Phase B — Implementation Report

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-JWKS-01` Phase B |
| Baseline (gate) | `63c556d337b10aad8aab740446f168d6475b046a` |
| Branch | `cursor/discovery-jwks-01-phase-b-63cc` |
| Status | **Implemented — not self-VERIFIED**; product IR required |
| Grant | Store Phase B authorization gate — ISSUED |

## Tip SHA

Recorded on the Phase B product branch head (see git / PR). Update this cell to the pushed tip after commit:

| Field | Value |
|---|---|
| **Product tip** | _(filled after push — see PR head)_ |

## Surfaces changed

| Surface | Path |
|---|---|
| Collector | `discovery/collectors/jwks.ts` |
| Parse pin | `discovery/collectors/jwks-parse.ts` |
| Provenance Option A | `capabilities/discovery/jwks-provenance.ts` (+ `discovery/jwks-provenance.ts` re-export) |
| `CollectionSourceKind` | `filesystem_jwks` in `capabilities/discovery/types.ts` |
| Confidence band | `jwks-public-parse` in `capabilities/discovery/confidence.ts` |
| Registry | `capabilities/discovery/orchestrator.ts` + `scope.ts` defaultCollectors |
| Conformance | `matrix.ts` / `inventory.ts` / `run.ts` / `adapters/registry.ts` / `checks.ts` C6 canaries |
| Fixtures | `discovery/conformance/adapters/jwks-fixtures.ts` |
| Operator matrix | `docs/discovery/collector-support-matrix.md` |
| Limitations / coverage | `docs/discovery/known-limitations.md`, `docs/cri-discovery-coverage-01/collector-coverage-matrix.md` |
| Phase B docs | `docs/cri-discovery-jwks-01-phase-b/` |

## Untouched (per non-goals)

PKCS#12/JKS product · live OIDC · private extract · Model A/B · CL-06 · CERT_EXT · holds · historical IR verdicts · self-VERIFIED claim

## Test evidence (required validation list)

| ID | Coverage |
|---|---|
| AC-JWKS-01 | Public RSA JWKS → `DIRECTLY_OBSERVED`; file fp ≠ JWK thumbprint |
| AC-JWKS-02 | EC / OKP public observations |
| AC-JWKS-03 | Mixed → partial + `PRIVATE_JWK_REFUSED`; C6 clean |
| AC-JWKS-04 | Private-only → `PRIVATE_JWK_MATERIAL_REFUSED` |
| AC-JWKS-05 | `oct` + `k` canary never emitted |
| AC-JWKS-06 | Corrupt → `MALFORMED_JWKS` |
| AC-JWKS-07 | Oversized → `FILE_TOO_LARGE` |
| AC-JWKS-08a | 257 keys → `KEYS_BUDGET` |
| AC-JWKS-08b | Nest 17 → `NESTING_BUDGET` |
| AC-JWKS-08c | String 65537 → `STRING_BUDGET` |
| AC-JWKS-08d | Decode aggregate → `DECODE_TOO_LARGE` |
| AC-JWKS-08e | Nodes >50000 → `PARSE_BUDGET` |
| AC-JWKS-08f | Wall-time checkpoints → `PARSE_TIMEOUT` |
| AC-JWKS-09 | `ALG_KTY_MISMATCH` + `alg=none` honesty |
| AC-JWKS-10 | Ambiguous → whole-file `AMBIGUOUS_JWK_STRUCTURE` |
| AC-JWKS-11 | PEM-as-`.jwks` refused |
| AC-JWKS-12 | Embedded `x5u`/`jwks_uri` — zero fetch |
| AC-JWKS-13 | Cert + JWKS same root — distinct collectors |
| AC-JWKS-14 | PKCS#12 beside JWKS — no cross-parse |
| AC-JWKS-15 | `CANARY_JWKS_D_DO_NOT_EMIT` absent |
| AC-JWKS-16 | C6 detects JWKS canary mutant leak |
| AC-JWKS-17 | CBOM no dependsOn/runtime invent |
| AC-JWKS-18 | Provenance guard vs `filesystem_jwks` |
| AC-JWKS-19 | Pollution → `POLLUTION_REFUSED` |
| AC-JWKS-20 | Single pinned parse path |
| Hygiene | `jwks-collection-source-kind.test.ts` |
| Conformance | C1–C9 offline-live adapter for `jwks` |

Harness: `tests/unit/discovery-engine/jwks-discovery-01.test.ts` (+ collection-source-kind + conformance harness).

## IR challenge hooks (do not self-VERIFIED)

1. Private canary non-emission (AC-JWKS-03/15)  
2. No egress (AC-JWKS-12)  
3. Ambiguity whole-file refuse (AC-JWKS-10)  
4. Budget honesty (AC-JWKS-07/08*)  
5. Alg honesty (AC-JWKS-09)  
6. Confirm holds / PKCS12 / CL-06 untouched  
