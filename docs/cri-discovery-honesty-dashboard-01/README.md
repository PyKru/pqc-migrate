# CRI-DISCOVERY-HONESTY-DASHBOARD-01 — R9 Control Center honesty UX

| Field | Value |
|---|---|
| Mission | Wire R1/R2 honesty HTTP surfaces into the Control Center discover tab |
| Surfaces | `POST /api/discovery/plan` · `POST /api/discovery/ri` (via dashboard helpers) |
| Fixture | `examples/discovery-lab` |
| Test | `npm run test:discovery-honesty-dashboard` |

## Non-claims

Planning ≠ execution · ADR 0002 non-merge · no READY · no org CONFIRMED · RI feed stays unauthorized unless exact `authorizeRiFeed=YES` (dashboard default omits the token) · no remotes · enterprise plane expansion out of scope.

Legacy Model A `POST /api/discover` (sample-estate) remains available; path containment uses the same `isPathInsideWorkspace` boundary check as the honesty APIs.

## Operator

1. Open dashboard `/` → **Find risk**.
2. **Discovery plan (honesty)** → banners + golden-path counts from R1 bridge.
3. **Discovery RI (honesty)** → quarantined RI binding locks; feed default-off.
