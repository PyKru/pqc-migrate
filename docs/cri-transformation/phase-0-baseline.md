# CRI-TRANSFORM-01 Phase 0 — Repository baseline

Recorded against tip **`d5cd12f173219c188f29a300ae22d37f74c76464`** (`main`), 2026-12-02.  
**Rule:** pre-existing failures are not “fixed” to beautify this baseline.

## Git

| Item | Value |
|---|---|
| Branch | `main` (clean) at inspect; work proceeds on `cursor/cri-transform-01-phase0-boundaries-aa13` |
| HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| Tags | none |
| Uncommitted at inspect | none |
| Notable open remote branches | `cursor/three-role-engineering-subagents-e675` (`.cursor/agents` three-role playbooks); `cursor/cri-roadmap-honesty-sync-43bd` |

## Package layout

Single npm package `pqc-migrate@0.1.0` (private), Node `^20.19 \|\| ^22.13 \|\| >=24`, Next.js app + TypeScript libraries in-repo (not a multi-package monorepo).

Top-level engineering trees: `cli/`, `core/`, `cri/`, `cvr/`, `discovery/`, `engines/`, `infrastructure/`, `integrations/`, `intelligence/`, `migration/`, `src/` (Next), `scripts/`, `tests/`, `gates/`, `bench/`, `benchmarks/`, `deployment/`, `examples/`, `docs/`, `skills/`.

Path aliases: `@/*` → `src/*`, `@core/*` → `core/*`, `@migration/*` → `migration/*`.

## Entry points

| Surface | Path / command |
|---|---|
| CLI | `cli/pqc-migrate.ts` via `npm run pqc`; also `cli/cri-research.ts`, `cli/cvr-research.ts`, `cli/cvr-phase3.ts` |
| HTTP API | `src/app/api/{discover,assess via enterprise,encrypt,decrypt,sign,verify,migrate,keys,maturity,report,status}/route.ts` |
| Web UI | `src/app/page.tsx` (`npm run dev` port 3457) |
| Engine façades | `engines/index.ts` (seven engines) |
| CRI research | `cri/index.ts`, demos `demo:cri*` |
| CVR | `cvr/`, demos `demo:cvr*` |
| Intelligence | `intelligence/`, `demo:intelligence` |

## Tests / lint / typecheck / gates (baseline)

| Command | Result | Numbers |
|---|---|---|
| `npm test` (vitest) | **PASS** | 117 files; **856 passed**, **3 skipped**, 0 failed |
| `npm run lint` | **PASS w/ warnings** | 0 errors, **4 warnings** (unused vars / unused eslint-disable) |
| `npx tsc --noEmit` | **FAIL** (pre-existing) | **13** TypeScript errors (`cri/*` store casts & id kinds; `cli/cri-research.ts` duplicate `status`; `src/app/layout.tsx` `LayoutProps`; `cri-00-residual-disposition` test regex/`delete`) |
| `npm run test:gates` | **PASS** | pqc 8 + runtime 6 + hsm-kms 7 + security 6 = **27** |
| `npm run test:fuzz` | **PASS** | 6 |
| `npm run test:assurance` | **PASS** | 12 |

No baseline beautification applied to clear the 13 `tsc` errors.

## CI

`.github/workflows/ci.yml`: `test` (coverage + lint + build), `cbom-schema`, gate jobs (pqc/runtime/hsm-kms/security), plus specialized tracks.  
`.github/workflows/security.yml`: security workflow present.  
`.gitleaks.toml` present.

## Assurance / honesty artifacts (sample)

- `docs/evidence/external/ASSURANCE-BOUNDARY.md` + `core/interop/external/assurance-disclaimer.ts`
- `docs/external-holds/external-hold-register.md` (CRI-00 / BENCH-02 / A1 / hybrid / agility holds)
- Gate evidence under `docs/evidence/` and `gates/*`
- Historical review docs under `docs/assurance/`, `docs/cvr-01/`, `docs/bench-02-*`

## Cursor agents

On tip `main`: **no** `.cursor/agents/` directory.  
Open PR branch `cursor/three-role-engineering-subagents-e675` carries:

- `.cursor/agents/engineering-coordinator.md`
- `.cursor/agents/implementation-worker.md`
- `.cursor/agents/independent-reviewer.md`

Root `AGENTS.md` is Next.js agent-rules stub only.

## Architectural snapshot (see dependency-map)

- **352** cross-package import edges = **Phase 0 / pre-`shared` baseline** enforcer metric (`PHASE0_CROSS_PACKAGE_EDGE_COUNT`). An earlier draft figure of **666** is **withdrawn** (IR L-01).
- Tip live counts: B02 **353**; B03 **355**; B04 **361**; B05 **365**; B06 **367**; B07 **369**; B08 **371**; B09 **373**; B10 **375**; B11 **378**; B12 **387**; B13 **394**; B14 **402**; B15 **410** (capabilities/assurance façade); B16 **416** (capabilities/resilience_posture → engines/migration/shared); B17 **421** (apps/cli → capabilities); B18 **423** (cri→capabilities errors leaf compat); B19 **425** (cri→capabilities ids leaf compat); B20 **427** (cri→capabilities operator-auth leaf compat); B21 **429** (cri→capabilities broker-custody leaf compat); B22 **432** (cri→capabilities classification-consistency leaf); B23 **434** (cri→capabilities controlled-pilot-acceptance leaf); B24 **436** (cri→capabilities eng17-ir-limitations leaf); B25 **438** (cri→capabilities cri-03-authorization leaf); B26 **440** (cri→capabilities cri-04-authorization leaf); B27 **442** (cri→capabilities cri-05-authorization leaf); B28 **444** (cri→capabilities cri-00-residual-disposition leaf); B29 **446** (cri→capabilities cri-00-org-disposition-scaffolding leaf); B30 **448** (cri→capabilities ingest-scale-authorization-gate leaf); B31 **450** (cri→capabilities external-hold-scaffolding leaf); B32 **451** (discovery→capabilities safe-fs leaf); B33 **454** (discovery→capabilities confidence leaf); B34 **455** (discovery→capabilities prioritize leaf); B35 **456** (discovery→capabilities classify leaf); B36 **459** (discovery→capabilities scope leaf); B37 **461** (discovery→capabilities identity leaf); B38 **464** (discovery→capabilities tls-semantics leaf); B39 **468** (discovery→capabilities inventory-custody leaf); B40 **477** (discovery→capabilities orchestrator leaf); B41 **471** (types leaf + inward retarget); B42 **472** (cbom-bridge leaf + capabilities→core); B43 **474** (PQM assessment leaf + migration→capabilities); B44 **477** (PQM destination-profile leaf); B45 **481** (PQM historical-playbook leaf); B46 **483** (PQM planning leaf); B47 **487** (PQM dependency-map leaf + capabilities→infrastructure); B48 **487** (PQM inventory-identity leaf; net 0); B49 **489** (PQM rollback leaf + capabilities→core); B50 **490** (PQM validation leaf); B51 **493** (PQM recovery leaf); B52 **495** (PQM targets leaf); B53 **496** (PQM readiness-types leaf); B54 **498** (PQM validation-suite leaf); B55 **500** (Assurance errors leaf); B56 **502** (Assurance ids leaf); B57 **503** (Assurance state-machine leaf); B58 **504** (Assurance types leaf); B59 **505** (Assurance history leaf); B60 **506** (Assurance approval-binding leaf); B61 **507** (Assurance invariants leaf); B62 **509** (Assurance store leaf); B63 **511** (Assurance service leaf); B64 **513** (Assurance phase-3-kickoff-gate leaf); B65 **515** (Assurance phase-3-residual-disposition leaf); B66 **516** (Assurance phase-3-authorization leaf); B67 **516** (Resilience maturity leaf; net 0); B68 **516** (Resilience risk-engine leaf; net 0); B69 **516** (RES exhaustion status; no extract); B70 **520** (Assurance organizational-exposure directory extract; +4); B71 **525** (Assurance evidence-broker directory extract; +5); B72 **537** (Assurance identity directory extract; +12); B73 **550** (Assurance exposure directory extract; +13); B74 **560** (Assurance research directory extract; +10); B75 **564** (PQM pilot heavy-dep leaf; +4); B76 **564** (PQM orchestration heavy-dep leaf; net 0); B77 **568** (PQM estate heavy-dep leaf; +4); B78 **573** (PQM bind-assurance heavy-dep leaf; +5); B79 **573** (TX-P8-APP operator-CLI routes; net 0); B80 **573** (NO_READY_LEAF status; tip unchanged); B81 **573** (full-platform verification; tip unchanged). Do not confuse Phase-0 **352** with tip live counts (IR L-03).
- **5** known package cycles involving `core` / `engines` / `migration` / `discovery` / `infrastructure`.
- Dual inventory: Model A `migration/discovery/types.ts` vs Model B `capabilities/discovery/types.ts` (compat `discovery/types.ts`) — labeled in `shared/domain/assets/` per ADR 0002; **not merged**.
- Platform (`core`) imports capability (`migration`) — primary coupling debt for shared-domain work.
