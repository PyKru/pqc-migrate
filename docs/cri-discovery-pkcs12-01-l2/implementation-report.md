# CRI-DISCOVERY-PKCS12-01 L2 — Implementation Report

| Field | Value |
|---|---|
| Mission | Close Phase B IR **L2** canary gaps (bag-count / decode / wall-time / CRL) |
| Base | `5d4c88b7f7f42075d1efe30997c9a87aad4f5ef7` |
| Branch | `cursor/discovery-pkcs12-01-l2-canaries-859f` |
| Tip SHA | `181828af6742629580486d83a5f223ffe46e30f6` (docs tip; branch head may include this finalize commit) |
| IR status | **Not VERIFIED** — ready for Independent Review |
| Collector redesign | **None** — budgets already enforced in `pkcs12-parse.ts` |

## Delta

| Surface | Change |
|---|---|
| Fixtures | `buildBagCountBombP12`, `buildDecodeTooLargeP12`, `buildCrlOnlyP12` in `discovery/conformance/adapters/pkcs12-fixtures.ts` |
| Tests | L2 BAG_COUNT / DECODE_TOO_LARGE / PARSE_BUDGET + AC-P12-12 in `tests/unit/discovery-engine/pkcs12-discovery-01.test.ts` |
| Parse comment | S6 wipe honesty note in `discovery/collectors/pkcs12-parse.ts` `finally` |
| Operator guide | Budget failure codes + wipe honesty table |
| Known limitations | PKCS#12 pkijs heap wipe residual row |
| This pack | README · canary-matrix · wipe-honesty · implementation-report |

## Verification (local)

| Check | Result |
|---|---|
| PKCS#12 unit suites (`pkcs12-discovery-01` + `pkcs12-collection-source-kind`) | **23/23 PASS** (prior 19 + 4 L2 canaries) |
| `npx tsc --noEmit` | **exit 0** |
| Discovery conformance harness | **10/10 PASS** |

## Holds / non-claims (unchanged)

JWKS retained in queue · no live cloud/OIDC · no Model A/B merge · no assurance invent · no hold changes · no historical verdict rewrites · no password brute force · no private-key extraction · no secret persistence · no unsupported memory-zeroization claims.
