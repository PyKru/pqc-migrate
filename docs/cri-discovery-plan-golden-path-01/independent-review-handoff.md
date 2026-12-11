# Independent Review Handoff — CRI-DISCOVERY-PLAN-GOLDEN-PATH-01

## Freeze

| Field | Value |
|---|---|
| Mission | Integrated Model B Discovery → CBOM → Assessment → Planning |
| Baseline at kickoff | `1071be6e57cdec65f725d0fbb7dc10c39c92e27c` |
| Review tip (IR challenge) | `47550309f58f66cf8e0ba691cb23aed2cda38bc1` |
| Post-IR hygiene tip | `768c759d6eaaa15c756d3e00c52f8f54d3a5fef5` (L-TYPE / L-ASSERT) |
| Package | `0.1.0` |
| Implementer status | IR **VERIFIED_WITH_LIMITATIONS**; hygiene pushed — **do not self-upgrade verdict** |

**Do not** issue an independent verdict as the implementer. Coordinator routes IR to the documented Independent Reviewer process / IR agent.

## Reproduction

```bash
git rev-parse HEAD
npm ci
npm run test:platform-golden-path
# Existing jobs must remain independent:
npm run test:discovery:conformance
npm run test:cbom-schema
```

## Reviewer attack list (required)

1. Identity stability and collision behavior (similar names, shared certs, conflicts).
2. Whether the test truly exercises **registered** collectors via `runDiscovery` / REGISTRY (not isolated stubs).
3. Whether downstream assessment/plan consume the **same** discovered asset ids (not unrelated fixtures).
4. Model A / Model B separation (`inventoryAssetIdsEqual`, `refuseCrossModelMerge`, `mergesDualInventory: false`).
5. Provenance and trust-state preservation (no ASSERTED_UNVERIFIED → CONFIRMED).
6. Whether CI job `platform-golden-path` proves the entire path without replacing conformance/schema jobs.
7. Whether any product-readiness claim exceeds the evidence (local fixture ≠ live estate).

## Inputs

- This pack under `docs/cri-discovery-plan-golden-path-01/`
- ADR 0002 (+ planning-projection amendment)
- Code: `shared/domain/assets/discovery-planning-projection.ts`, `capabilities/discovery/discovery-plan-bridge.ts`
- Tests: `tests/integration/platform-golden-path.test.ts`, `tests/unit/discovery-engine/platform-golden-path-adversarial.test.ts`
- Fixture: `examples/discovery-lab/`
- Store evidence pack (coordinator): `docs/cri-discovery-plan-golden-path-01/` in Project store

## Expected independent verdict vocabulary

Use exactly one: `VERIFIED` | `VERIFIED_WITH_LIMITATIONS` | `NOT_VERIFIED`.

Implementer recommendation (non-binding): **VERIFIED_WITH_LIMITATIONS** — local fixture spine complete; residuals (collector L-WALL/L-SNIFF, no durable Model B store, no RI binding / R2+) retained.

## Non-merge

Do not auto-merge. IR acceptance is required before merge authorization.
