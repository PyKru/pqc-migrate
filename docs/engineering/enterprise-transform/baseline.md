---
cursor:
  subagentId: "bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78"
---

# TRANSFORM-04 — Phase 0 baseline

| Field | Value |
|---|---|
| Mission | **CRI-ENTERPRISE-TRANSFORM-04** |
| Tracker | **CRCR-230** |
| SoT | Origin `krutik-shah/pqc-migrate` (maps GitHub `PyKru/pqc-migrate`) |
| Baseline SHA | **`51c1da5d1c108e5c53fdfa1e496ef05bacb32339`** (verified `origin/main`) |
| Prior honesty tip | #201 `CRI-BOUNDARY-POLICY-SEALS-FLOOR-01` (CYCLE-028) |
| Prior CBOM tip | #200 CBOM-EX-044 certificateFileExtension Wire→DTO (`5331023f…`) |
| Package | `pqc-migrate@0.1.0` |
| Recon date | 2026-12-13 |
| Director | `bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78` |
| Implementer (next) | Transform `bc-17867a0c-0843-5830-99ac-b54f441191aa` |
| Delivery | **ONE** branch · **ONE** comprehensive PR · never self-merge |

## Tip verification

| Check | Result |
|---|---|
| `git fetch origin main` + `git rev-parse HEAD` | **MATCH** `51c1da5d1c108e5c53fdfa1e496ef05bacb32339` |
| Tip subject | `fix(honesty): tip-floor boundary/policy seals (CYCLE-028) (#201)` |
| Parent CBOM | `5331023 feat(cbom): CBOM-EX-044 … (#200)` |
| Working tree | Detached at `origin/main` for Director recon (no product Δ) |

## Auth / merge / holds (current)

| Surface | State |
|---|---|
| Met seals | `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` **hard-false** (tip floor #199+) |
| SoftHSM≠hardware | **KEEP** (tip floor #186+) |
| invent stream | **CLOSED** |
| JWKS Phase 3 | **STOPPED** |
| Rank 11 auto prod cert replace | **FORBIDDEN** |
| EXTERNAL_HOLD ranks 6–9 | Scaffolding complete · **NOT APPROVED** / incomplete (see `docs/external-holds/external-hold-register.md`) |
| Gate E class policy | `AGENT_MERGE_PERMITTED` (honesty/transform class) |
| Gate E ops | **BLOCKED_OPERATIONAL** — ambient Origin token **not merge-scoped** (CRCR-201 remint paused) |
| Land path | **Human Origin UI** until remint; Transform/IR/RA **never self-merge** |

## Prior transform attestations (inherited)

| Pack | Attestation |
|---|---|
| TRANSFORM-01 | Store `docs/cri-enterprise-transform/` — IR PASS history; leaf extracts / RI façades |
| TRANSFORM-02 | #163 era — PKCS12 hygiene · reassess schema · CBOM-EX-031–034 · authz goldens |
| TRANSFORM-03 | #164/#165 era — collectors expand · CBOM-EX-035/036 · mutate YES · stage≠cutover · mission label TRANSFORM-03 |
| Tip-floor densification | CYCLE-013→028 — provider honesty · leaf cutover · lab orch · multi-posture/ranking · PKCS12/transform docs · golden docs · Met seals + L-DENIAL-TAIL · boundary/policy seals |
| CBOM excellence micro-slices | EX-037→044 landed; micro-slice stream **paused into TRANSFORM-04** per CRCR-230 |

## Environment note (DX residual)

| Observation | Impact |
|---|---|
| `asn1js` / `pkijs` declared in `package.json` but **absent from this VM’s `node_modules`** | `npm run diagnose:maturity-exit-claims` fails module resolve via PKCS12 parse import |
| Remediation class | **Authorized DX** — ensure install/`npm ci` in Transform environment + CI; do not weaken PKCS12 tip floor |

## Explicit non-claims at baseline

- Tip floors / CI green ≠ Exit 5/6 Met  
- SoftHSM / LocalStack green ≠ hardware custody / live cloud KMS  
- CBOM field fidelity ≠ Discovery→Risk complete / consumer certification  
- `closesProductionOrchestrationGap === false` retained  
- Authorized Decision ≠ production cutover  
- CycloneDX is interchange, **not** the internal domain model  

## Pointers

| Doc | Path |
|---|---|
| Mission | [TRANSFORM-04-mission.md](./TRANSFORM-04-mission.md) |
| Maturity audit | [capability-maturity-audit.md](./capability-maturity-audit.md) |
| Plan | [transform-plan.md](./transform-plan.md) |
| Blockers | [blocker-register.md](./blocker-register.md) |
