---
cursor:
  subagentId: "bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78"
---

# TRANSFORM-04 — Integrated transform plan (ONE PR)

| Field | Value |
|---|---|
| Mission | **CRI-ENTERPRISE-TRANSFORM-04** |
| Tracker | **CRCR-230** |
| Baseline | `51c1da5d1c108e5c53fdfa1e496ef05bacb32339` |
| Branch (suggested) | `cursor/cri-enterprise-transform-04-<suffix>` |
| Delivery | **ONE** coherent PR — pack all ranked authorized remediable work |
| Met posture | Hard-false |
| SoftHSM | ≠ hardware KEEP |
| Merge | Human UI until CRCR-201 remint; **no self-merge** |

## Ranking model

Priority = safety/honesty leverage × remediability × evidence readiness × enterprise (crypto semantics · identity · evidence · authz · ops) — excluding EXTERNAL_HOLD / theater / Met invent.

## Ranked work packages (authorized for this PR)

| Rank | Package ID | Lane | Scope (must ship) | Tests / evidence |
|---:|---|---|---|---|
| **1** | **WP-MISSION-04** | DX / migration honesty | Bump verifier + reassess mission → `CRI-ENTERPRISE-TRANSFORM-04`; retain Met seals tip floor; update diagnose mission label | maturity unit + diagnose green |
| **2** | **WP-CBOM-045** | CBOM quality | **CBOM-EX-045**: `externalReferences` **hashes** and/or **properties** XML serialize+parse round-trip + no-invent; matrix row update (NE→ST where evidenced); optional Wire→DTO if ingest already carries fields — **never invent**; prefer keep field-fidelity cycle id `CBOM-EX-035` unless coordinated maturity bump | `test:cbom-ex-045` (+ schema/XML suites) |
| **3** | **WP-AUTHZ-FLOOR** | Security / authz | Tip-floor densify `authz-decision-ne-cutover` into `assertAuthzDecisionHonestyFloor` (refuse-unauthorized · exact-YES · authorized≠cutover · soft-token refuse) with adversarial invent fail-closed | maturity unit + enterprise-transform authz suites |
| **4** | **WP-IDENTITY-PROV** | Identity / provenance | Expand lab identity/correlation / refuse-merge golden(s); provenance banners invent-clean; ADR 0002 non-merge retained | identity golden + platform/discovery suites |
| **5** | **WP-DISCOVERY-HONEST** | Discovery | Retain/expand honesty suites (source-code/deps/passive/tls-declared/PKCS12); source-evidenced populate only for sparse CBOM companions touched by WP-CBOM-045 — **no invent** | discovery honesty + PKCS12 hygiene |
| **6** | **WP-RISK-RI** | Risk / applicability | Retain RI ranking/multi-posture/boundary floors; thin densify only if gaps appear while wiring mission bump (no remotes) | ranking / multi-posture / boundary floors |
| **7** | **WP-CI-04** | Reliability / DX | Add `test:enterprise-transform-04` (+ CI job) aggregating authorized suites; ensure `asn1js`/`pkijs` installed in CI/`npm ci`; diagnose green on Transform VM | CI green locally |
| **8** | **WP-DOCS-04** | Docs | In-repo `docs/cri-enterprise-transform-04/{README,REVIEW_MAP}.md`; LIMITATIONS/CONTRACTS honesty cites; consumer matrix honesty; store assessment stub link | doc invent-clean |
| **9** | **WP-SECURITY-RET** | Security | Retain secret-refusal (PKCS12/JWKS); gitleaks/policy unchanged; no secret export in CBOM | existing secret-refusal tests |
| **10** | **WP-MIG-HONESTY-RET** | Migration honesty | Retain rsa-urgency / reassess / SoftHSM / provider / lab orch / leaf cutover / Met seals / boundary floors — regression only unless blocking | maturity + provider honesty suites |

## Explicitly out of this PR

EXTERNAL_HOLD ranks 6–9 · Rank 11 auto replace · JWKS P3 · invent reopen · Met flip · orch gap close · SoftHSM=hardware · READY seals · ADR merge · remotes/live estate · SSO/K8s/dashboard theater · consumer certification invent (DT/CBOMkit live Pass) · self-merge.

## Transform file allowlist

### YES (expected touch surface)

| Path / glob | Why |
|---|---|
| `core/security-assessment/maturity-exit-claims.ts` | Mission bump + authz tip floor |
| `tests/unit/maturity-exit-claims.test.ts` | Floor + mission fixtures |
| `capabilities/discovery/discovery-reassess-evidence.ts` | Mission const bump |
| `capabilities/discovery/cbom-field-fidelity.ts` | Optional DTO axis if packing Wire→DTO with EX-045 |
| `core/interop/cbom/xml.ts` | EX-045 hashes/properties RT |
| `core/interop/cbom/types.ts` / `ingest.ts` / `export.ts` | Only if typed fields required for EX-045 (no invent) |
| `tests/unit/interop/cbom-xml-*.ts` / new EX-045 test | Evidence |
| `docs/cbom-1.7-consumer-matrix.md` | Honesty matrix update |
| `docs/cri-cbom-ex-045/**` | Pack docs |
| `docs/cri-enterprise-transform-04/**` | Mission pack + REVIEW_MAP |
| `docs/engineering/missions/CRI-ENTERPRISE-TRANSFORM-04.md` | In-repo mission copy (optional) |
| `package.json` / `.github/workflows/ci.yml` | `test:enterprise-transform-04` + CBOM-EX-045 script/job |
| `tests/unit/discovery-engine/*identity*` / related goldens | WP-IDENTITY-PROV |
| `tests/unit/enterprise-transform-04-*.ts` | New authz/mission suites |
| `LIMITATIONS.md` / `CONTRACTS.md` | Honesty cites only |
| `docs/cri-enterprise-transform-03/**` | Prefer **no** rewrite (historical); optionally note superseded by 04 |

### NO (hard)

| Path / glob | Why |
|---|---|
| SoftHSM honesty SoT flipped to hardware | FORBIDDEN |
| JWKS Phase 3 docs / invent reopen packs | STOPPED / CLOSED |
| `docs/external-holds/**` fake APPROVED | EXTERNAL_HOLD |
| Production mutate without authz · auto replace paths | FORBIDDEN |
| SSO/K8s/dashboard/microservice “enterprise” UIs as readiness | Theater ban |
| Remotes/live cloud/K8s collectors as Met evidence | EXTERNAL |
| Mass unrelated refactors / monorepo theater | Scope control |

## Review map outline (seed for in-repo REVIEW_MAP)

1. **Honesty first** — Met seals hard-false; SoftHSM≠hardware; orch gap open; READY forbidden; invent CLOSED; JWKS STOPPED  
2. **Mission bump** — diagnose `mission=CRI-ENTERPRISE-TRANSFORM-04`  
3. **CBOM-EX-045** — hashes/properties RT + no-invent; matrix honesty; cycle id decision documented  
4. **Authz tip floor** — soft refuse + YES + ≠cutover  
5. **Identity/provenance** — ADR 0002 non-merge retained  
6. **CI aggregate** — `test:enterprise-transform-04` green; diagnose green after `npm ci`  
7. **Diff allowlist** — ∩ NO paths = ∅  
8. **Non-claims** — not Exit 5/6 Met; not consumer certified; not EXTERNAL_HOLD closed  
9. **PR hygiene** — one PR; Awaiting Coordinator IR; no self-merge / no operational auto-merge  

## Suggested Transform execution order

1. `npm ci` → diagnose baseline green  
2. WP-MISSION-04  
3. WP-CBOM-045 (+ matrix/docs)  
4. WP-AUTHZ-FLOOR  
5. WP-IDENTITY-PROV + WP-DISCOVERY-HONEST (bounded)  
6. WP-CI-04 + WP-DOCS-04  
7. Full suite rollup → PR body Awaiting Coordinator IR  

## Success criteria (honest)

1. All ranked WPs land with tests + REVIEW_MAP.  
2. Claim verifier hard-falses Exit5/6/AllSix; mission label TRANSFORM-04.  
3. Residuals remain on [blocker-register.md](./blocker-register.md) as EXTERNALLY_BLOCKED / FORBIDDEN / NOT_AUTHORIZED.  
4. PR never self-declares human-merge-ready; ends **Awaiting Coordinator IR**.  
5. Enterprise progress = crypto semantics + identity + evidence + authz + ops honesty — **not** dashboards.
