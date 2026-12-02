# CRI-00 Interim Restriction Enforcement Assessment

| Field | Value |
|---|---|
| Assignment | `CRI-00-ENFORCEMENT-ESCALATION-01` |
| Baseline pack | `52623ba` |
| HEAD at assessment | verify with `git rev-parse HEAD` |
| Disposition | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Probe results | [`probes/adversarial-restriction-probe-results.json`](./probes/adversarial-restriction-probe-results.json) · [`adversarial-restriction-probes.md`](./adversarial-restriction-probes.md) |
| Production environment | **Unavailable** (cloud run `environment=null`; no prod inventory) |
| Implementation / prod changes | **None** |

## Classification legend (normative)

| Class | Meaning |
|---|---|
| `DOCUMENTED_ONLY` | Policy/governance text only; no runtime rejection of the prohibited activity |
| `PARTIALLY_TECHNICALLY_ENFORCED` | Some code paths enforce aspects; gaps, config dependence, or missing monitoring remain |
| `STAGING_VERIFIED` | Enforced and verified in a named staging deployment with evidence |
| `PRODUCTION_VERIFIED` | Enforced and verified in production with deployment evidence (not inferable from unit/lab tests) |
| `FAILED` | Intended enforcement does not hold under stated preconditions |
| `NOT_APPLICABLE` | Restriction does not apply to the evaluated environment |

Lab/unit/demo evidence may support `PARTIALLY_TECHNICALLY_ENFORCED` only. It must **not** be used to claim `STAGING_VERIFIED` or `PRODUCTION_VERIFIED`.

---

## Dossier IR-INT-01 (F-TB-IR-04)

| Field | Content |
|---|---|
| Intended security property | Integrity-trusted CRI/CVR workflows do not treat sync non-broker case-local artifacts as authoritative evidence |
| Exact prohibited operation | Using app-mutable local ingest outputs as integrity-trusted / authoritative evidence |
| Enforcement point | Sync `ingestResearchArtifact` still writes local artifacts by default. CRI `elevateSourceTrust(INTEGRITY_VERIFIED)` refuses without broker custody / lab override (CRI-00 honesty). Broker custody remains opt-in via `ingestResearchArtifactWithBrokerCustody` |
| Identity / privilege boundary | Same-UID app process can mutate local artifacts (ARP-01); broker UID boundary only applies after broker commit |
| Default when dependencies fail | Non-broker path remains the default success path for sync ingest; INTEGRITY_VERIFIED elevation fails closed |
| Bypass / misconfiguration | Use sync ingest; set `CRI_IR_INT_01_LAB_OVERRIDE=1`; ignore governance docs |
| Audit evidence | Docs YAML; ARP-01 local mutate; BYPASS-01 @ `ff9682c` (historical); CRI-00 honesty tests |
| Monitoring / alerting | **None** |
| Recovery / rollback | Unset lab override; refuse integrity-trusted claims on local digests |
| Production prerequisites | Org policy + consumer discipline; production inventory for `PRODUCTION_VERIFIED` |
| Independent verification | A4 of honesty slice + prod inventory required for `PRODUCTION_VERIFIED` |
| **Classification** | **`PARTIALLY_TECHNICALLY_ENFORCED`** |
| Staging / production verified? | **No** / **No** — evidence unavailable |

---

## Dossier IR-INT-02 (F-TB-IR-01)

| Field | Content |
|---|---|
| Intended security property | Operations claiming “broker required” actually force broker custody (SOCK ∧ REQUIRE or custody API) |
| Exact prohibited operation | Claiming broker-required posture while using REQUIRE alone, or sync local ingest under that claim |
| Enforcement point | `cvr/research/ingest.ts`: throw when `CVR_BROKER_REQUIRE === "1"` (CRI-00 honesty; historical SOCK∧REQUIRE gate at `ff9682c` preserved as pre-remediation evidence) |
| Identity / privilege boundary | Env-configured gate in app process; not a separate policy engine |
| Default when dependencies fail | REQUIRE set → sync **fail-closed**. REQUIRE cleared → **allow** (ARP-04). Broker API still needs SOCK+token |
| Bypass / misconfiguration | Clear REQUIRE; never set REQUIRE; call sync ingest in non-broker mode |
| Audit evidence | ARP-02/03/04/09 (re-run under honesty); BYPASS-02/03 @ `ff9682c` (historical) |
| Monitoring / alerting | **None** for REQUIRE config drift |
| Recovery / rollback | Re-set REQUIRE; no sticky mode |
| Production prerequisites | Deploy REQUIRE / broker API; runbooks; monitoring — **not verified present** |
| Independent verification | A4 re-probe of gate + **production** env inventory |
| **Classification** | **`PARTIALLY_TECHNICALLY_ENFORCED`** |
| Staging / production verified? | **No** / **No** |

---

## Dossier IR-INT-03 (F-TB-IR-05)

| Field | Content |
|---|---|
| Intended security property | Production reviewer authentication does not use `CVR_IDENTITY_TEST_MODE` / test injection |
| Exact prohibited operation | Enabling test-mode authn for production reviewer workflows; forging WEBAUTHN_VERIFIED via helpers |
| Enforcement point | `injectVerifiedCredentialForTest` / `markVerifiedForTest` refuse unless `CVR_IDENTITY_TEST_MODE===1`, and refuse when `NODE_ENV=production` (CRI-00 honesty) |
| Identity / privilege boundary | Helper gate + NODE_ENV check |
| Default when dependencies fail | IdP down: out of IR-INT-03 scope (OIDC errors). TEST_MODE unset → helpers refuse (ARP-05). TEST_MODE=1 + NODE_ENV=production → helpers **refuse** (ARP-06 remediated) |
| Bypass / misconfiguration | Set `CVR_IDENTITY_TEST_MODE=1` with non-production NODE_ENV |
| Audit evidence | ARP-05/06/07/08; F-TB-IR-05 @ `ff9682c` (historical); CRI-00 honesty tests |
| Monitoring / alerting | **None** for TEST_MODE in deployed envs |
| Recovery / rollback | Unset TEST_MODE; restart processes; revoke forged sessions if any |
| Production prerequisites | Env deny-list / admission control — **not verified** |
| Independent verification | Production env scan + real-authenticator e2e before prod authn claims |
| **Classification** | **`PARTIALLY_TECHNICALLY_ENFORCED`** |
| Staging / production verified? | **No** / **No** |

---

## Rollup

| ID | Finding | Classification | Lab evidence | Production evidence |
|---|---|---|---|---|
| IR-INT-01 | F-TB-IR-04 | **`PARTIALLY_TECHNICALLY_ENFORCED`** | ARP-01 + elevateSourceTrust gate | Unavailable |
| IR-INT-02 | F-TB-IR-01 | **`PARTIALLY_TECHNICALLY_ENFORCED`** | ARP-02/03/04/09 | Unavailable |
| IR-INT-03 | F-TB-IR-05 | **`PARTIALLY_TECHNICALLY_ENFORCED`** | ARP-05/06 | Unavailable |

No restriction is `STAGING_VERIFIED` or `PRODUCTION_VERIFIED`. None classified `FAILED` as an intended hard control that unexpectedly broke—gaps are expected residuals under current design.

Related prior assurance: [`interim-restriction-assurance.md`](./interim-restriction-assurance.md) (superseded for classification vocabulary by this document where they differ; both preserve incomplete disposition).
