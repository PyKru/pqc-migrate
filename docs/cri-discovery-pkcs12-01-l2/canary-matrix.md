# L2 canary matrix (gate §6 budgets + AC-P12-12)

Gate budgets (unchanged): `maxFileBytes` 2 MiB (scope); nest=4; bags=64; decode expand=4 MiB; decode wall=2 s.

| Canary | Fixture | Expected code | Assert |
|---|---|---|---|
| **L2-BAG-COUNT** | `buildBagCountBombP12(65)` — 65 `crlBag` OIDs | `BAG_COUNT_BUDGET` | Zero pkcs12 assets; C6 canaries clean; process completes |
| **L2-DECODE** | `buildDecodeTooLargeP12()` — large opaque `crlBag` payloads; scope `maxFileBytes≥5MiB` so parse (not safe-fs) fires | `DECODE_TOO_LARGE` | Zero pkcs12 assets; C6 clean; bounded |
| **L2-WALL** | Empty-password cert-only P12 + `Date.now` mock past `maxDecodeMs` at parse entry | `PARSE_BUDGET` | Deterministic refuse; no key/password canary echo in parse result JSON |
| **AC-P12-12** | `buildCrlOnlyP12()` | `CRL_BAG_SKIPPED` | Zero pkcs12 assets; C6 clean |

## Already covered (Phase B; still green)

| Canary | Code |
|---|---|
| AC-P12-07 oversized file | `FILE_TOO_LARGE` |
| AC-P12-08 nesting bomb | `NESTING_BUDGET` |
| AC-P12-01…04, 06, 09–11, 13, 15, 18–20 + B64/HEX/RAW | per Phase B pack |

## Surfaces scanned for secret non-emission

Same as Phase B C6 + PKCS markers: `collectC6ScanBlobs` / explicit `CANARY_P12_*`, `P12_KEY_CANARY_B64`, `P12_KEY_CANARY_HEX`, PEM private-key regex. Observations, CBOM, diagnostics, failures, and parse-result JSON must not contain private-key material.
