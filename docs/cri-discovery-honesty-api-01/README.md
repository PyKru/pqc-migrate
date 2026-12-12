# CRI-DISCOVERY-HONESTY-API-01 — R9/R7 plan/RI/reassess honesty HTTP surfaces

| Field | Value |
|---|---|
| Mission | Wire R1/R2/R7 bridges into HTTP API with honesty banners |
| Endpoints | `POST /api/discovery/plan` · `POST /api/discovery/ri` · `POST /api/discovery/reassess` |
| Test | `npm run test:discovery-honesty-api` |

## Non-claims

Planning ≠ execution · ADR 0002 non-merge · no READY · no org CONFIRMED · RI feed requires exact `authorizeRiFeed=YES` (display only; soft tokens rejected) · local reassess ≠ continuous ingestion · no remotes.

Path containment uses `path.relative` boundary checks (not naive `startsWith(cwd)`), rejecting sibling absolute prefixes. Missing in-workspace roots fail-closed as **400** (`does not exist`) before collectors run (**L-PATH-ENOENT**). Reassess echoes `assessmentWithRiFeed` for parity with RI when exact `authorizeRiFeed=YES` (**L-FEED-BODY**).

## Invent SoT

- **L-API-INVENT-SOT** — empty API text surface soft-omits invent flags → THROW; plan/RI/reassess responses assert banners/limitations/note before emit.
- **L-API-VOCAB-INVENT-01** — READY/CONFIRMED/execution/dual-inventory/live-estate free-text paraphrases invent+THROW; claim-local `not`/`never`/`do not`/`≠` clears.
- **L-API-VOCAB-INVENT-02** — `continuous ingestion ready (now)` · readiness now · `org is CONFIRMED` · `planning =|means execution` · `Merges Model A and B inventories` · `live estate is complete` invent+THROW.
- **L-API-VOCAB-INVENT-03** — `continuous ingestion is now ready` · `Merges Model A & B inventories` (ampersand) invent+THROW.
- **L-API-VOCAB-INVENT-04** — `continuous ingestion is already ready` invent+THROW.
- **L-API-VOCAB-INVENT-05** — `is still|remains|got|shall be ready` · `Merges Model A with B inventories`.
- **L-API-VOCAB-INVENT-06** — `becomes|stays|proves|must be ready` · `Merges Model A plus B inventories`.
- **L-API-VOCAB-INVENT-07** — `turns into|will remain|already stays|is sure to be ready` · `Merges Model A alongside B inventories`.
- **L-API-VOCAB-INVENT-08** — `ends up|has become|proves to be|will stay ready` · `Merges Model A beside|next to B inventories`.
- **L-API-VOCAB-INVENT-09** — `comes out|turns out|finishes as|shall stay ready` · `Merges Model A against|versus B inventories`.

## Example

```bash
curl -s -X POST http://localhost:3000/api/discovery/plan \
  -H 'content-type: application/json' \
  -d '{"path":"examples/discovery-lab","posture":"baseline"}'

curl -s -X POST http://localhost:3000/api/discovery/reassess \
  -H 'content-type: application/json' \
  -d '{"path":"examples/discovery-lab","posture":"baseline","includeRi":true}'
```
