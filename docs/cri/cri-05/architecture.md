# CRI-05 Architecture — Cryptographic agility under existing CRI SRM

| Field | Value |
|---|---|
| Capability | `CRYPTO-AGILITY` |
| Authorization | `CRI_05_AUTHORIZED` |
| Reuses | CRI shared research model (`cri-srm-1.6.0`) + CRI-03 independence + CRI-04 hybrid honesty |
| A1 custody | `ADVANCED_NOT_COMPLETE` — not complete |
| CRI-00 | `EXTERNAL_HOLD`; owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` |
| Self-check | **NOT APPROVED** — tip honesty land; store IR **PASS_WITH_LIMITATIONS** ([`independent-review.md`](./independent-review.md)) |

## Design stance

CRI-05 does **not** invent a parallel migration executor. It structures cryptographic dependencies and scores **swap readiness** plus **migration-path friction**:

`CryptoDependency` → current algorithm/params → alternatives → provider/protocol/rollback/hybrid constraints → swap readiness + path friction + agility-fallacy signals.

## Outputs

1. **Cryptographic dependency mapping** — demo + caller-supplied dependencies.
2. **Algorithm / parameter usage mapping** — current algorithm, parameter set, foundation class, quantum vulnerability.
3. **Provider / platform compatibility structuring** — neutral vs coupled vs hard-coded.
4. **Alternative discovery structuring** — listed alternatives with foundation classes / standardization hints.
5. **Mathematical diversity of alternatives** — CRI-03 independence fallacy when alternatives collapse to one foundation.
6. **Hybrid options as migration-bridge notes** — structured / naive-concat / label-only; CRI-04 honesty preserved (bridge ≠ assurance).
7. **Migration / performance / protocol / rollback friction notes** — structuring only.
8. **Swap readiness + path friction scoring** — `SWAPPABLE_WITH_FRICTION` / `HIGH_FRICTION` / `BLOCKED` / …

## Normative acceptance

Swap readiness and path friction identified with evidence. **Agile labeling ≠ cryptographic agility complete.** Do not auto-pick highest security level ignoring ops constraints. **Migration execution remains separately unauthorized.**

Examples:

| Dependency | Expected signal |
|---|---|
| Negotiable TLS + ML-KEM + documented rollback | `SWAPPABLE_WITH_FRICTION`; residual capacity/interop gaps |
| Hard-coded RSA labeled “crypto-agile” | Agility fallacy; `BLOCKED`; claim exceeds evidence |
| Lattice-only alternatives as “diversity” | CRI-03 independence fallacy; high friction |
| RSA\|\|ML-KEM naive concat bridge | CRI-04 hybrid honesty; bridge ≠ assurance |

## Explicit non-goals (this slice)

| Out | Owner later |
|---|---|
| Migration execution / auto algorithm selection | Separate authorize-gated mutate path |
| Live estate continuous reassessment | Separate ops evidence |
| Independent migration assurance / certification | Separate auth + IR |
| Org criticality mapping | Separate org-context auth |
| Math hardness validation | Never claimed by CRI analysis |
| A1 custody completion | N-CRCR7-A1 track (still ADVANCED_NOT_COMPLETE) |
| Hybrid assurance complete | CRI-04 remains ≠ complete |
