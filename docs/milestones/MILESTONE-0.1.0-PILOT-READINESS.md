# Milestone workstream — Enterprise Pilot Readiness (stays v0.1.0)

**Product version remains:** `0.1.0` (no release bump)  
**Phase status:** **active** — see [`PHASE-ENTERPRISE-PILOT-READINESS.md`](../pilot/PHASE-ENTERPRISE-PILOT-READINESS.md).  
**Intent:** Prove deploy / operate / trust — **not** feature development.

Five deliverables deepen pilot operability without rebranding the platform version.

| Deliverable | Status criteria |
|-------------|-----------------|
| Clean installation | `npm run install:smoke` exits 0 on Node 20/22/24 |
| Enterprise deployment | `npm run deploy:validate` exits 0; Dockerfile uses Node 24 + `npm ci`; compose + K8s probes on 3457 |
| Operational audit | Discovery/assessment share a correlation id; export bundle has digest; no secrets in events |
| Recovery testing | Checkpoint restore + interrupted orchestrator resume + backup digest verified |
| Pilot validation | `runPilotValidation(examples/pilot-estate)` passes |

Evidence IDs: see [`docs/evidence/REGISTER.md`](../evidence/REGISTER.md) (`EV-INSTALL`, `EV-DEPLOY`, `EV-PILOT`).
