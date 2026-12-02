# CRI-04 Architecture — Hybrid composition under existing CRI SRM

| Field | Value |
|---|---|
| Capability | `HYBRID-ASSURANCE` |
| Authorization | `CRI_04_AUTHORIZED` |
| Reuses | CRI shared research model (`cri-srm-1.6.0`) + CRI-03 independence rule |
| A1 custody | `ADVANCED_NOT_COMPLETE` — not complete |
| CRI-00 | `EXTERNAL_HOLD`; owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` |
| Self-check | **NOT APPROVED** — tip honesty land; store IR **PASS_WITH_LIMITATIONS** ([`independent-review.md`](./independent-review.md)) |

## Design stance

CRI-04 does **not** invent a parallel crypto stack. It structures hybrid classical+PQ constructions and scores **composition risk**:

`HybridConstruction` → classical / PQ components → foundation classes → combiner + binding + downgrade + failure mode → composition risk + hybrid-fallacy signals.

## Outputs

1. **Hybrid construction inventory** — demo + caller-supplied constructions.
2. **Component security assumptions** — role, foundation class, quantum vulnerability notes.
3. **Mathematical diversity of components** — cross-foundation classical+PQ vs same-foundation collapse (CRI-03 independence fallacy preserved).
4. **Combiner property structuring** — `CONCAT_ONLY` / `HKDF_DOMAIN_SEPARATED` / ad-hoc / protocol-native / unknown.
5. **Downgrade resistance** — resistant vs negotiable classical fallback.
6. **Authentication / transcript binding** — bound vs unbound.
7. **Failure behavior** — abort-both vs classical fallback.
8. **Key lifecycle / provider notes** — structured notes only (not ops proofs).
9. **Assurance level ladder honesty** — distinct levels; this slice reaches **UNIT** and **PROTOCOL** structuring only.

## Normative acceptance

Composition risk identified with evidence. **Hybrid labeling ≠ hybrid security assurance.**

Examples:

| Construction | Expected signal |
|---|---|
| X25519 + ML-KEM HKDF domain-separated | Cross-foundation; better than concat; still not certified |
| RSA \|\| ML-KEM `CONCAT_ONLY` + classical fallback | Hybrid fallacy; composition risk CRITICAL/HIGH |
| ML-KEM + ML-DSA labeled “hybrid” | CRI-03 independence fallacy; not classical+PQ hybrid assurance |

## Explicit non-goals (this slice)

| Out | Owner later |
|---|---|
| Cryptographic agility / replacement plans | CRI-05 |
| Provider / independent-impl interop proof | Separate evidence |
| Production validation / third-party certification | Separate auth + IR |
| Org criticality mapping | Separate org-context auth |
| Math hardness validation | Never claimed by CRI analysis |
| A1 custody completion | N-CRCR7-A1 track (still ADVANCED_NOT_COMPLETE) |
