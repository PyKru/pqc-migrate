# Review map — CBOM-EX-046

| Field | Value |
|---|---|
| Baseline SHA | `ba65ea33408dbb720f8d7330bd452033c5240cb3` (post-#203) |
| Branch | `cursor/cbom-ex-046-group-purl-licenses-91aa` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** (never self-merge) |
| Field-fidelity cycle | **CBOM-EX-035** (unchanged) |
| Exit 5 / 6 | **Not Met** (maturity paths Δ empty) |

## How to review (order)

1. **Honesty** — SoftHSM≠hardware; Met hard-false; invent CLOSED; cycle pin stays EX-035.
2. **Types** — `CbomLicenseChoice` + optional `group` / `purl` / `licenses` on `CbomComponent`.
3. **XML RT** — emit only when present; parse never invents `""` / `[]`; strip licenses before name/group/purl.
4. **Tests** — `tests/unit/interop/cbom-xml-component-group-purl-licenses.test.ts` (RT + no-invent + EX-037/038 co-presence).
5. **Non-theater** — Diff ∩ {maturity-exit-claims, SoftHSM=hardware, Met flip, Wire→DTO, supplier} = ∅.
6. **Merge** — Human UI; Gate E ops BLOCKED_OPERATIONAL; no self-merge / no operational auto-merge.

## File groups

| Group | Paths |
|---|---|
| Types / XML | `core/interop/cbom/types.ts`, `core/interop/cbom/xml.ts` |
| Unit | `tests/unit/interop/cbom-xml-component-group-purl-licenses.test.ts` |
| Docs | `docs/cbom-1.7-consumer-matrix.md`, `docs/cri-cbom-ex-046/**` |
| CI | `package.json` (`test:cbom-ex-046`), `.github/workflows/ci.yml` |

## Out of scope

Wire→DTO · supplier · cpe/swid · license expression · maturity tip floors · Met flip · SoftHSM=hardware · JWKS · self-merge
