---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-ENGINEERING-01 Phase 0 — Independent review

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **0** STOP gate |
| Role | **Independent Reviewer** (readonly — **do not implement** Phase 1+) |
| IW deliverable challenged | [`phase-0-repository-inventory.md`](./phase-0-repository-inventory.md) |
| **Reviewed tip** | `d8fc6fc6d8d1c44ce8bc5ce01eb268a510294b38` |
| Tip subject | `fix: Next.js 16.4.6 production TypeScript failures (#48)` |
| `origin/main` | **Equals** tip (**exact**) |
| Recorded | 2026-12-03T07:15Z (UTC) |
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |
| **Phase 1 (CRI-HEALTH-01)** | **AUTHORIZED** under conditions in §7 |

### Verdict rationale (one line)

Tip `d8fc6fc` inventory survives independent challenge: #48 is already on `main`, feature/architecture probes and hard-false locks match, and the Phase 3 / BENCH-03/04 docs·code `*_AUTHORIZED` vs mission **NOT_AUTHORIZED** discrepancy is real — most-restrictive bind **NOT_AUTHORIZED** for engineering expansion is correct; Phase 1 may start from this tip without redoing #48’s TS fixes.

---

## 1. Tip / #48 gate

| Check | IR |
|---|---|
| Local `HEAD` / `origin/main` | `d8fc6fc6d8d1c44ce8bc5ce01eb268a510294b38` |
| PR **#48** | **Merged** (`mergedAt` 2026-12-03T07:03:37Z); merge commit **is** tip |
| Ancestry | `cfda308` (#47 docs) → `cc2ac06` (fix commit) → **`d8fc6fc`** (merge) |
| #48 file scope | **11** files: `capabilities/ri/ids.ts`, `cli/cri-research.ts`, `cri/{agility,continuous-ingest,diversity,hybrid-assurance,scale-validation,types}.ts`, 3 unit tests — **not** a health-framework rewrite |
| Package | `pqc-migrate` / `0.1.0` / `private: true`; engines Node as claimed |
| `apps/api` / `apps/web` | **Absent** |

### Phase 1 must not redo #48

**Confirmed.** CRI-HEALTH-01 must **base on `d8fc6fc` / `origin/main`** and treat the #48 TypeScript clear as **already landed**. Do not re-open or re-implement those same TS fixes as Phase 1 work. Health may *detect* residual build hygiene (see L1) without duplicating #48’s patch set.

**IR build probe:** `npm run build` (Next 16.4.6) **passes** on tip. Bare `./node_modules/.bin/tsc --noEmit` **fails** with `LayoutProps` until `.next/types` exist; after `next build`, `tsc --noEmit` **passes**. IW’s “#48 cleared production TS failures” is **substantively true** for the Next production path; citing bare-tsc-without-`.next/types` as fully green is overstated — see limitations.

---

## 2. Auth discrepancy — **YES** · most restrictive **NOT_AUTHORIZED**

Independently verified tip tokens vs mission:

| Topic | Docs (B) | Code (C) IR runtime | Mission (A) | Discrepancy | **Binding for CRI-ENGINEERING-01** |
|---|---|---|---|---|---|
| CRI-00 | EXTERNAL_HOLD / OWNER_UNKNOWN / ACCEPTED_RISK=0 | hold scaffolding + register | Preserve | **NO** | Keep **EXTERNAL_HOLD** |
| Phase 3 | `PHASE_3_AUTHORIZED` (lab) | `PHASE3_AUTHORIZATION_STATUS="PHASE_3_AUTHORIZED"` · trust `LAB_SYNTHETIC_EXPLICITLY_UNTRUSTED` | Unauthorized | **YES** | **`NOT_AUTHORIZED`** for further expansion / reopen |
| BENCH-03 | `BENCH_03_AUTHORIZED` | `BENCH_03_AUTHORIZED` · track `AUTHORIZED` | Restricted | **YES** | **`NOT_AUTHORIZED`** for expansion |
| BENCH-04 | `BENCH_04_AUTHORIZED` | `BENCH_04_TRACK_STATE="AUTHORIZED"` · token `BENCH_04_AUTHORIZED` | Restricted | **YES** | **`NOT_AUTHORIZED`** for expansion |
| Continuous ingest **ready** | Do not emit | `CONTINUOUS_INGESTION_READY_FORBIDDEN` | No readiness | **NO** (readiness) | Never emit ready token |
| Auto prod cert replace | FORBIDDEN | plan `autoReplaceProductionCerts:false` | No prod crypto | **NO** | Keep **FORBIDDEN** |
| Rename / prod migrate | deferred / unauthorized | name `pqc-migrate`; `pqmFacadeAuthorizesProductionMigration()===false` | No rename / hard-false | **NO** | Keep unauthorized |

**Tip-internal stale surfaces (confirmed):**

- `docs/ops-auth/README.md` still says BENCH-03 “remains separately `NOT_AUTHORIZED`” while `docs/README.md` / bench packs / TS say `BENCH_03_AUTHORIZED`.  
- `docs/cri-transformation/TRANSFORM_LEDGER.md` + `scripts/cri-module-boundaries.ts` still say product Phase 3 / BENCH-03/04 expansion **`NOT_AUTHORIZED`** (aligns with mission **A**).

**IR conclusion:** IW discrepancy claim is **correct**. For all CRI-ENGINEERING-01 phases, bind **most restrictive = `NOT_AUTHORIZED`** on Phase 3 / BENCH-03 / BENCH-04 **expansion** despite tip lab/bench `*_AUTHORIZED` tokens (treat those as historical product-auth claims, not a grant to reopen under this mission).

---

## 3. Inventory challenge (architecture / features / locks)

### 3.1 Hard-false + CLI SoT — **PASS**

All listed hard-false helpers → **`false`**; `legacyCliRemainsSoT()` → **`true`**; apps CLI rewrite helpers → **`false`**. Satellite routes: `cli/pqc-migrate.ts`, `cli/cri-research.ts`, `cli/cvr-research.ts`, `cli/cvr-phase3.ts`. Façade routes match claimed capability packages.

### 3.2 Executed probes — **PASS**

| Probe | IR @ `d8fc6fc` |
|---|---|
| `--version` | `pqc-migrate 0.1.0` |
| `migration execute` (no authz) | **Refusing execute without --authorize YES** |
| `migration simulate` | `dryRun:true` · `hybrid-dual` · `ok:true` |
| `discover` sample-estate | **19** / **16** RSA |
| `plan` custody | SoftHSM `available:false`, `hardwareBacked:false`; `autoReplaceProductionCerts:false` |
| certificates `discovery run` | `COMPLETED` · **2** assets · `filesystem_x509` ≠ `automated_harness` · `locally_reproducible` · **2** INV-CUST receipts |
| `npm run boundaries` | **580** / Phase-0 **352**; unexpected empty |

Collectors / engines / shared-domain / `src/app` API routes presence matches architecture map (spot-checked).

### 3.3 Feature-truth matrix honesty — **PASS**

Usable / lab / Forbidden / Out-of-scope rows are consistent with probes and the mission bind. Suite count correctly flagged as **re-run before cite** (README still pins **1186** on `d5a04f9`).

---

## 4. Findings

### Blocking
**None.**

### Limitations (non-blocking)

1. **L1 — `tsc` vs Next types:** Bare `tsc --noEmit` without generated `.next/types` fails on `LayoutProps` in `src/app/layout.tsx`; `npm run build` + subsequent `tsc` are clean. Phase 1 health should probe both honestly and **must not** frame this as a redo of #48’s already-merged file set unless a **new** defect is isolated.
2. **L2 — Engineering branch name:** Inventory claims local branch `engineering/cri-integrated-platform-evolution` tracks tip; **not present** on `origin` from this IR host. Phase 1 should create/checkout from **`d8fc6fc`** (do not assume remote branch exists).
3. **L3 — Suite count freshness:** Full `npm test` not re-run this IR; inventory already requires re-run before Phase 1 cites — **retain**.
4. **L4 — Auth doc debt:** Tip-internal stale ops-auth vs bench-auth wording remains; **out of Phase 0 fix scope** — do not “resolve” by emitting more `*_AUTHORIZED` under this mission; keep most-restrictive bind.

### No invented-feature hits
Primary Usable claims challenged against tip executables — no false product capabilities found.

---

## 5. Challenge of IW “READY_FOR_IR” claims

| IW claim | IR |
|---|---|
| Tip after #48 | **Confirmed** |
| Auth discrepancy YES → bind NOT_AUTHORIZED | **Confirmed** |
| Hard-false still false / CLI SoT true | **Confirmed** |
| No Phase 1+ started / no repo commits this phase | **Accepted** (store-only inventory; IR made no implementation) |
| #48 must not be redone in Phase 1 | **Confirmed / binding** |
| Branch ready locally | **Unverified on origin** — L2 |

---

## 6. Preserve locks (carry into Phase 1+)

- CRI-00 **EXTERNAL_HOLD** (no owners / `ACCEPTED_RISK` invention)  
- Phase 3 / BENCH-03 / BENCH-04 **`NOT_AUTHORIZED` for expansion** (most restrictive)  
- Auto prod cert replace **FORBIDDEN**  
- Hard-false façade locks  
- No production crypto migrate / fleet cutover  
- No rename to `cri`  
- Never emit `CONTINUOUS_INGESTION_READY`  
- ADR 0002 dual-inventory merge deferred  

---

## 7. Phase 1 (CRI-HEALTH-01) authorization

**AUTHORIZED** — coordinator may dispatch CRI-HEALTH-01 **only** under:

1. Baseline tip **`d8fc6fc`** (`origin/main`); create working branch from this SHA if needed.  
2. **Do not redo PR #48** TypeScript fixes (those 11 files’ merged changes).  
3. Obey §2 / §6 most-restrictive auth binds — health work must **not** expand Phase 3 / BENCH-03/04 product grants.  
4. Re-run and record fresh `npm test` / gates / build probes before citing counts.  
5. Treat L1 (`LayoutProps` / `.next/types`) as health **observation** or a narrowly scoped new fix if justified — not a re-application of #48.  
6. IR does **not** implement Phase 1.

---

## 8. Bottom line

**VERIFIED_WITH_LIMITATIONS** on tip `d8fc6fc6d8d1c44ce8bc5ce01eb268a510294b38`.

Phase 0 repository inventory is accepted as SoT for CRI-ENGINEERING-01 with the authorization discrepancy bound to **`NOT_AUTHORIZED`** for Phase 3 / BENCH-03/04 expansion. **Phase 1 (CRI-HEALTH-01) is AUTHORIZED** under §7. **IR did not implement.**
