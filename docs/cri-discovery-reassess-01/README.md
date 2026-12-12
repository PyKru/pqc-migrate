# CRI-DISCOVERY-REASSESS-01 — R7 local Discovery reassessment

| Field | Value |
|---|---|
| Mission | Local one-shot Discovery→Plan (+ optional RI) reassessment without READY invent |
| CLI | `npm run pqc -- discovery reassess --path ./examples/discovery-lab` |
| HTTP | `POST /api/discovery/reassess` |
| Dashboard | Control Center → **Discovery reassess (honesty)** |
| Test | `npm run test:discovery-reassess` · `npm run test:discovery-honesty-api` · `npm run test:discovery-honesty-dashboard` |

## Non-claims

Local reassessment ≠ continuous ingestion · never emits `CONTINUOUS_INGESTION_READY` · not production scale · ADR 0002 non-merge · planning ≠ execution · no remotes · no org CONFIRMED.

Optional `--include-ri` / `includeRi: true` reuses R2 binding; risk feed still requires exact `--authorize-ri-feed YES` / `authorizeRiFeed: "YES"`. Soft tokens (`yes`, `Yes`, …) stay unauthorized.

## Hygiene (`CRI-DISCOVERY-REASSESS-HYGIENE-01`)

- **L-FEED-BODY:** HTTP + CLI reassess JSON echo `assessmentWithRiFeed` (parity with `POST /api/discovery/ri`) when exact YES authorizes the display-only feed; otherwise `null`.
- **L-PATH-ENOENT:** Missing in-workspace roots fail as **400** via shared `resolveWorkspacePath` (not 500 from `runDiscovery`).
- **L-REASSESS-HTTP-COV:** Reassess HTTP suite covers empty collectors, sibling-prefix, and `/tmp` escape like plan.
- **L-CC-YES:** Control Center default **Discovery reassess (honesty)** stays unauthorized; **Discovery reassess + YES feed (honesty)** sends exact `authorizeRiFeed: "YES"`.
- **L-REASSESS-INVENT-SOT** / **L-REASSESS-VOCAB-INVENT-01** — empty text surface soft-omit THROW; READY/CONFIRMED/execution/dual-inventory free-text invent+THROW; claim-local clears (incl. does-not-emit / never-claimed).
- **L-REASSESS-VOCAB-INVENT-02** — `Merges Model A and|& B inventories` invent+THROW.
- **L-REASSESS-VOCAB-INVENT-03** — `org is CONFIRMED` invent+THROW.
- **L-REASSESS-VOCAB-INVENT-04** — `org shall|will be CONFIRMED` · `organization is CONFIRMED` · `org equals|got CONFIRMED`.
- **L-REASSESS-VOCAB-INVENT-05** — `org remains|must be|should be|already is|has been CONFIRMED` · `organization will be CONFIRMED`.
- **L-REASSESS-VOCAB-INVENT-06** — `org becomes|stays|proves|will remain CONFIRMED` · `organization remains|stays|must be|should be CONFIRMED`.
- **L-REASSESS-VOCAB-INVENT-07** — `org turns into|already stays|is sure to be|has become CONFIRMED` · `organization becomes|proves|will remain|already is CONFIRMED`.
- **L-REASSESS-VOCAB-INVENT-08** — `org ends up|proves to be|will stay|shall remain|is bound to be CONFIRMED` · `organization turns into|has become|is sure to be CONFIRMED`.
