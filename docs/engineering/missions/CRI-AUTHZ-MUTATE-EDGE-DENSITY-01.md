---
cursor:
  subagentId: "bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78"
---

# Mission skill — CRI-AUTHZ-MUTATE-EDGE-DENSITY-01

| Field | Value |
|---|---|
| **Skill version** | **v1** (CYCLE-002 Director standard — Ng/Willison/Karpathy/Osmani/Pliny-class bar) |
| Mission ID | `CRI-AUTHZ-MUTATE-EDGE-DENSITY-01` |
| Cycle | AGENTIC LOOP **CYCLE-002** |
| Baseline SHA | **`a780ee1fc55fbe4e40e92cff15d518b2f3a3f1e2`** (`origin/main` tip post-#167) |
| Prior mission | `CRI-EXIT6-LAB-CADENCE-HONESTY-01` merged as #167 @ `a780ee1…` |
| SoT repo | Origin `krutik-shah/pqc-migrate` |
| Implementer | CRI Enterprise Transform (`bc-17867a0c-0843-5830-99ac-b54f441191aa`) |
| Director | `bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78` |
| Delivery | **One** coherent PR — never self-merge |
| Claim posture | `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` stay **hard-false** — **do not claim Met** |

---

## 0. Why this mission exists (teaching form)

**Ng one-liner:** *Authorization that is exact in libraries but soft/implicit at the CLI is a false sense of safety — close the gap without pretending Exit 6 is Met.*

**Operator story:** After #167, programmatic `planTargetMigration` / orch / execute correctly refuse soft tokens and accept exact `"YES"`. But the **CLI** still does:

```ts
planTargetMigration(kind, { dryRun: !authorize, authorize }) // boolean only
createOrchestratorJob({ dryRun: !authorize, authorize, actor: "cli" })
migrateLegacyBlob({ …, authorize: true }) // no authorizeToken
```

Doctrine already says CLI `--authorize YES` is the human exact token. The APIs already accept `authorizeToken`. **Wire them.** Then lock the adversarial edges (confused deputy, whitespace, all target kinds) so a junior agent cannot reintroduce soft-token footguns.

**Success:** CLI mutate entrypoints that gate on `--authorize YES` pass `authorizeToken: "YES"` (via `AUTHORIZE_MUTATE_TOKEN`) into Decision-aware APIs; adversarial units prove refuse/accept matrix; Met seals unchanged; no theater.

**Failure:** Flipping Met; claiming “authz complete = Exit 6”; SoftHSM=hardware; remotes; SSO/K8s dashboard; reinventing a third authz helper that bypasses `requireMutateAuthorization`.

---

## 1. Mission title and identifier

**CRI-AUTHZ-MUTATE-EDGE-DENSITY-01** — CLI exact-token mutate parity + adversarial mutate-authz edge densification (non-Met).

## 2. Executive objective

Raise **end-to-end mutate authorization honesty** on tip `a780ee1…` by:

1. Passing **exact** `authorizeToken: AUTHORIZE_MUTATE_TOKEN` (`"YES"`) from CLI mutate commands that already require `--authorize YES` into leaf APIs that already implement `requireMutateAuthorization`.
2. Densifying **adversarial unit coverage** for confused-deputy, whitespace/empty tokens, and all `MigrationTargetKind` soft-refuse paths.
3. Optionally densifying Exit-6 **non-claim** invent rejection for “ops soak complete” / “operational soak complete” language — **without** Met seals.

## 3. Business and product rationale

| Stakeholder question | Honest answer this mission enables |
|---|---|
| “Does `--authorize YES` mean the same thing everywhere?” | Yes — CLI and programmatic paths both exercise exact-token Decision doctrine. |
| “Can `authorize:true` + soft token sneak through?” | No — confused-deputy units prove refuse. |
| “Are we Exit 6 now?” | **No.** Authz densification ≠ ops soak ≠ Met. |

Enterprise readiness here remains **authorization realism**, not SSO/K8s/dashboard theater. Packs skill v2 §18.1 backlog with L-CLI-BOOL into **one** high-leverage PR (user preference).

## 4. Current-state evidence

Traced on baseline **`a780ee1fc55fbe4e40e92cff15d518b2f3a3f1e2`**:

| Fact | Path |
|---|---|
| Resolver exact-token doctrine | `/agent/repos/pqc-migrate/shared/domain/policy/authorization.ts` — `AUTHORIZE_MUTATE_TOKEN = "YES"`; token present ⇒ `=== "YES"` overrides boolean |
| Targets Decision wired (#167) | `/agent/repos/pqc-migrate/capabilities/pqc_migration/targets.ts` |
| Orch Decision wired | `/agent/repos/pqc-migrate/capabilities/pqc_migration/orchestration.ts` (`authorizeToken?` already on options) |
| Execute Decision wired | `/agent/repos/pqc-migrate/migration/execution/index.ts` |
| CLI boolean-only bridge | `/agent/repos/pqc-migrate/cli/pqc-migrate.ts` — `orchestrate` ~L793–800; `migration target` ~L1697–1710; `migration execute` ~L1627–1641; `migration rollback` orch ~L1684–1693 |
| Soft-token unit gaps | `/agent/repos/pqc-migrate/tests/unit/enterprise-transform-03-authz-mutate.test.ts` — targets soft list omits `" YES "` / `""`; no confused-deputy case; kinds sampled |
| Exit-6 lab≠ops-soak | Present (`exit6-lab-cadence-ne-ops-soak`); **no** soak-complete invent detector |
| Met seals | Hard-false in verifier return + units |
| CBOM cycle | `CBOM-EX-035` — **do not bump** |

## 5. Exact baseline SHA

**`a780ee1fc55fbe4e40e92cff15d518b2f3a3f1e2`**

```bash
git fetch origin main
git rev-parse origin/main
# expect: a780ee1fc55fbe4e40e92cff15d518b2f3a3f1e2 at branch creation

git checkout -B cursor/authz-mutate-edge-density-ff78 origin/main
# If tip moved: re-freeze SHA in PR body; do not expand scope
```

Branch name must match cloud policy `cursor/<descriptive>-ff78` (Coordinator may assign exact suffix).

## 6. Scope

### In scope (must ship in the one PR)

**A. CLI exact-token parity (core)**

When CLI has verified `--authorize YES` (already `argValue(...) === "YES"`), pass **both** or **token-primary**:

| CLI command | Today | Required |
|---|---|---|
| `pqc-migrate orchestrate --authorize YES` | `{ authorize: true }` | Also `authorizeToken: AUTHORIZE_MUTATE_TOKEN` (and `actor: "cli"`) |
| `pqc-migrate migration target --kind … --authorize YES` | `{ authorize }` boolean | Also `authorizeToken: AUTHORIZE_MUTATE_TOKEN` when authorizing |
| `pqc-migrate migration execute --authorize YES` | `migrateLegacyBlob({ authorize: true })` | Also `authorizeToken: AUTHORIZE_MUTATE_TOKEN` |
| `pqc-migrate migration rollback --authorize YES` | `createOrchestratorJob({ authorize: true })` | Also `authorizeToken: AUTHORIZE_MUTATE_TOKEN` |

**Clean abstraction (Karpathy — prefer, do not cargo-cult copy-paste):** add a tiny CLI-local helper in `cli/pqc-migrate.ts` (or `cli/authorize-mutate.ts` if file size warrants) e.g.:

```ts
function cliMutateAuthz(args: string[]): {
  authorized: boolean;
  authorizeToken?: typeof AUTHORIZE_MUTATE_TOKEN;
} {
  const authorized = argValue(args, "--authorize") === "YES";
  return authorized
    ? { authorized: true, authorizeToken: AUTHORIZE_MUTATE_TOKEN }
    : { authorized: false };
}
```

Map to leaf options as `{ authorize: authorized, authorizeToken, actor: "cli" }` / dryRun rules unchanged.

**Do not** invent a parallel authorization system. Import `AUTHORIZE_MUTATE_TOKEN` from the existing policy module (via policy-engine public export if available; else shared path already used by tests).

**B. Adversarial unit densification (core)**

Extend `/agent/repos/pqc-migrate/tests/unit/enterprise-transform-03-authz-mutate.test.ts` (or add `tests/unit/authz-mutate-edge-density.test.ts` wired into `test:enterprise-transform-03` **or** a new `test:authz-mutate-edge` script + CI hook — prefer extend existing suite to avoid theater jobs):

1. **Confused deputy:** `planTargetMigration(kind, { dryRun: false, authorize: true, authorizeToken: "yes" })` → throws.  
2. **Whitespace / empty:** `" YES "`, `"YES\n"`, `""` → throws on `planTargetMigration`.  
3. **Parameterized soft-refuse:** for each `MigrationTargetKind`, soft token `"yes"` throws.  
4. **Exact YES still works** on ≥1 kind with `autoReplaceProductionCerts === false`.  
5. **Static / source lock (lightweight):** `targets.ts` source must not match `/requireAuthorization/` import usage (string assert on file read) — prevents regression to legacy gate.

**C. Optional but encouraged (same PR if file-small)**

1. Exit-6 invent helper or extend existing invent detectors: free text claiming `ops soak complete` / `operational soak complete` / `org ops soak complete` is **invent** (detector returns true); honesty phrases like `lab cadence ≠ org ops soak` remain non-invent. Wire a verifier check id e.g. `exit6-ops-soak-invent-reject` that **passes** while `claimsExit6Met === false`.  
2. Strengthen `exit6-lab-cadence-ne-ops-soak` to also require REVIEW_MAP mention of the check id or lab≠ops phrase (fail-closed densification — **still Not Met**).  
3. CONTRACTS.md one-liner: CLI `--authorize YES` maps to exact `authorizeToken` on mutate entrypoints.  
4. Brief docs note under Exit-5 lab README or LIMITATIONS: CLI exact-token parity densification; Exit 6 still Not Met.

**D. PR hygiene**

One PR; body **Awaiting Coordinator IR**; Met hard-false; never self-merge; SoftHSM≠hardware; no theater files.

### Junior-agent fence — wrong PRs

| Wrong PR | Why forbidden |
|---|---|
| Flip any Met seal because “CLI authz done” | Authz ≠ Exit Met |
| Require IdP / SSO for CLI YES | Theater / gated |
| Accept `"yes"` to be “user friendly” | Violates exact-token doctrine |
| Live network authorize bypass | Remotes gated |
| New dashboard “Authorize” UI | Theater |
| TRANSFORM-04 while touching CLI | No spine; scope creep |
| CBOM cycle bump | Unrelated |

## 7. Explicit non-goals

- Exit 5/6/AllSix **Met** · R3/R4/R5 packs · CRI-00  
- SoftHSM=hardware · hardware/KMS soak · org IdP  
- Remotes/live · JWKS P3 · invent stream reopen · READY seals  
- A/B merge · auto prod replace · SSO/K8s/dashboard  
- Closing `closesProductionOrchestrationGap`  
- Changing dry-run defaults to require authorization  
- Rewriting orchestrator stage machine / migration crypto  
- CBOM fidelity edits  
- Self-merge  

## 8. Architectural constraints

- **Single mutate doctrine:** `resolveMutateAuthorization` / `requireMutateAuthorization` only.  
- CLI remains local-first; `--authorize YES` is operator approval, **never** production cutover implication.  
- `authorizationImpliesProductionCutover(decision) === false` must remain true on all authorized paths.  
- Preserve `autoReplaceProductionCerts: false` on plans.  
- Update `CONTRACTS.md` in the **same** PR when CLI↔token mapping is documented.  
- Prefer additive tests; do not weaken existing soft-token suites.

## 9. Files and modules likely to be affected

| Path | Change |
|---|---|
| `/agent/repos/pqc-migrate/cli/pqc-migrate.ts` | Exact-token wiring (+ optional helper) |
| `/agent/repos/pqc-migrate/cli/authorize-mutate.ts` | **Optional** extract helper if cleaner |
| `/agent/repos/pqc-migrate/tests/unit/enterprise-transform-03-authz-mutate.test.ts` | Adversarial densification |
| `/agent/repos/pqc-migrate/tests/unit/authz-mutate-edge-density.test.ts` | **Optional** dedicated suite |
| `/agent/repos/pqc-migrate/tests/unit/cli-authorize-mutate.test.ts` | **Optional** CLI helper unit (pure function) |
| `/agent/repos/pqc-migrate/core/security-assessment/maturity-exit-claims.ts` | Optional soak-invent check + REVIEW_MAP lock |
| `/agent/repos/pqc-migrate/tests/unit/maturity-exit-claims.test.ts` | Assert new check pass; Met false |
| `/agent/repos/pqc-migrate/CONTRACTS.md` | CLI token mapping note |
| `/agent/repos/pqc-migrate/docs/cri-exit5-lab-orch-evidence/README.md` | Optional one-line non-Met note |
| `/agent/repos/pqc-migrate/package.json` / `.github/workflows/ci.yml` | Only if new script; prefer reuse `test:enterprise-transform-03` |

**Read-only anchors:** `shared/domain/policy/authorization.ts`, `capabilities/pqc_migration/{targets,orchestration}.ts`, `migration/execution/index.ts`.

## 10. Detailed implementation sequence

1. `git fetch origin main && git checkout -B cursor/authz-mutate-edge-density-ff78 origin/main`  
2. Confirm `git rev-parse HEAD` == baseline (or re-freeze).  
3. Read `AUTHORIZE_MUTATE_TOKEN` export path from `core/policy-engine` / shared — use existing public export.  
4. Implement CLI helper; wire `orchestrate`, `migration target`, `migration execute`, `migration rollback` mutate creates.  
5. Keep unauthorized paths unchanged (`authorize` false / no token).  
6. Add adversarial units (§6.B).  
7. Optionally add soak-invent detector + verifier check (§6.C) — **Met stays false**.  
8. Update CONTRACTS (+ optional README).  
9. Run §17 commands; tip-freeze; open PR **Awaiting Coordinator IR**.  
10. Adversarial self-check against §18; stop for Coordinator IR.  
11. On VERIFIED*: flip body to **IR VERIFIED_WITH_LIMITATIONS — ready for human merge** immediately; never self-merge.

## 11. Specialist agent assignments

| Role | Agent | Duty |
|---|---|---|
| Implementer | Transform `bc-17867a0c-0843-5830-99ac-b54f441191aa` | Code + tests + one PR |
| IR | Coordinator-dispatched | Challenge token wiring, Met seals, SoftHSM≠hardware, no theater, tip MATCH |
| QA | With IR or separate | Script greens + adversarial matrix |
| Director | `bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78` | Mission boundary only |
| Human | Krutik Shah | Merge only |

## 12. Required standards and references

- Recon: `docs/engineering/agentic-loop/cycle-002-recon.md`  
- Backlog: `docs/engineering/agentic-loop/cycle-002-mission-backlog.md`  
- Prior skill residual: `docs/engineering/missions/CRI-EXIT6-LAB-CADENCE-HONESTY-01.md` §18.1 / L-CLI-BOOL  
- IR prior: `docs/cri-exit6-lab-cadence-honesty-01/IR-VERDICT.md`  
- In-repo: `CONTRACTS.md`, `THREAT_MODEL.md`, `LIMITATIONS.md`  
- Preferences: packed honesty PRs; Met hard-false; IR body hygiene; never self-merge; delete feature branch after merge  

## 13. Data-model changes, if applicable

- **None** to inventory/CBOM/DTO.  
- No new readiness tokens.  
- Optional: invent-detector function export (pure string → boolean) — not a persistence model.  
- Met seal fields unchanged hard-false.

## 14. API and compatibility requirements

### Normative resolver (unchanged; tests must keep true)

```text
authorized := (authorize === true)
if authorizeToken is present:
  authorized := (authorizeToken === "YES")  // exact; overrides boolean
```

### CLI mapping (new)

| `--authorize` value | Leaf call |
|---|---|
| absent / not `YES` | `authorize: false` or dryRun true; **no** token (or omit) |
| exact `YES` | `authorize: true` **and** `authorizeToken: "YES"` |

Soft CLI strings never authorize today (`=== "YES"`); keep that. Do not add fuzzy matching.

### Compatibility

- Programmatic callers using boolean-only remain valid.  
- Dry-run defaults remain authorization-free.  
- Compat re-export `migration/workflows/targets.ts` unchanged in behavior.

## 15. Security and threat considerations

| Threat | Mitigation |
|---|---|
| CLI/API authz semantic drift | Exact-token pass-through |
| Confused deputy boolean+soft token | Explicit unit + resolver |
| Whitespace YES smuggling | Exact equality units |
| Docs invent “ops soak complete” | Optional invent detector |
| CI-green ⇒ Met | Met literals + IR |
| Helper that bypasses Decision | Forbid — must call `requireMutateAuthorization` underneath |
| Logging secrets | CLI authz flags only; never print keys |

## 16. Failure modes and recovery behavior

| Failure | Behavior |
|---|---|
| Soft / empty / spaced token on leaf | Throw Authorization required |
| Confused deputy | Throw |
| CLI without `--authorize YES` on mutate | Refuse / dry-run as today |
| Met seal true | CI hard fail — do not merge |
| Tip moved | Rebase; re-freeze; re-IR if SHA changes |
| IR REMEDIATION_REQUIRED | Fix within scope; no Met/gated expansion |

## 17. Test strategy

```bash
git fetch origin main && git rev-parse origin/main
# after implementation @ branch tip:
npx vitest run \
  tests/unit/enterprise-transform-03-authz-mutate.test.ts \
  tests/unit/maturity-exit-claims.test.ts
# include any new authz/cli unit files

npm run test:enterprise-transform-03
npm run test:exit5-lab-orch
npm run diagnose:maturity-exit-claims
# expect: Met seals false; SoftHSM≠hardware; all checks pass (34/34 if new check added)
npx tsc --noEmit
```

Optional manual CLI smoke (local only; no remotes):

```bash
npx tsx cli/pqc-migrate.ts migration target --kind certificate
# dry-run plan; no authz required

npx tsx cli/pqc-migrate.ts migration target --kind certificate --authorize YES
# authorized plan; autoReplaceProductionCerts false
```

### Measurable evals

| Eval | Before (tip) | After (mission) | Pass rule |
|---|---|---|---|
| CLI authorize YES → authorizeToken present on leaf calls | false (boolean only) | true | code review + unit of helper |
| Confused-deputy unit | absent | present / throws | vitest |
| Spaced YES on planTargetMigration | absent/implicit | explicit throw | vitest |
| Soft-refuse × all kinds | partial | complete | vitest |
| Met seals | false | false | diagnose + unit |
| Theater files in diff | — | ∅ | IR |
| Optional soak-invent check | absent | pass ∧ Met false | diagnose |

## 18. Negative and adversarial test cases

| # | Case | Expect |
|---|---|---|
| N1 | `authorizeToken: "yes"` + `authorize: true`, dryRun false | throw |
| N2 | `authorizeToken: " YES "` / `"YES\n"` / `""` | throw |
| N3 | Each kind + `authorizeToken: "yes"` | throw |
| N4 | `authorizeToken: "YES"` | accept; autoReplace false; hybrid transition-only |
| N5 | Default dry-run | no authz |
| N6 | CLI helper: `"yes"` / `"Yes"` / `"true"` argv equivalents via `argValue===YES` | authorized false |
| N7 | Met seals remain false when all new checks pass | assert |
| N8 | Diff must not add sso/k8s/dashboard/helm theater | IR |
| N9 | SoftHSM≠hardware check still pass | diagnose |
| N10 | Optional: note `"ops soak complete"` invent true; `"lab cadence ≠ org ops soak"` invent false | unit |
| N11 | `targets.ts` must not import `requireAuthorization` | source assert |

## 19. Performance requirements

Negligible. No network, no soak loops, no new daemons. CLI helper is O(argv). Verifier optional extra file read already patterned.

## 20. Documentation requirements

- CONTRACTS.md CLI↔token mapping.  
- Optional Exit-5 README one-liner: CLI exact-token densification; Exit 6 Not Met.  
- PR body: mission ID, baseline SHA, freeze tip, in/out scope, Met hard-false, SoftHSM≠hardware, **Awaiting Coordinator IR**.  
- On VERIFIED*: immediate body flip to ready-for-human-merge.  
- Store pack under `docs/cri-authz-mutate-edge-density-01/` (README + REVIEW_MAP) recommended for IR — Transform creates.

## 21. Acceptance criteria

| # | Criterion |
|---|---|
| A1 | CLI mutate entrypoints listed in §6.A pass `authorizeToken: "YES"` when `--authorize YES` |
| A2 | Confused-deputy + whitespace/empty + all-kinds soft-refuse units green |
| A3 | Exact YES / boolean paths still authorize without cutover/auto-replace |
| A4 | Met seals hard-false; SoftHSM≠hardware retained; diagnose fail=0 |
| A5 | `test:enterprise-transform-03` + `test:exit5-lab-orch` + `tsc` green |
| A6 | One PR; never self-merge; no gated/theater surfaces |
| A7 | CONTRACTS documents CLI token mapping |
| A8 | Optional soak-invent check, if shipped, passes **with** Met false |

## 22. Evidence requirements

- PR diff cites helper + call sites + test names.  
- `git rev-parse HEAD` freeze tip in PR body + pack.  
- Diagnose output snippet (Met false; new checks if any).  
- Absolute store paths in Transform notes for Coordinator.  
- IR challenge checklist (§ Appendix B).

## 23. Rollback considerations

- Revert single PR restores boolean-only CLI bridging; tests revert with it.  
- No migrations / key material / durable store.  
- If optional invent check causes doc false positives, revert check+docs together.

## 24. Known limitations (post-mission honesty)

- Still **not** Exit 5/6 Met.  
- Still **not** org IdP / hardware custody / R3 store / pilot soak.  
- TLS live `--authorize YES` / remotes remain separately gated — **out of scope**.  
- RI-feed / tls-endpoint exact-YES paths already string-exact; this mission focuses on **mutate Decision** CLI bridges.  
- In-repo copy of prior mission skill may remain v1 text — unrelated.

## 25. Conditions requiring human intervention

Stop for: Met seal flip requests; remotes/live access; production crypto mutate beyond dry-run demos; private-key access; SoftHSM=hardware claims; SSO/K8s/dashboard as enterprise; READY/invent/JWKS reopen; TRANSFORM-04 expansion; **final merge** (human only).

---

## Appendix A — Anti-patterns gallery

| Attack / mistake | Refusal |
|---|---|
| “CLI YES means fleet cutover authorized” | Decision cutover flag false + docs |
| Accept `"yes"` for UX | Exact-token doctrine |
| New `requireCliAuthorization` bypassing Decision | Forbidden |
| Mark Exit 6 Met in diagnose mission label | Keep TRANSFORM-03 / non-Met labels; don’t invent Met |
| Add Kubernetes authz webhook | Theater ban |

## Appendix B — IR challenge checklist

1. Tip SHA MATCH freeze / pack / PR body.  
2. Dry-merge CLEAN vs `main`.  
3. Grep CLI call sites: authorizing path includes `authorizeToken`.  
4. Units: N1–N5, N11 green; Met false.  
5. SoftHSM≠hardware; no theater diff.  
6. Verdict only; never self-merge.

## Appendix C — Machine-readable selection

```yaml
cycle: CYCLE-002
mission_id: CRI-AUTHZ-MUTATE-EDGE-DENSITY-01
skill_version: v1
baseline: a780ee1fc55fbe4e40e92cff15d518b2f3a3f1e2
prior_merged: 167
implements:
  - cli_authorize_token_parity
  - adversarial_authz_edge_units
  - optional_exit6_soak_invent_reject
forbids:
  - met_seals
  - gated_residuals
  - transform_04
  - theater
handoff_to: bc-17867a0c-0843-5830-99ac-b54f441191aa
```
