---
cursor:
  subagentId: "bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78"
---

# Mission skill — CRI-EXIT6-LAB-CADENCE-HONESTY-01

| Field | Value |
|---|---|
| Mission ID | `CRI-EXIT6-LAB-CADENCE-HONESTY-01` |
| Cycle | AGENTIC LOOP CYCLE-001 |
| Baseline SHA | `5b2610b36b98b6dc97b003a419dec3fcd6f75dd7` (`origin/main` tip post-#166) |
| SoT repo | Origin `krutik-shah/pqc-migrate` |
| Implementer | CRI Enterprise Transform (`bc-17867a0c-0843-5830-99ac-b54f441191aa`) |
| Director | `bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78` |
| Delivery | **One** coherent PR — never self-merge |
| Claim posture | `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` stay **hard-false** — **do not claim Met** |

---

## 1. Mission title and identifier

**CRI-EXIT6-LAB-CADENCE-HONESTY-01** — Exit-6 lab reassessment cadence ≠ org ops soak honesty densification + `planTargetMigration` mutate-authorization Decision parity (non-Met).

## 2. Executive objective

Raise independently reviewable **Exit 5–6 honesty density** on tip after #165/#166 by (a) machine-citing that lab discovery-reassess cadence is **not** org operational soak evidence, and (b) aligning `capabilities/pqc_migration/targets.ts` non-dry-run gates with the existing `requireMutateAuthorization` / exact-`YES` Decision pattern already on orch/execute — without flipping any Met seal, closing the production orch gap, or opening TRANSFORM-04.

## 3. Business and product rationale

Enterprise readiness here means **authorization realism** and **operational honesty**, not SSO/K8s/dashboard theater. Post-#166 CBOM XML description residual is closed; the highest-leverage authorized leftover is Exit-6 non-claim densification (G6-07) packed with the remaining mutate-authz parity hole on target planning. Operators and reviewers must not mistake CI-green lab reassess loops for Exit 6 Met or fleet soak.

## 4. Current-state evidence

Traced on baseline `5b2610b36b98b6dc97b003a419dec3fcd6f75dd7` (see also `docs/engineering/agentic-loop/cycle-001-recon.md`):

| Fact | Path |
|---|---|
| Exit-5 lab orch scenario present (non-Met) | `/agent/repos/pqc-migrate/tests/integration/exit5-lab-orch-evidence.test.ts` |
| Exit-5/6 verifier + Met hard-false | `/agent/repos/pqc-migrate/core/security-assessment/maturity-exit-claims.ts` |
| SoftHSM≠hardware / READY / auto-replace Exit-6 cites present | same verifier (`exit6-softhsm-ne-hardware`, `exit6-ready-forbidden-invent`, `exit6-auto-replace-forbidden-cite`) |
| Lab cadence ≠ ops soak **absent** | no matching check id / README machine-cite |
| Orch/execute mutate Decision wired | `/agent/repos/pqc-migrate/capabilities/pqc_migration/orchestration.ts`; `/agent/repos/pqc-migrate/migration/execution/index.ts` |
| Targets still legacy boolean authz | `/agent/repos/pqc-migrate/capabilities/pqc_migration/targets.ts` → `requireAuthorization({ authorized: authorize })` |
| Reassess envelope forbids READY; does not claim Met | `/agent/repos/pqc-migrate/capabilities/discovery/discovery-reassess-evidence.ts` |
| CBOM-EX-037 landed | `/agent/repos/pqc-migrate/tests/unit/interop/cbom-xml-component-description.test.ts` |

## 5. Exact baseline SHA

**`5b2610b36b98b6dc97b003a419dec3fcd6f75dd7`**

```bash
git fetch origin main
git checkout -B cursor/exit6-lab-cadence-honesty-ff78 origin/main
git rev-parse HEAD   # must equal 5b2610b36b98b6dc97b003a419dec3fcd6f75dd7 at branch creation; rebase if tip moved and re-freeze in PR body
```

If `origin/main` moves before coding starts, re-freeze the new tip SHA in the PR body and do not silently expand scope.

## 6. Scope

1. **Verifier:** Add Exit-6 honesty check (suggested id `exit6-lab-cadence-ne-ops-soak`) in `maturity-exit-claims.ts` that **passes** while asserting lab reassess / Exit-5 lab orch evidence is **not** org ops soak and **does not** imply `claimsExit6Met`. Keep all Met literals `false`.
2. **Docs:** One explicit banner line in `/agent/repos/pqc-migrate/docs/cri-exit5-lab-orch-evidence/README.md` (and optional REVIEW_MAP note) stating lab reassess cadence ≠ org operational soak; Exit 6 remains Not Met.
3. **Authz parity:** Wire `planTargetMigration` non-dry-run path to `requireMutateAuthorization` (boolean and/or exact `authorizeToken: "YES"`); soft tokens refuse; authorized Decision **never** implies cutover / `autoReplaceProductionCerts` stays `false`.
4. **Tests:** Extend `/agent/repos/pqc-migrate/tests/unit/maturity-exit-claims.test.ts` for the new check; extend `/agent/repos/pqc-migrate/tests/unit/enterprise-transform-03-authz-mutate.test.ts` (or add a small dedicated targets authz unit) for soft-token refuse + exact-YES / Decision on targets; keep `npm run test:exit5-lab-orch` green.
5. **Optional thin:** Comment lock on `targets.ts` header noting Decision parity with orch/execute; do not rewrite planning stages.
6. **PR hygiene:** One PR; body starts **Awaiting Coordinator IR**; never self-merge; no Met language.

## 7. Explicit non-goals

- Claiming Exit 5 Met / Exit 6 Met / all-six Met  
- Closing `closesProductionOrchestrationGap`  
- R3/R4/R5 formal packs · CRI-00 disposition  
- SoftHSM = hardware · hardware/KMS soak · org IdP / SSO / K8s / dashboard  
- Remotes / live cloud / live K8s / tls-endpoint R1  
- JWKS Phase 3 · invent stream reopen · READY seals · A/B merge · auto prod replace  
- TRANSFORM-04 / broad architectural rewrite  
- New CBOM field-fidelity cycle bump (cycle stays `CBOM-EX-035` unless unrelated accidental touch — prefer **no** CBOM fidelity edits)  
- Self-merge  

## 8. Architectural constraints

- Implement against in-repo `ARCHITECTURE.md` + `CONTRACTS.md`; update contracts **only** if `planTargetMigration` options schema gains `authorizeToken` (document in same PR).  
- Local-first; authorize-gated mutate; never silent downgrade.  
- Enterprise = crypto semantics · identity · evidence · authz · ops honesty — not theater.  
- CycloneDX is not the internal domain model (out of scope here anyway).  
- Preserve `autoReplaceProductionCerts: false` and planning ≠ cutover.

## 9. Files and modules likely to be affected

| Path | Change |
|---|---|
| `/agent/repos/pqc-migrate/core/security-assessment/maturity-exit-claims.ts` | New `exit6-lab-cadence-ne-ops-soak` (or equivalent) check |
| `/agent/repos/pqc-migrate/tests/unit/maturity-exit-claims.test.ts` | Assert new check passes; Met still false |
| `/agent/repos/pqc-migrate/docs/cri-exit5-lab-orch-evidence/README.md` | Lab≠ops soak banner |
| `/agent/repos/pqc-migrate/docs/cri-exit5-lab-orch-evidence/REVIEW_MAP.md` | Optional one-line review note |
| `/agent/repos/pqc-migrate/capabilities/pqc_migration/targets.ts` | `requireMutateAuthorization`; optional `authorizeToken` |
| `/agent/repos/pqc-migrate/tests/unit/enterprise-transform-03-authz-mutate.test.ts` | Targets parity cases |
| `/agent/repos/pqc-migrate/CONTRACTS.md` | Only if options schema changes |
| `/agent/repos/pqc-migrate/package.json` / CI | Optional `test:exit6-lab-cadence` alias **or** fold into existing `test:exit5-lab-orch` / `test:enterprise-transform-03` — prefer reuse over new theater job |

Compatibility re-export `/agent/repos/pqc-migrate/migration/workflows/targets.ts` should keep exporting the same function; leaf SoT remains `capabilities/pqc_migration/targets.ts`.

## 10. Detailed implementation sequence

1. Fetch/freeze baseline; create branch `cursor/exit6-lab-cadence-honesty-ff78` (or Coordinator-assigned name matching `cursor/*-ff78`).  
2. Read `requireMutateAuthorization` in `shared/domain/policy/authorization.ts` and mirror orch/execute call shape.  
3. Update `planTargetMigration` options: keep `authorize?: boolean`; add optional `authorizeToken?: string`; on `!dryRun` call `requireMutateAuthorization({ action: \`migration.target.${kind}\`, authorize, authorizeToken, … })`; throw on refuse; assert Decision does not imply cutover (via existing helper if present).  
4. Add verifier check that documents/locks lab cadence ≠ ops soak (e.g. presence of Exit-5 lab scenario + reassess READY-forbidden + explicit string/token that ops soak is not claimed; **status pass while claimsExit6Met false**).  
5. Docs banner + REVIEW note.  
6. Tests: soft token refuse (`"yes"`, `"true"`); missing auth on non-dry-run throws; exact `YES` or authorized boolean with Decision schema accepts without flipping cutover flags; maturity report includes new check id and Met seals false.  
7. Run scripts in §17; tip-freeze; open PR; adversarial self-check; stop for Coordinator IR.  
8. On VERIFIED*: update PR body to ready-for-human-merge **immediately**; never self-merge.

## 11. Specialist agent assignments

| Role | Agent | Duty |
|---|---|---|
| Implementer | CRI Enterprise Transform `bc-17867a0c-0843-5830-99ac-b54f441191aa` | Code + tests + PR |
| IR | Coordinator-dispatched independent reviewer | Challenge Met seals, SoftHSM≠hardware, no theater, tip MATCH, dry-merge |
| QA | Coordinator-dispatched or independent validation pass | Confirm script greens + negative cases |
| Director | `bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78` | Mission boundary only — no impl approval of own work |
| Human | Krutik Shah | Merge |

## 12. Required standards and references

- Store recon: `docs/engineering/agentic-loop/cycle-001-recon.md`  
- Prior residual SoT: `internal/cri-post-165-next-residuals.md` (item 2–3; EX-037 consumed by #166)  
- Exit matrices: `docs/cri-exits-5-6-gap-closure/exit-5-gap-matrix.md`, `exit-6-gap-matrix.md` (G6-07)  
- In-repo: `CONTRACTS.md` mutate authz; `LIMITATIONS.md`; `THREAT_MODEL.md` as needed  
- Preferences: high-leverage packed PR; Met hard-false; never self-merge; IR body hygiene  

## 13. Data-model changes, if applicable

- Optional additive only: `planTargetMigration` options may gain `authorizeToken?: string`.  
- No inventory/CBOM DTO changes.  
- No Met seal field flips.  
- No new readiness tokens; do not emit `CONTINUOUS_INGESTION_READY`.

## 14. API and compatibility requirements

- Existing callers using `{ authorize: true, dryRun: false }` must keep working if they already satisfied `requireAuthorization`.  
- Soft string tokens must **not** authorize when `authorizeToken` is supplied with non-`YES`.  
- CLI `--authorize YES` path that maps to boolean may remain; document if CLI later passes token (out of scope unless trivial).  
- Dry-run default (`dryRun: true`) must remain authorization-free.

## 15. Security and threat considerations

- Authorization bypass via soft tokens (`"yes"` / `"true"` / `1`) is the primary defect class this pack closes on targets.  
- Authorized planning must never be narrated as production cutover or cert auto-replace.  
- Do not export private keys; targets planning remains metadata/plan-only.  
- Do not weaken orch/execute gates while touching shared helpers.

## 16. Failure modes and recovery behavior

| Failure | Behavior |
|---|---|
| Unauthorized non-dry-run `planTargetMigration` | Throw / refuse (same family as orch) |
| Soft `authorizeToken` | Refuse |
| Verifier Met seal accidentally true | **Hard fail** CI — fix before PR ready |
| Tip moved under branch | Rebase; update SHA in PR body; do not expand scope |
| IR `REMEDIATION_REQUIRED` | Transform remediates within mission boundary; re-request IR |

## 17. Test strategy

```bash
git fetch origin main && git rev-parse origin/main
# after implementation:
npx vitest run tests/unit/maturity-exit-claims.test.ts tests/unit/enterprise-transform-03-authz-mutate.test.ts
npm run test:exit5-lab-orch
npm run test:enterprise-transform-03
npx tsc --noEmit
```

Optional: `npm run diagnose:maturity-exit-claims` — confirm Met seals print false.

## 18. Negative and adversarial test cases

- `planTargetMigration(kind, { dryRun: false, authorize: false })` throws.  
- `authorizeToken: "yes"` / `"true"` / `"Yes"` refuse when token path used.  
- `authorizeToken: "YES"` authorizes without setting cutover/auto-replace true.  
- Maturity report: new Exit-6 lab-cadence check `pass` **and** `claimsExit6Met === false`.  
- Docs/PR body must not contain “Exit 6 Met” / “ops soak complete” / SoftHSM-as-hardware invent.  
- No SSO/K8s/dashboard files added as “enterprise.”

## 19. Performance requirements, where relevant

Negligible — unit/verifier only. No new collectors, network, or soak loops. Do not add scheduled daemons (L-OPS-01 gated).

## 20. Documentation requirements

- Exit-5 lab evidence README banner: lab cadence ≠ org ops soak; Exit 6 Not Met.  
- PR body: mission ID, baseline SHA, in/out scope, Met seals hard-false, **Awaiting Coordinator IR**.  
- On VERIFIED*: update body to **IR VERIFIED_WITH_LIMITATIONS — ready for human merge** immediately.  
- Store post-merge attestation by Transform after human merge (not this Director turn).

## 21. Acceptance criteria

| # | Criterion |
|---|---|
| A1 | New Exit-6 lab-cadence≠ops-soak honesty check exists and passes on CI while Met seals remain false |
| A2 | README/REVIEW explicitly states lab≠ops soak; no Met claim |
| A3 | `planTargetMigration` non-dry-run uses `requireMutateAuthorization`; soft tokens refuse; cutover/auto-replace false retained |
| A4 | Unit coverage for A1–A3; `test:exit5-lab-orch` + `test:enterprise-transform-03` green |
| A5 | One PR from baseline tip; never self-merge; IR VERIFIED* before human-merge-ready body |
| A6 | No gated surfaces touched (R3/R4/R5 Met, remotes, JWKS P3, invent, READY, SoftHSM=hardware, SSO/K8s/dashboard) |

## 22. Evidence requirements

- PR diff cites check id + test names.  
- `verifyMaturityExitClaims()` output / unit asserts show Met false.  
- Review map pointers for human/IR (can live in PR body + Exit-5 REVIEW_MAP one-liner).  
- Absolute paths in implementer notes for Coordinator.

## 23. Rollback considerations

- Revert single PR if authz wiring breaks CLI/demo dry-run defaults.  
- Docs-only portions are safely revertible independently.  
- No data migrations; no durable store changes.

## 24. Known limitations

- Does **not** advance Exit 6 toward Met.  
- Does **not** provide org IdP, hardware custody, durable Model B, or pilot soak.  
- Lab orch scenario already exists (#163/#165 lineage); this pack densifies honesty, not a second orch rewrite.  
- CBOM excellence residual after EX-037 is not addressed (intentionally deferred; no named crypto surface left without theater).

## 25. Conditions requiring human intervention

Stop and escalate to Coordinator/human for: any request to flip Met seals; remotes/live access; production crypto mutate; private-key access; SSO/K8s/dashboard framed as Exit 6; scope expansion into TRANSFORM-04; paid services; final PR **merge** (human only). Auth for this mission ≠ auth for gated residuals.
