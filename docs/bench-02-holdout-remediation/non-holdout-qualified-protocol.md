# NON_HOLDOUT_QUALIFIED Evaluation Protocol

**Protocol ID:** `bench-02-non-holdout-qualified-v1.0.0`  
**Status:** Scaffolding only — steward written approval **unset**  
**Does not** seal the holdout and does **not** claim sealed-holdout generalization.

## 1. Why this path exists

R3 allowed evaluations to proceed only as:

- Non-holdout / provisional evaluation against openly disclosed labels, or  
- Deferred independent evaluation pending external custody  

When dual-control sealing cannot be staffed promptly, stewards may authorize a **disclosed non-holdout** independent-validation study. That study can support limited methodological claims **without** sealed-holdout generalization.

## 2. Preconditions (all required)

1. Written steward approval explicitly naming `NON_HOLDOUT_QUALIFIED` (record path + date).
2. ≥2 independent human labelers with COI disclosures for the scored population.
3. Blind initial labels; adjudication logged; ambiguity preserved where warranted.
4. Frozen independent gold + SHA-256 **before** scoring.
5. Frozen protocol + product baseline pin.
6. Public disclosure that holdout remains `NOT_SEALED` and sealed generalization is **out of scope**.

## 3. Scoring rules

| Rule | Requirement |
|---|---|
| Population | Development / openly disclosed cases only (or steward-named subset) |
| Legacy R2 holdout (`R2P-042`…`050`) | May be scored only if labels are independently re-established; still **not** sealed evidence |
| Headline metrics | Must carry qualifier `NON_HOLDOUT_QUALIFIED` |
| Forbidden headline | Any “sealed holdout generalization” phrasing |
| Critical FPs | Case-level investigation required |

## 4. Upgrade boundary

Even after a successful NON_HOLDOUT_QUALIFIED study, checklist item **E6A** remains unmet unless a later dual-control seal is completed. Verdict upgrades beyond `BENCHMARK_REMEDIATION_REQUIRED` still require the full EXT-SCI-01 evidence set (E1–E9 with E6A **or** E6B **MET** — E6B becomes MET only after written steward approval **and** executed study acceptance).

## 5. Current record

| Field | Value |
|---|---|
| Steward approval | **UNSET** |
| Independent humans enrolled | **0** |
| Independent gold frozen | **No** |
| Study executed | **No** |
| Checklist E6B status | `SCAFFOLD_ONLY` |
