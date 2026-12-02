# LIMITATIONS depth — residual & Worker IDs

**Scope status:** `LIMITATIONS_DEPTH_SCOPE_COMPLETE`  
**Default measurement:** `NOT_MEASURED`  
**Default evidence class:** `EXTERNAL`  
**Same-ID reopen of landed L-* slices:** **forbidden**

These IDs are the authorized follow-on cuts after `L-PQC-VECTORS`, `L-HSM-SOAK`, and `L-RT-TLS-DICT`. Parent track rows in root [`LIMITATIONS.md`](../../LIMITATIONS.md) stay **partial** until the named EXTERNAL evidence lands.

---

## L-DEPTH-01 · Worker `L-DEPTH-KMS-LIVE`

| Field | Value |
|---|---|
| Parent | `L-HSM-02` (Track 3 · `gates/hsm-kms`) |
| Gap | Live AWS/LocalStack soak JSON absent; GATE remains adapter-ready |
| Measurement | **`NOT_MEASURED`** |
| Evidence class | **`EXTERNAL`** |
| Required evidence | `docs/evidence/cloud-kms-soak-latest.json` with `live: true` + `roundTripOk: true` from soak endurance harness |
| Tip fact (this host) | Soak artifact **absent** — EV-CLOUD-SOAK **SKIPPED** |
| Must not | Commit fixture-mock as live; promote to `0.2.0-cloud` without soak; reclassify SoftHSM as hardware |

**Next Worker shape (when credentials/LocalStack available):** run `npm run cloud-kms:soak-evidence`, commit honest soak + GATE bump in one change with LIMITATIONS status move. Until then keep **`NOT_MEASURED`**.

---

## L-DEPTH-02 · Worker `L-DEPTH-CAVP`

| Field | Value |
|---|---|
| Parent | `L-PQC-01` (Track 1 · `gates/pqc-correctness`) |
| Gap | Locked noble deterministic KATs ≠ NIST CAVP / FIPS 140-3 module packs |
| Measurement | **`NOT_MEASURED`** |
| Evidence class | **`EXTERNAL`** |
| Required evidence | Operator-supplied CAVP (or validated-module) vector packs with independent module lineage |
| Tip fact | In-repo fixtures are noble / sealed-HSM lineage only — **no** CAVP packs present |
| Must not | Relabel deterministic KATs as CAVP; invent FIPS module validation; claim whole-product FIPS (`L-PQC-04` remains accepted-risk) |

**Next Worker shape (when operator packs available):** wire packs under gate fixtures with fail-closed digests; keep honesty that KATs ≠ CAVP until packs verify. Until then keep **`NOT_MEASURED`**.

---

## L-DEPTH-03 · Worker `L-DEPTH-ORG-SOAK`

| Field | Value |
|---|---|
| Parent | `L-RT-03` (Track 2 · `gates/runtime-visibility`) |
| Gap | Dictionary / ALPN-SNI metrics landed; org soak for real endpoints still open |
| Measurement | **`NOT_MEASURED`** |
| Evidence class | **`EXTERNAL`** |
| Required evidence | Org-authorized soak under connection budget + threat-model review path toward GATE `1.0.0` |
| Tip fact | Product version remains `0.1.0-alpha`; no org soak evidence in tip |
| Must not | Treat dictionary metrics as org soak; invent endpoint soak results; promote to `1.0.0` without org soak |

**Next Worker shape (when org authorizes):** record soak under budget policy; update L-RT-03 / L-DEPTH-03 with gate evidence only. Until then keep **`NOT_MEASURED`**.

---

## Mapping to prior Worker slices

| Prior slice | What it closed | What it left for L-DEPTH-* |
|---|---|---|
| `L-PQC-VECTORS` | All-param deterministic KATs + cross-provider cells | CAVP / independent module packs → **L-DEPTH-02** |
| `L-HSM-SOAK` | Endurance harness; fixture ≠ live | Live soak on disk + `0.2.0-cloud` → **L-DEPTH-01** |
| `L-RT-TLS-DICT` | ≥20 dictionary metrics under budget | Org soak / `1.0.0` → **L-DEPTH-03** |
