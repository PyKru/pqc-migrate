# Independent review handoff — CRI-DISCOVERY-RI-BINDING-01

| Field | Value |
|---|---|
| Mission | R2 Discovery → RI → optional Risk (local) |
| Branch | `cursor/r2-discovery-ri-binding-cf04` |
| Implementer | Worker `bc-71a71576-11a9-533e-b498-94ec6260cf04` |
| SoD | Implementer must **not** self-issue final VERIFIED* — coordinator attaches IR worker |

## Review focus

1. AssetId correlation across inventory / RI determinations / assess-plan
2. Fail-closed family≠parameter (`assertNoSilentFamilyApplicable`)
3. No READY / org CONFIRMED / remote enablement / Model A/B merge
4. Risk feed requires exact `YES` token; annotations are display-only
5. ADR 0002 amendment honesty flags
6. Source-code parameterSet hint does not overclaim runtime proof

## Suggested commands

```bash
npm run test:discovery-ri-binding
npx tsc --noEmit
npm run boundaries
```

## Self adversarial pass (implementer)

Recorded in store cycle journal + `docs/cri-autonomous-engineering/cycles/CYCLE-001-*.md` — not a substitute for independent IR.
