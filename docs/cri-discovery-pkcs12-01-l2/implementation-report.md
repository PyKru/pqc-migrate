# CRI-DISCOVERY-PKCS12-01 L2 — Implementation Report

| Field | Value |
|---|---|
| Mission | Close Phase B IR **L2** canary gaps (bag-count / decode / wall-time / CRL) |
| Base | `5d4c88b7f7f42075d1efe30997c9a87aad4f5ef7` |
| Branch | `cursor/discovery-pkcs12-01-l2-canaries-859f` |
| Tip SHA | `312f09c98641203b7de538ca66d5e70b1774037a` |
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
| Existing PKCS#12 unit tests + new L2 canaries | _(run)_ |
| `npx tsc --noEmit` | _(run)_ |
| Discovery conformance | _(run)_ |

## Holds / non-claims (unchanged)

JWKS retained in queue · no live cloud/OIDC · no Model A/B merge · no assurance invent · no hold changes · no historical verdict rewrites · no password brute force · no private-key extraction · no secret persistence · no unsupported memory-zeroization claims.
