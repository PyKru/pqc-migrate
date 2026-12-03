---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-COLLECT-03 — Independent review (Phase F / `tls-config`)

| Field | Value |
|---|---|
| Task | **CRCR-64** / `CRI-COLLECT-03` Phase **F** |
| Vertical | **TLS terminator configuration** (`tls-config`) — nginx/HAProxy filesystem |
| Role | **Independent Reviewer** (adversarial; **do not implement fixes**; **do not merge**) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/53 |
| Branch | `cursor/cri-collect-03-tls-config-089e` |
| **Reviewed tip** | `66e360a73385d4107bcdf36a73ff0a0fb74b6843` |
| Base | `324e17d` (PR #52 merged) — ancestor **confirmed** |
| Worker | `bc-2865aeed` (implementation); IR did **not** author collector code |
| IW pack challenged | [`baseline.md`](./baseline.md) · [`collector-selection.md`](./collector-selection.md) · [`contract.md`](./contract.md) · [`implementation-report.md`](./implementation-report.md) · [`known-limitations.md`](./known-limitations.md) · [`operator.md`](./operator.md) · [`README.md`](./README.md) |
| Recorded | 2026-12-03T16:40Z (UTC) |
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |
| **Merge gate** | **May proceed** subject to human merge policy — **IR did not merge** |

### Verdict rationale (one line)

Tip `66e360a` adds a Model B `tls-config` vertical that correctly emits **configuration-declared** nginx/HAProxy TLS policy only (`filesystem_tls_config` ≠ provenance `automated_harness`), binds INV-CUST to **config file bytes**, records cert/key **path strings without opening them**, refuses private-key PEM bodies, never claims runtime/negotiated crypto or SoftHSM/live APIs, and preserves peer collectors — residuals are honesty-locked parser/scope limits plus CodeQL dashboard `PENDING_AUTH`, not evidence-state collapses.

---

## 1. Tip / scope gate

| Check | IR |
|---|---|
| Origin PR #53 head (at review) | Must include this IR commit after land; **code tip reviewed** = `66e360a…` |
| `324e17d` ancestor | **Yes** |
| Vertical | `discovery/collectors/tls-config.ts` + Option A bridge |
| Live K8s / cloud / SoftHSM claims | **Absent** |
| Dual-inventory merge | **Not opened** |
| CodeQL Action pins | Still **`@v4`** |
| Boundaries | **600** edges · unexpected **[]** · missingSot **[]** · head `66e360a` |
| Suites (this IR) | tls-config **21/21** · SSH+k8s+orchestrator leaf **23/23** · certificates **9/9** · IR adversarial **5/5** |

Note: IW `implementation-report.md` still pins tip cell `a7b5f8b` while review tip is docs-pin successor `66e360a` — hygiene only (same code lineage).

---

## 2. Evidence-state challenges

| State | May claim? | IR |
|---|---|---|
| Configuration declared | **Yes** | Directives extracted; notes + metadata |
| Artifact parsed (config text) | **Yes** | safe-fs file bytes; fingerprint = file sha256 |
| Cert/key **metadata** observed | **No** | Path refs only; `fingerprintSha256` **undefined**; missing cert/key files still produce config asset |
| Runtime use observed | **No** | Notes + no process/runtime fields |
| Negotiated crypto observed | **No** | `negotiatedCipher` / `negotiatedKeyExchange` **undefined**; TLSv1.3 declaration stays `quantumClassification=UNKNOWN` |

Cross-state inference would be a contract violation — **not observed**.

---

## 3. Trust / security / confidence

| Lock | IR |
|---|---|
| `collectionSourceKind` | `filesystem_tls_config` |
| Provenance `sourceKind` | `automated_harness` (bridge throws on collection-profile collision) |
| `trustClass` | `locally_reproducible` |
| `provenanceImpliesCertification` | **false** |
| Confidence band | `tls-config-declared` (ordinal) |
| Observation kind | `PARSED_FROM_CONFIGURATION` |
| INV-CUST | Config **file** bytes = `contentFingerprint` = provenance digest; CONFIRMED gated by receipts (suite) |
| Private-key PEM in candidate | `PRIVATE_KEY_REFUSED` · **0** assets |
| Outbound network / K8s client | **None** in vertical |
| SoftHSM ≠ hardware / no prod migrate | Non-claims + `pqmFacadeAuthorizesProductionMigration()===false` |

---

## 4. Adversarial / coverage honesty

| Probe | IR |
|---|---|
| Lab nginx/HAProxy fixtures | Emit ≥3 configuration assets (**false+** path) |
| `empty-notes.conf` / no TLS markers | Extract `null` · no false crypto assets |
| Empty roots | `NO_FILES` status `ok` — **≠** complete coverage / proof of absence |
| Oversized file | `FILE_TOO_LARGE` partial |
| Symlink candidates | Refused via safe-fs (suite) |
| Path refs to missing files | Recorded; files **never created/opened** |
| Cross-collector lab mix | certificates / ssh / k8s-tls / tls-config coexist; tls-config remains config-only |
| Registry snapshot | Includes `kubernetes-tls` + `tls-config` (fixes #52 lag) |

---

## 5. Findings

### Blocking
**None.** No `REMEDIATION_REQUIRED` hand-back to Worker.

### Limitations (accepted — WITH_LIMITATIONS)

1. **K3-02–K3-03** PARSED honesty; path refs never become cert metadata.  
2. **K3-04–K3-05** Apache deferred; minimal line-oriented extract may miss exotic includes/`if`/`map`.  
3. **K3-06–K3-09** Provenance ≠ CONFIRMED; CBOM first-row props; no durable Model B store; live APIs not authorized.  
4. **K3-10** CodeQL dashboard alerts remain **`PENDING_AUTH`** — **IR does not claim alerts cleared from green CI**.  
5. **K3-11** Prior #52 registry snapshot lag fixed here — accepted.  
6. Hygiene: IW tip cell lag (`a7b5f8b` vs `66e360a`) in implementation-report.

---

## 6. Challenge of IW packaging

| IW claim | IR |
|---|---|
| Config-declared only; path refs not opened | **Confirmed** |
| Not runtime / negotiated / SoftHSM / live API | **Confirmed** |
| INV-CUST = config file bytes | **Confirmed** |
| Peer collectors unregression + registry fix | **Confirmed** |
| CodeQL PENDING_AUTH / not cleared from CI | **Confirmed / binding** |
| Self-PENDING for IR | Appropriate — this file is acceptance |

---

## 7. Holds (unchanged)

CRI-00 **EXTERNAL_HOLD** · product Phase 3 / BENCH-03/04 expansion **NOT_AUTHORIZED** · FORBIDDEN auto-replace · no rename · no prod crypto · SoftHSM ≠ hardware · never emit `CONTINUOUS_INGESTION_READY` · no dual-inventory merge · ADV-DISC-009 live/cloud deferred · CodeQL alerts not claimed cleared.

---

## 8. Test commands / results (IR host)

```text
npx vitest run tests/unit/discovery-engine/tls-config-collect-03.test.ts \
  tests/unit/discovery-engine/ssh-collect-02.test.ts \
  tests/unit/discovery-engine/k8s-tls-collect-02.test.ts \
  tests/unit/cri-transform/discovery-leaf-orchestrator-extract.test.ts
→ 4 files / 44 passed

npx vitest run tests/unit/discovery-engine/certificates-collect-01.test.ts
→ 1 file / 9 passed

npm run boundaries → 600 edges, unexpected=[], head 66e360a…

Ephemeral IR adversarial probes (path-not-opened, UNKNOWN quantum, INV-CUST,
NO_FILES honesty, hard-false façades) → 5/5 passed (not landed)
```

---

## 9. Bottom line

**VERIFIED_WITH_LIMITATIONS** on tip `66e360a73385d4107bcdf36a73ff0a0fb74b6843`.

`tls-config` survives independent challenge on evidence-state separation, trust boundaries, path-ref non-open, private-key refusal, adversarial false ± / absence honesty, and peer-collector compatibility. **Merge gate may proceed** under holds; **IR did not merge** and did **not** author implementation remediations.
