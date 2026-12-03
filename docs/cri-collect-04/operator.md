# CRI-COLLECT-04 — Operator runbook

## Run locally

```bash
npm ci
npm run test:discovery:conformance
```

Expected: **26** tests passed (COLLECT-04A hardened suite) · offline · no network / cloud credentials / privileged modules.

See also `docs/cri-collect-04a/` for R2–R5 + C6 residual remediation.

## What it proves

Every **registered** Discovery collector (`listCollectors()`) has a conformance adapter and passes C1–C9 under the matrix in `docs/cri-collect-04/conformance-matrix.md`, with **explicit** exemptions where a cell is unsupported or collector-specific offline limits apply.

## What it does **not** prove

- Production accuracy or estate completeness
- Live TLS endpoint correctness (shape-double only)
- Live Kubernetes / cloud inventory
- Continuous ingestion readiness or certification
- SoftHSM / hardware HSM claims

## Extending

1. Register the collector in orchestrator `REGISTRY` (product change — out of COLLECT-04 scope unless separately authorized).
2. Add `REGISTERED_COLLECTOR_IDS` + matrix row cells in `discovery/conformance/matrix.ts`.
3. Add an adapter in `discovery/conformance/adapters/registry.ts` with profile + exemptions.
4. Ensure unsupported cells have written exemptions (inventory test enforces this).
5. Add a mutant only if a new check class needs coverage — do not mutate production collectors.

## CI

Job `discovery-conformance` in `.github/workflows/ci.yml` runs the same npm script. Security / gate jobs are unchanged.
