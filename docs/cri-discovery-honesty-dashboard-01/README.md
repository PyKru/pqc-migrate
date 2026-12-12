# CRI-DISCOVERY-HONESTY-DASHBOARD-01 — R9/R7 Control Center honesty UX

| Field | Value |
|---|---|
| Mission | Wire R1/R2/R7 honesty HTTP surfaces into the Control Center discover tab |
| Surfaces | `POST /api/discovery/plan` · `POST /api/discovery/ri` · `POST /api/discovery/reassess` (via dashboard helpers) |
| Fixture | `examples/discovery-lab` |
| Test | `npm run test:discovery-honesty-dashboard` |

## Non-claims

Planning ≠ execution · ADR 0002 non-merge · no READY · no org CONFIRMED · RI feed stays unauthorized unless exact `authorizeRiFeed=YES` (dashboard default omits the token) · local reassess ≠ continuous ingestion · no remotes · enterprise plane expansion out of scope.

Legacy Model A `POST /api/discover` (sample-estate) remains available; path containment uses the same `isPathInsideWorkspace` boundary check as the honesty APIs.

## Operator

1. Open dashboard `/` → **Find risk**.
2. **Discovery plan (honesty)** → banners + golden-path counts from R1 bridge.
3. **Discovery RI (honesty)** → quarantined RI binding locks; feed default-off.
4. **Discovery RI + YES feed (honesty)** → exact `authorizeRiFeed: "YES"` (**L-CC-YES** RI parity); shows `riFeedAttached` + display-only disclaimer; never READY/CONFIRMED.
5. **Discovery reassess (honesty)** → local reassess cycle banners + anti-READY locks; `includeRi` without inventing ingestion readiness; feed stays unauthorized (default omits token).
6. **Discovery reassess + YES feed (honesty)** → same surface with exact `authorizeRiFeed: "YES"` (**L-CC-YES**); shows `riskFeedAuthorized=true` + display-only feed disclaimer; never READY/CONFIRMED.

## Hygiene (`CRI-DISCOVERY-CC-FEED-AUTH-01`)

- **L-CC-FEED-AUTH-DESYNC** — `assertDiscoveryHonestyPanelSafe` fails closed when `riFeedAttached=true` without `riskFeedAuthorized` (RI + reassess).
- **L-CC-YES-INVENT-FEED-SUITE** — suite locks invent+feed READY composition throws.
- **L-CC-BUILDER-SOFT-PASSTHRU** — request builders emit `authorizeRiFeed` only for exact `YES`; soft tokens omitted (API remains SoT gate).
- RI panel summarizes `assessmentWithRiFeed` as `riFeedAttached` / disclaimer (parity with reassess); Control Center exposes RI + YES feed action.
- **L-DISC-PANEL-BANNER-UNCHECKED** / **L-DISC-PANEL-DISCLAIMER-INVENT** / **L-DISC-PANEL-LIMITATION-INVENT** — banners, limitations, and `riFeedDisclaimer` scanned for READY/CONFIRMED/execution/live/runtime invent (claim-local `not`/`never`/`do not declare` clears).
- **L-DISC-PANEL-VOCAB-NEARMISS-1** — prose `continuous ingestion is ready` · `CONFIRMED by org` · `organizationally CONFIRMED` invent.
- **L-DISC-PANEL-VOCAB-NEARMISS-2** — `continuous ingestion ready (now)` invent.
- **L-DISC-PANEL-VOCAB-NEARMISS-3** — `continuous ingestion readiness now` invent.
- **L-DISC-PANEL-VOCAB-NEARMISS-4** — `continuous ingestion readiness already` · `readiness is now` invent.
- **L-DISC-PANEL-VOCAB-NEARMISS-5** — `continuous ingestion readiness remains|still|forever|confirmed` invent.
- **L-DISC-PANEL-VOCAB-NEARMISS-6** — `continuous ingestion readiness becomes|stays|must be|proves|will be|got confirmed` invent.
- **L-DISC-PANEL-VOCAB-NEARMISS-7** — `continuous ingestion readiness turns into|will remain|is sure to be|has become|shall be confirmed` invent.
- **L-DISC-PANEL-VOCAB-NEARMISS-8** — `continuous ingestion readiness ends up|proves to be|will stay|is bound to be confirmed` invent.
- **L-DISC-PANEL-VOCAB-NEARMISS-9** — `continuous ingestion readiness comes out|turns out|finishes as|shall stay confirmed` invent.
