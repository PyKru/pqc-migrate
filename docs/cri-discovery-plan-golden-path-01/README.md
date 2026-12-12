# CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 — Integrated Discovery → Plan spine

| Field | Value |
|---|---|
| Mission | R1 integrated local Discovery → CBOM → Assess → Plan |
| Mode | Local / offline only |
| Baseline (mission start) | `1071be6e57cdec65f725d0fbb7dc10c39c92e27c` |
| CI job | `platform-golden-path` (supplements `discovery-conformance` + `cbom-schema`) |
| Test command | `npm run test:platform-golden-path` |

## What landed

- Planning projection without merge: `shared/domain/assets/discovery-planning-projection.ts`
- Typed bridge: `capabilities/discovery/discovery-plan-bridge.ts` → `assessAndPlanFromDiscoveryInventory`
- Multi-collector fixture: `examples/discovery-lab/` (+ public-only `jwks/keys.jwks`)
- E2E: `tests/integration/platform-golden-path.test.ts`
- Adversarial: `tests/unit/discovery-engine/platform-golden-path-adversarial.test.ts`
- ADR 0002 amendment (planning projection honesty)

## Path exercised

```text
runDiscovery (REGISTRY collectors)
  → Model B inventory + stable assetId
  → discoveryInventoryToCbom + official schema validate
  → projectDiscoveryInventoryForPlanning (mergesDualInventory=false)
  → assessDiscovery → planFromAssessment
```

## Non-claims (preserved)

- Not RI maturity exit 2 / risk exit 3
- Not durable Model B inventory authority / CMDB
- Not live estate / continuous ingest / CRI-00 disposition
- Not production orchestration / auto cert-key replace
- Not FIPS / physical HSM / enterprise readiness
- JWKS Phase 3 docs reconciliation remains STOPPED
- SoftHSM ≠ hardware; BENCH-03/04 NOT_AUTHORIZED
- **L-PLAN-INVENT-SOT** / **L-PLAN-VOCAB-INVENT-01** — projection `notes` scanned for READY/CONFIRMED/planning=execution/dual-inventory/live-estate invent; claim-local clears (incl. `Planning ≠ execution`); soft-omit `{}` THROW
- **L-PLAN-VOCAB-INVENT-02** — `org is CONFIRMED` invent+THROW
- **L-PLAN-VOCAB-INVENT-03** — `org shall|will be CONFIRMED` · `organization is CONFIRMED` · `org equals|got|has been CONFIRMED`
- **L-PLAN-VOCAB-INVENT-04** — `org remains|must be|should be|already is CONFIRMED` · `organization will be CONFIRMED`
- **L-PLAN-VOCAB-INVENT-05** — `org becomes|stays|proves|will remain CONFIRMED` · `organization remains|must be|should be|stays CONFIRMED`
- **L-PLAN-VOCAB-INVENT-06** — `org turns into|already stays|is sure to be|has become CONFIRMED` · `organization becomes|proves|will remain|already is CONFIRMED`
- **L-PLAN-VOCAB-INVENT-07** — `org ends up|proves to be|will stay|shall remain|is bound to be CONFIRMED` · `organization turns into|has become|is sure to be CONFIRMED`
- **L-PLAN-VOCAB-INVENT-08** — `org comes out|turns out|finishes as|shall stay CONFIRMED` · `organization comes out|turns out|finishes as|shall stay|is destined to be CONFIRMED`

## Operator reproduction

```bash
npm ci
npm run test:platform-golden-path
npm run pqc -- discovery plan --path ./examples/discovery-lab --posture baseline
```

`discovery plan` is the operator CLI for this spine (planning ≠ execution; ADR 0002 non-merge). Unknown or empty `--collectors` fail closed (non-zero exit); omit the flag for defaults.

## Independent review

See [independent-review-handoff.md](./independent-review-handoff.md). Implementer does **not** self-approve.
