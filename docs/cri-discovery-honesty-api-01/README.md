# CRI-DISCOVERY-HONESTY-API-01 — R9 plan/RI honesty HTTP surfaces

| Field | Value |
|---|---|
| Mission | Wire R1/R2 bridges into HTTP API with honesty banners |
| Endpoints | `POST /api/discovery/plan` · `POST /api/discovery/ri` |
| Test | `npm run test:discovery-honesty-api` |

## Non-claims

Planning ≠ execution · ADR 0002 non-merge · no READY · no org CONFIRMED · RI feed requires exact `authorizeRiFeed=YES` (display only; soft tokens rejected) · no remotes.

Path containment uses `path.relative` boundary checks (not naive `startsWith(cwd)`), rejecting sibling absolute prefixes.

## Example

```bash
curl -s -X POST http://localhost:3000/api/discovery/plan \
  -H 'content-type: application/json' \
  -d '{"path":"examples/discovery-lab","posture":"baseline"}'
```
