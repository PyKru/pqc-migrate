---
cursor:
  subagentId: "bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78"
---

# Mission skill — CRI-HONESTY-REGRESSION-FLOOR-01

| Field | Value |
|---|---|
| **Skill version** | **v1** (CYCLE-003 Director standard — Ng/Willison/Karpathy/Osmani/Pliny-class bar) |
| Mission ID | `CRI-HONESTY-REGRESSION-FLOOR-01` |
| Cycle | AGENTIC LOOP **CYCLE-003** |
| Baseline SHA | **`509b3284c3b51655a690ce754912a0f44281c541`** (`origin/main` tip post-#168) |
| Prior missions | #167 lab≠ops + targets authz · #168 CLI exact-token + soak invent |
| SoT repo | Origin `krutik-shah/pqc-migrate` |
| Implementer | CRI Enterprise Transform (`bc-17867a0c-0843-5830-99ac-b54f441191aa`) |
| Director | `bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78` |
| Delivery | **One** coherent PR — never self-merge |
| Claim posture | `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` stay **hard-false** — **do not claim Met** |

---

## 0. Why this mission exists (teaching form)

**Ng one-liner:** *Features that are not fail-closed will regress the week after they merge — lock the tip honesty floor without promoting Exit Met.*

**Operator/reviewer story:** Cycles 001–002 shipped real densification (#167, #168): lab cadence ≠ ops soak, CLI `authorizeToken: "YES"`, adversarial authz edges, soak-complete invent detector. Those locks live as **code**, but the maturity verifier does **not** yet treat “helper still wired + lab docs still clean + posture banners still refuse break/Met invent” as a **named tip floor**. A future edit can delete `cliMutateAuthz` import, sneak “ops soak complete” into Exit-5 docs, or weaken RSA urgency banners — while diagnose still prints green Met=false cosmetics.

**Success:** New verifier checks + units that **fail CI** if the #167/#168 honesty/authz surfaces regress; Met seals unchanged; no theater.

**Failure:** Flipping Met because “we have more checks”; scanning the whole repo for soak phrases and false-positiving honesty docs; renaming diagnose `mission` to fake a new transform; touching remotes/tls live.

---

## 1. Mission title and identifier

**CRI-HONESTY-REGRESSION-FLOOR-01** — tip honesty/authz regression floor after #165–#168 (non-Met).

## 2. Executive objective

On baseline `509b328…`, raise a **fail-closed regression floor** for:

1. **Authz CLI helper wiring** from #168 (`cli/authorize-mutate.ts` + `cliMutateAuthz` on mutate entrypoints).  
2. **Exit-6 lab docs cleanliness** — Exit-5 lab README + REVIEW_MAP must not contain soak-complete invent (densifies IR **L-INVENT-SELFTEST**).  
3. **RSA-urgency / posture banner honesty** — banner constants must keep operator-selected / not-a-break language and must not invent Exit Met / soak-complete.

All while `claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet` remain hard-false.

## 3. Business and product rationale

| Stakeholder question | Honest answer this mission enables |
|---|---|
| “Did #168 stay true after the next PR?” | Yes — CI fails if CLI exact-token helper unwired. |
| “Can docs quietly claim ops soak complete?” | No — Exit-5 lab pack scanned fail-closed. |
| “Do urgency banners still refuse break claims?” | Yes — pinned in verifier. |
| “Are we Exit 6 Met?” | **No.** More honesty checks ≠ Met. |

Matches preference for packed honesty densification and evidence quality without TRANSFORM-04 / CBOM theater.

## 4. Current-state evidence

Traced on **`509b3284c3b51655a690ce754912a0f44281c541`**:

| Fact | Path |
|---|---|
| CLI helper present | `/agent/repos/pqc-migrate/cli/authorize-mutate.ts` (`cliMutateAuthz`) |
| Mutate CLI wired | `/agent/repos/pqc-migrate/cli/pqc-migrate.ts` imports helper; orchestrate + migration mutate paths spread `authorizeToken` |
| Helper unit | `/agent/repos/pqc-migrate/tests/unit/cli-authorize-mutate.test.ts` |
| Adversarial authz units | `/agent/repos/pqc-migrate/tests/unit/enterprise-transform-03-authz-mutate.test.ts` |
| Soak invent detector (string self-test) | `claimsOpsSoakCompleteInvent` in `maturity-exit-claims.ts`; check `exit6-ops-soak-invent-reject` |
| Lab≠ops check | `exit6-lab-cadence-ne-ops-soak` (README + REVIEW_MAP) |
| **No** check asserting helper file/import/call-sites | maturity-exit-claims.ts — gap |
| **No** docs scan for soak invent on lab pack | IR L-INVENT-SELFTEST |
| Posture banners | `RISK_POSTURE_BANNERS` in `capabilities/pqc_migration/assessment.ts` — correct text; not verifier-pinned |
| Diagnose | 34/34; Met false; mission label still `CRI-ENTERPRISE-TRANSFORM-03` (**do not** Met-bump via rename) |
| CBOM cycle | `CBOM-EX-035` — do not bump |

## 5. Exact baseline SHA

**`509b3284c3b51655a690ce754912a0f44281c541`**

```bash
git fetch origin main
git rev-parse origin/main
# expect: 509b3284c3b51655a690ce754912a0f44281c541 at branch creation

git checkout -B cursor/honesty-regression-floor-ff78 origin/main
# If tip moved: re-freeze SHA in PR body; do not expand scope
```

## 6. Scope

### In scope (must ship — one PR)

**A. Authz CLI regression check (core)**

Add maturity check id **`authz-cli-mutate-helper-present`** (exit `"cross"` or `6` non-claim — prefer `"cross"`) that **passes** only if all hold:

1. File exists: `cli/authorize-mutate.ts`  
2. `cli/pqc-migrate.ts` source contains `cliMutateAuthz` import from `./authorize-mutate` (or equivalent stable import)  
3. `cli/pqc-migrate.ts` source contains `authorizeToken` usage on mutate paths (string presence of `authorizeToken` + `cliMutateAuthz` is enough; optional stronger: matches `orchestrate` / `migration` regions)  
4. `cliMutateAuthz` / helper still exports using `AUTHORIZE_MUTATE_TOKEN` (file read / export presence)

Status **pass** while Met seals remain false. Evidence string must not claim Exit Met.

**B. Exit-6 lab docs soak invent scan (core) — densify L-INVENT-SELFTEST**

Add check id **`exit6-ops-soak-docs-clean`** (exit `6`) that **passes** only if:

1. `docs/cri-exit5-lab-orch-evidence/README.md` and `REVIEW_MAP.md` exist  
2. `claimsOpsSoakCompleteInvent(contents)` is **false** for each file’s full text  
3. Prefer also require existing lab≠ops honesty still present (reuse banner/REVIEW predicates from `exit6-lab-cadence-ne-ops-soak` or call shared helpers — **DRY**, no duplicate divergent regexes)

Does **not** claim ops soak; does **not** flip Met.

**C. Posture banner honesty pin (core)**

Add check id **`rsa-urgency-banner-honesty`** (exit `"cross"`) that **passes** only if:

1. Can import or read `RISK_POSTURE_BANNERS` / assessment SoT for `baseline` \| `elevated` \| `emergency`  
2. Each banner matches `/operator-selected/i` (or “Posture is operator-selected”)  
3. Each banner matches a **not-a-break** honesty pattern (e.g. `/not a claim that RSA/i` or `/not cryptographic proof/i` already in SoT)  
4. No banner matches invent: `/Exit\s*[56]\s*Met/i`, `/ops soak complete/i`, `/RSA-2048 is classically broken/i` **without** adjacent negation — prefer simple: banners must **not** match `/ops soak complete/i` or `/Exit\s*6\s*Met/i`, and must **not** match `/RSA-2048 is classically broken(?!\s*today)/i` carelessly; safest: assert presence of “not a claim” / “not cryptographic proof” and absence of `ops soak complete` / `Exit 6 Met`

Prefer **importing** the live constants in the verifier/test rather than brittle file regex on `assessment.ts` when possible (Karpathy: pin behavior, not formatting).

**D. Required check-id floor (core)**

In `tests/unit/maturity-exit-claims.test.ts`, assert the report includes **pass** for at least:

- `exit6-lab-cadence-ne-ops-soak`  
- `exit6-ops-soak-invent-reject`  
- `authz-decision-ne-cutover`  
- **new** `authz-cli-mutate-helper-present`  
- **new** `exit6-ops-soak-docs-clean`  
- **new** `rsa-urgency-banner-honesty`  
- Met seals false; `summary.fail === 0`

**E. Docs / CONTRACTS (thin)**

- One paragraph in Exit-5 lab README or LIMITATIONS: tip honesty regression floor exists; Exit 5/6 still Not Met.  
- Optional CONTRACTS cross-link if CLI helper is already documented — extend with “maturity verifier pins helper presence.”

**F. PR hygiene**

One PR; **Awaiting Coordinator IR**; never self-merge; SoftHSM≠hardware; no theater files; CBOM cycle stays `CBOM-EX-035`.

### Junior-agent fence — wrong PRs

| Wrong PR | Why forbidden |
|---|---|
| Flip `claimsExit6Met` because “floor green” | Floor densifies honesty ≠ Met |
| Scan entire `docs/` for “soak” and fail on lab≠ops honesty lines | Use `claimsOpsSoakCompleteInvent` (already discriminates) |
| Rename diagnose `mission` to claim CYCLE-003 Met | Label theater; breaks tip locks |
| Wire remotes / tls endpoint / SoftHSM=hardware | Gated / forbidden |
| CBOM-EX-038 / TRANSFORM-04 | No spine / theater |
| Accept `"yes"` on CLI to “simplify” | Undoes #168 |

### Explicitly out of scope

- Changing `discover --runtime` leaf API to Decision tokens (optional future; argv already exact YES)  
- `tls endpoint` live network paths  
- Reassess mission label rename  
- New collectors / goldens expansion for its own sake  

## 7. Explicit non-goals

- Exit 5/6/AllSix **Met** · R3/R4/R5 packs · CRI-00  
- SoftHSM=hardware · org IdP · remotes/live · JWKS P3 · invent reopen · READY  
- A/B merge · auto prod replace · SSO/K8s/dashboard  
- Closing orch gap · CBOM fidelity bump · TRANSFORM-04  
- Self-merge  

## 8. Architectural constraints

- Extend `verifyMaturityExitClaims` — do **not** invent a parallel verifier.  
- Reuse `claimsOpsSoakCompleteInvent` for docs scan (single doctrine).  
- Prefer importing assessment banner constants over duplicating banner strings.  
- Local-first; no network in verifier.  
- Fail-closed: missing files ⇒ check **fail**, not skip-pass.  
- Keep diagnose `mission: "CRI-ENTERPRISE-TRANSFORM-03"` unless a **non-Met** additive field is introduced — **default: do not change mission label**.

## 9. Files and modules likely to be affected

| Path | Change |
|---|---|
| `/agent/repos/pqc-migrate/core/security-assessment/maturity-exit-claims.ts` | New checks A–C |
| `/agent/repos/pqc-migrate/tests/unit/maturity-exit-claims.test.ts` | Assert new ids + floor set + Met false |
| `/agent/repos/pqc-migrate/docs/cri-exit5-lab-orch-evidence/README.md` | Optional floor note |
| `/agent/repos/pqc-migrate/docs/cri-exit5-lab-orch-evidence/REVIEW_MAP.md` | Optional review bullet |
| `/agent/repos/pqc-migrate/CONTRACTS.md` | Optional helper pin note |
| `/agent/repos/pqc-migrate/LIMITATIONS.md` | Optional one-liner |
| `/agent/repos/pqc-migrate/package.json` | Only if script list needs new test file (prefer existing maturity unit) |

**Read-only / import:** `cli/authorize-mutate.ts`, `cli/pqc-migrate.ts`, `capabilities/pqc_migration/assessment.ts` (`RISK_POSTURE_BANNERS`).

## 10. Detailed implementation sequence

1. Fetch/freeze baseline; branch `cursor/honesty-regression-floor-ff78`.  
2. Read existing check patterns (`exit6-lab-cadence-ne-ops-soak`, `exit6-ops-soak-invent-reject`, fileExists helpers).  
3. Implement `authz-cli-mutate-helper-present` (fs reads).  
4. Implement `exit6-ops-soak-docs-clean` using `claimsOpsSoakCompleteInvent`.  
5. Implement `rsa-urgency-banner-honesty` via import of live banners.  
6. Extend maturity unit tests (floor set).  
7. Docs one-liner; run §17; tip-freeze; open PR Awaiting IR.  
8. On VERIFIED*: flip body immediately; never self-merge.

## 11. Specialist agent assignments

| Role | Agent | Duty |
|---|---|---|
| Implementer | Transform `bc-17867a0c-0843-5830-99ac-b54f441191aa` | Code + tests + one PR |
| IR | Coordinator-dispatched | Challenge floor real, Met false, no theater, tip MATCH |
| QA | With IR | diagnose + vitest + tsc |
| Director | `bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78` | Boundary only |
| Human | Krutik Shah | Merge |

## 12. Required standards and references

- Recon: `docs/engineering/agentic-loop/cycle-003-recon.md`  
- Backlog: `docs/engineering/agentic-loop/cycle-003-mission-backlog.md`  
- Prior: #167 / #168 skills + `docs/cri-authz-mutate-edge-density-01/IR-VERDICT.md` (L-INVENT-SELFTEST)  
- RSA urgency: `skills/rsa-urgency-readiness` / assessment banners  
- Preferences: packed honesty; Met hard-false; never self-merge  

## 13. Data-model changes, if applicable

- None to inventory/CBOM.  
- Optional: export `RISK_POSTURE_BANNERS` if not already exported for verifier import — additive only.  
- Met seal fields unchanged.

## 14. API and compatibility requirements

- No CLI behavior change required (wiring already present) — this mission **pins** it.  
- No change to `cliMutateAuthz` semantics.  
- Dry-run defaults unchanged.  
- If assessment banners are not exported, export as `as const` without changing string values.

## 15. Security and threat considerations

| Threat | Mitigation |
|---|---|
| Silent unwind of #168 CLI token parity | Helper presence check |
| Docs invent soak complete | Docs scan via existing invent doctrine |
| Urgency banners invent break / Met | Banner honesty pin |
| Floor green ⇒ Met confused deputy | Met literals + IR |
| Overbroad repo scrape false positives | Limit docs scan to Exit-5 lab pack paths |
| Verifier network/exfil | fs-only |

## 16. Failure modes and recovery behavior

| Failure | Behavior |
|---|---|
| Helper file deleted / import removed | `authz-cli-mutate-helper-present` **fail** |
| Lab README gains “ops soak complete” | `exit6-ops-soak-docs-clean` **fail** |
| Banner loses operator-selected honesty | `rsa-urgency-banner-honesty` **fail** |
| Met seal flipped | Unit/diagnose hard fail — do not merge |
| Tip moved | Rebase; re-freeze; re-IR if SHA changes |

## 17. Test strategy

```bash
git fetch origin main && git rev-parse origin/main
# after implementation:
npx vitest run tests/unit/maturity-exit-claims.test.ts
npm run test:enterprise-transform-03
npm run test:exit5-lab-orch
npm run diagnose:maturity-exit-claims
# expect: Met false; SoftHSM≠hardware; new checks PASS; fail=0
# expect: pass count >= 37 if three new checks added (34+3) — record exact in PR
npx tsc --noEmit
```

### Measurable evals

| Eval | Before | After | Pass rule |
|---|---|---|---|
| Helper regression check | absent | pass | id present ∧ Met false |
| Lab docs soak invent scan | self-test only | docs-clean pass | invent false on lab pack |
| Banner honesty check | golden only | verifier pass | banners pinned |
| Required id floor | partial | includes new+prior ids | unit |
| Theater diff | — | ∅ | IR |

## 18. Negative and adversarial test cases

| # | Case | Expect |
|---|---|---|
| N1 | Simulate missing `cli/authorize-mutate.ts` (unit with temp cwd **or** assert check fails when path absent in harness) | Prefer: pure function extract of predicates unit-tested with fixtures; if inline, document IR limitation |
| N2 | `claimsOpsSoakCompleteInvent("ops soak complete") === true` | already true; keep |
| N3 | Lab README honesty line lab≠ops ⇒ invent false | already |
| N4 | Banner strings contain operator-selected + not-a-claim | pass |
| N5 | Injected “Exit 6 Met” into a fake banner fixture | honesty check fail |
| N6 | Report Met seals false with all new checks pass | assert |
| N7 | Diff ∩ {sso,k8s,dashboard,helm} theater product paths = ∅ | IR |
| N8 | SoftHSM≠hardware still pass | diagnose |
| N9 | CBOM cycle still EX-035 | diagnose |
| N10 | Do not change diagnose mission label | source assert optional |

**Fixture guidance (Karpathy):** Prefer extracting small pure helpers e.g. `assertAuthzCliMutateHelperPresent(repoRoot)`, `assertExit6OpsSoakDocsClean(repoRoot)`, `assertRsaUrgencyBannerHonesty(banners)` so units can feed temp dirs / fake banners without monkeypatching the world.

## 19. Performance requirements

Negligible extra fs reads (2–4 files) + optional import. No network, no soak, no daemons.

## 20. Documentation requirements

- Exit-5 lab README/REVIEW optional floor note.  
- PR body: mission ID, baseline SHA, freeze tip, new check ids, Met hard-false, SoftHSM≠hardware, **Awaiting Coordinator IR**.  
- On VERIFIED*: immediate ready-for-human-merge body.  
- Store pack `docs/cri-honesty-regression-floor-01/` (README + REVIEW_MAP) recommended — Transform creates.

## 21. Acceptance criteria

| # | Criterion |
|---|---|
| A1 | `authz-cli-mutate-helper-present` passes on tip |
| A2 | `exit6-ops-soak-docs-clean` passes; Met false |
| A3 | `rsa-urgency-banner-honesty` passes |
| A4 | Maturity unit asserts required id floor + Met false + fail=0 |
| A5 | `test:enterprise-transform-03` + `test:exit5-lab-orch` + diagnose + tsc green |
| A6 | One PR; no gated/theater/Met; CBOM cycle unchanged |
| A7 | Diagnose mission label **not** abused to imply Met |

## 22. Evidence requirements

- Freeze tip SHA in PR + pack.  
- Diagnose snippet listing new check ids PASS + Met false.  
- Diff stat + absolute store paths for Coordinator.  
- IR checklist Appendix B.

## 23. Rollback considerations

- Single-PR revert removes floor checks; tip features from #167/#168 remain.  
- No migrations / keys / durable store.

## 24. Known limitations

- Floor ≠ Exit 5/6 Met.  
- Docs scan limited to Exit-5 lab pack (not whole docs tree) by design.  
- Diagnose mission label remains TRANSFORM-03 (historical).  
- Runtime/tls CLI paths not Decision-wired (out of scope).  
- L-CI may still be empty at IR time — non-blocking if local suites green.

## 25. Conditions requiring human intervention

Stop for: Met flip requests; remotes/live; production crypto mutate; private keys; SoftHSM=hardware; SSO/K8s/dashboard theater; READY/JWKS/invent reopen; TRANSFORM-04; **final merge** (human only).

---

## Appendix A — Anti-patterns gallery

| Attack / mistake | Refusal |
|---|---|
| “37/37 checks ⇒ Exit 6 Met” | Met literals |
| Fail CI on honesty phrase “lab cadence ≠ org ops soak” | invent discriminator returns false |
| Rewrite banners to remove “not a claim” | banner check fails |
| Delete helper but keep boolean CLI | helper check fails |
| Add Kubernetes authz controller | theater ban |

## Appendix B — IR challenge checklist

1. Tip SHA MATCH freeze/pack/PR.  
2. Dry-merge CLEAN vs `main`.  
3. New check ids PASS; Met false; SoftHSM≠hardware.  
4. Helper file + import still present (spot-check).  
5. Lab docs invent scan real (not only self-test).  
6. No theater diff; CBOM EX-035.  
7. Never self-merge.

## Appendix C — Machine-readable selection

```yaml
cycle: CYCLE-003
mission_id: CRI-HONESTY-REGRESSION-FLOOR-01
skill_version: v1
baseline: 509b3284c3b51655a690ce754912a0f44281c541
prior_merged: [167, 168]
implements:
  - authz_cli_mutate_helper_regression_lock
  - exit6_ops_soak_docs_clean_scan
  - rsa_urgency_banner_honesty_pin
  - maturity_check_id_floor
forbids:
  - met_seals
  - gated_residuals
  - transform_04
  - theater
  - diagnose_mission_label_met_theater
handoff_to: bc-17867a0c-0843-5830-99ac-b54f441191aa
```
