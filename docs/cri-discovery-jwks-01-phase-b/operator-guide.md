# CRI-DISCOVERY-JWKS-01 Phase B — Operator Guide

## What it does

The `jwks` collector walks scoped filesystem roots for `.jwks` / `.json` candidates, **content-sniffs** JWKS (`keys[]`) or single-JWK (`kty`) shape, and inventories **public JWK parameters** for PQC exposure planning.

## What it does not do

- Emit private JWK fields (`d`, CRT params, `k`) or recoverable secrets
- Fetch `jwks_uri`, `x5u`, OIDC Discovery, or any HTTP(S) endpoint
- Treat filename/extension hints as sufficient without content classification
- Invent PQ/runtime/FIPS inventory rows from `alg` labels alone
- Claim IdP authority, token verification, or live key rotation monitoring
- Open PKCS#12/JKS or change those collectors

## Labels

| Field | Value |
|---|---|
| `collectorId` | `jwks` |
| `collectionSourceKind` | `filesystem_jwks` |
| Provenance `sourceKind` | shared enum only (`automated_harness` / …) — **never** `filesystem_jwks` |
| Provenance evidence kind | `discovery-jwks-artifact` |
| `observationKind` | `DIRECTLY_OBSERVED` |
| Confidence band | `jwks-public-parse` (ordinal; not calibrated probability) |

## Parse pin (AC-JWKS-20 / gate §6)

| Item | Pin |
|---|---|
| JSON / JWK path | **Single** bounded recursive-descent parser in `discovery/collectors/jwks-parse.ts` |
| Crypto helpers | Node `crypto.createHash` (RFC 7638 SHA-256) + `X509Certificate` / `extractSignatureAlgorithm` for `x5c` leaf only |
| Forbidden | Dual-parser “best effort” merge; platform `JSON.parse` on this success path; CVR/`jose` remote JWKS client; `eval` / `vm` |

## IR-O4 resource budgets (hard whole-file refuse)

| # | Dimension | Cap | Failure code |
|---|---|---|---|
| B1 | File size | `scope.maxFileBytes` (default **2_000_000**) | `FILE_TOO_LARGE` |
| B2 | Key count | **256** (`keys[]` length, or 1 for single JWK) | `KEYS_BUDGET` |
| B3 | JSON nesting depth | **16** | `NESTING_BUDGET` |
| B4 | Per-string UTF-8 bytes | **65_536** | `STRING_BUDGET` |
| B5 | Aggregate decoded material | **4_000_000** bytes | `DECODE_TOO_LARGE` |
| B6 | Parsed JSON nodes | **50_000** | `PARSE_BUDGET` |
| B7 | Wall-time per file attempt | **2_000** ms | `PARSE_TIMEOUT` |

Exceeding any budget → typed failure; **zero** success observations for that path; no silent first-N truncation under implied-complete `ok`.

### Wall-time honesty (B7)

B7 is **implemented** via elapsed-time checks between nodes / members in the recursive-descent walk. Mid-parse interruption of a hypothetical uncancellable `JSON.parse` is **not** applicable — this pin does not use `JSON.parse`. Residual: host scheduling may still allow CPU use up to the next checkpoint within the size cap.

## Private / mixed doctrine (J1–J8 + IR-O1/O2)

| Condition | Outcome |
|---|---|
| Public-only RSA/EC/OKP member | Emit public observation (fingerprint-first; RFC 7638 when computable) |
| Private-bearing member (`d`/CRT) or `oct` (with or without `k`) | Refuse member; never emit secret values; `PRIVATE_JWK_REFUSED` when mixed |
| Only private/secret members | Whole-file `PRIVATE_JWK_MATERIAL_REFUSED` |
| Ambiguous member (cannot prove public-only) | Whole-file `AMBIGUOUS_JWK_STRUCTURE` — no partial public emit |
| `__proto__` / `constructor` / `prototype` keys | `POLLUTION_REFUSED` |

## Algorithm honesty

- Emit declared `alg` + structural `kty`/`crv`
- Incompatible pairs → public structural emit + `ALG_KTY_MISMATCH`
- `alg=none` / empty / unknown → recorded as declared; **never** confidence upgrade

## Fingerprints

- Evidence `contentFingerprint` = SHA-256 of **file bytes**
- Public JWK **RFC 7638** thumbprint (SHA-256, base64url) when computable from public fields only
- `x5u` recorded as URL **string only** — never fetched
- `x5c` leaf public cert metadata / fingerprint via existing X.509 helpers (full-chain inventory not required)

## CBOM

Uses existing `discoveryInventoryToCbom` with **`per-evidence-only`** confidence. No invented `dependsOn` / runtime edges. CL-06 remains closed.

## Related docs

- Phase A contracts: [`../cri-discovery-jwks-01-phase-a/`](../cri-discovery-jwks-01-phase-a/)
- Phase B gate (store): `docs/cri-discovery-jwks-01-phase-b-gate/authorization-gate.md`
- Operator matrix: [`../discovery/collector-support-matrix.md`](../discovery/collector-support-matrix.md)
- Known limitations: [`../discovery/known-limitations.md`](../discovery/known-limitations.md)
