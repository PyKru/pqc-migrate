# CVR-01 Phase 2 — Cryptographic Research Intelligence

**Status:** `PHASE_2_IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Package:** `0.1.0`  
**Phase 1 verdict (unchanged):** `PHASE_1_VERIFIED_WITH_LIMITATIONS` @ `50cbab6`  
**Authoritative proposal / approval:** `3074b8f` / `8e46c73`

## Pipeline

`Research Source → Artifact Ingestion → Provenance → Claim Extraction → Claim Normalization → Research Assessment → Technical Scope`

Phase 2 does **not** determine organizational exposure, risk, or migration actions.

## Quick start

```bash
npm run demo:cvr:phase2
npm run test:cvr:phase2
npm run test:cvr:phase1   # historical regression
```

```bash
npx tsx cli/pqc-migrate.ts cvr case create --store .cvr-store --seed demo-case --label "lab"
npx tsx cli/pqc-migrate.ts cvr research ingest --create-case --artifact tests/fixtures/cvr-phase2/sensational-pq-break.json --store .cvr-store --case-seed lab
```

## Documents

| Doc | Purpose |
|---|---|
| [research-ingestion.md](./research-ingestion.md) | M1 ingestion |
| [source-provenance.md](./source-provenance.md) | Provenance & authenticity |
| [claim-model.md](./claim-model.md) | M2 claim extraction |
| [claim-normalization.md](./claim-normalization.md) | M3 taxonomy |
| [research-assessment.md](./research-assessment.md) | M4 assessments |
| [technical-scope.md](./technical-scope.md) | M5 scope |
| [threat-model.md](./threat-model.md) | Adversarial assumptions |
| [adversarial-test-report.md](./adversarial-test-report.md) | M6 results |
| [implementation-report.md](./implementation-report.md) | Commit lineage & evidence |
| [independent-review-handoff.md](./independent-review-handoff.md) | Reviewer pack |

## Medium residual hardening

See [`../phase-2-medium-residual-hardening/`](../phase-2-medium-residual-hardening/).

## High-severity remediation

See [`../phase-2-remediation/`](../phase-2-remediation/) for F-P2-01..04 remediations.
Implementation status: `PHASE_2_HIGH_REMEDIATION_COMPLETE_READY_FOR_INDEPENDENT_REVERIFICATION`.
Original independent review at [`../phase-2-independent-review/`](../phase-2-independent-review/) remains unchanged.

## Non-goals (explicit)

Organizational asset matching, exposure verdicts, risk scoring, migration recommendations/execution, unrestricted crawling, new trust anchors, certification/FIPS claims.
