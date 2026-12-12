# CRI-DISCOVERY-RI-BINDING-01 — Discovery → RI applicability → optional Risk

| Field | Value |
|---|---|
| Mission | R2 local Discovery inventory → RI applicability → optional Risk feed |
| Mode | Local / offline fixture only |
| Baseline (mission start) | `d09d8f0d65428bcc513bd7622b9a099dec7a9e3e` |
| CI job | `discovery-ri-binding` |
| Test command | `npm run test:discovery-ri-binding` |

## What landed

- RI projection without merge: `shared/domain/assets/discovery-ri-projection.ts`
- Typed bridge: `capabilities/discovery/discovery-ri-bridge.ts` → `bindDiscoveryInventoryToRiApplicability`
- Source-code parameterSet hints when sized NIST names appear in text
- Lab fixture: `examples/discovery-lab/src/mlkem-512-edge.ts`
- E2E + unit + adversarial tests
- ADR 0002 amendment (RI projection honesty)

## Path exercised

```text
runDiscovery (lab collectors incl. source-code)
  → Model B inventory + stable assetId
  → projectDiscoveryInventoryForRi (AssetMatchInput view)
  → runResearchIntelligencePipeline (fixture Module-LWE research)
  → assertNoSilentFamilyApplicable
  → assessAndPlanFromDiscoveryInventory (R1 spine reuse)
  → optional RI annotations + lab priority ranking deltas on assessment
    (authorizeRiskAnnotationFeed: "YES")
```

## Ranking feed (CRI-ENTERPRISE-TRANSFORM-01 W1)

When the operator token is exactly `YES`, matchQuality drives deterministic lab priority deltas (`EXACT=+12`, `PARTIAL_PARAMS=+6`; family-only/unknown = 0 fail-closed). Scores and `recommendedSequence` may change for **planning priority only**. Still not a vulnerability declaration, org CONFIRMED, classical-break claim, or `CONTINUOUS_INGESTION_READY`.

## Non-claims (preserved)

- Not org CONFIRMED / CRI-00 disposition
- Not remote NIST/CISA/NVD/IACR adapters
- Not `CONTINUOUS_INGESTION_READY`
- Not durable Model B inventory authority / CMDB
- Not production orchestration / auto cert-key replace
- Not FIPS / physical HSM / enterprise readiness
- JWKS Phase 3 docs reconciliation remains STOPPED
- SoftHSM ≠ hardware; BENCH-03/04 NOT_AUTHORIZED
- Model A/B merge forbidden (ADR 0002)
- **L-RI-INVENT-SOT** / **L-RI-VOCAB-INVENT-01** — RI epistemicNotes scanned for READY/CONFIRMED/practical-vuln invent; claim-local clears
- **L-RI-VOCAB-INVENT-02** — `Merges Model A and|& B inventories` invent+THROW
- **L-RI-VOCAB-INVENT-03** — `org is CONFIRMED` · `practical exploitability is confirmed` invent+THROW
- **L-RI-VOCAB-INVENT-04** — `org shall|will be CONFIRMED` · `organization is CONFIRMED` · `practical exploitability got|remains|shall be confirmed`
- **L-RI-VOCAB-INVENT-05** — `org remains|must be|should be|already is CONFIRMED` · `practical exploitability becomes|must be|stays confirmed`
- **L-RI-VOCAB-INVENT-06** — `org becomes|stays|proves|will remain CONFIRMED` · `organization remains CONFIRMED` · `practical exploitability turns into|will remain|proves|already is confirmed`
- **L-RI-VOCAB-INVENT-07** — `org turns into|already stays|is sure to be|has become CONFIRMED` · `organization becomes|will remain CONFIRMED` · `practical exploitability ends up|proves to be|will stay|is sure to be confirmed`
- **L-RI-VOCAB-INVENT-08** — `org ends up|proves to be|will stay|shall remain CONFIRMED` · `organization turns into|has become CONFIRMED` · `practical exploitability comes out|turns out|finishes as|shall stay confirmed`

## Operator reproduction

```bash
npm ci
npm run test:discovery-ri-binding
npm run pqc -- discovery ri --path ./examples/discovery-lab --posture baseline
# optional risk-feed display annotations:
npm run pqc -- discovery ri --path ./examples/discovery-lab --authorize-ri-feed YES
```

`discovery ri` is the operator CLI for this binding. Unknown/empty `--collectors` fail closed. Risk feed requires exact `--authorize-ri-feed YES`.

## Independent review

See [independent-review-handoff.md](./independent-review-handoff.md). Implementer does **not** self-approve.
