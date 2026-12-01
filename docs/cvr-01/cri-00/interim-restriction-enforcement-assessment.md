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
| Enforcement point | **None in runtime.** Sync `ingestResearchArtifact` (`cvr/research/ingest.ts`) writes local artifacts by default. Broker custody is opt-in via `ingestResearchArtifactWithBrokerCustody` |
| Identity / privilege boundary | Same-UID app process can mutate local artifacts (ARP-01); broker UID boundary only applies after broker commit |
| Default when dependencies fail | N/A for hard gate — non-broker path is the default success path |
| Bypass / misconfiguration | Simply use sync ingest; ignore governance docs; label local digests as trusted |
| Audit evidence | Docs YAML; ARP-01 local mutate; BYPASS-01 @ `ff9682c` |
| Monitoring / alerting | **None** |
| Recovery / rollback | N/A (no technical control to roll back) |
| Production prerequisites | Org policy + consumer discipline **or** future fail-closed A1 control (not authorized) |
| Independent verification | A4 config/OS probes under any integrity-trusted CRI scope; prod inventory required for `PRODUCTION_VERIFIED` |
| **Classification** | **`DOCUMENTED_ONLY`** |
| Staging / production verified? | **No** / **No** — evidence unavailable |

---

## Dossier IR-INT-02 (F-TB-IR-01)

| Field | Content |
|---|---|
| Intended security property | Operations claiming “broker required” actually force broker custody (SOCK ∧ REQUIRE or custody API) |
| Exact prohibited operation | Claiming broker-required posture while using REQUIRE alone, or sync local ingest under that claim |
| Enforcement point | `cvr/research/ingest.ts`: throw when `CVR_EVIDENCE_BROKER_SOCK && CVR_BROKER_REQUIRE === "1"` |
| Identity / privilege boundary | Env-configured gate in app process; not a separate policy engine |
| Default when dependencies fail | SOCK∧REQUIRE set + broker down → sync **fail-closed** (ARP-09). REQUIRE alone → **allow** local (ARP-02). REQUIRE cleared → **allow** (ARP-04) |
| Bypass / misconfiguration | Omit SOCK; clear REQUIRE; never set either; overstated docs |
| Audit evidence | ARP-02/03/04/09; BYPASS-02/03 @ `ff9682c` |
| Monitoring / alerting | **None** for SOCK∧REQUIRE pairing / config drift |
| Recovery / rollback | Re-set SOCK∧REQUIRE; no sticky mode |
| Production prerequisites | Deploy both env vars; runbooks; monitoring — **not verified present** |
| Independent verification | A4 re-probe of gate + **production** env inventory |
| **Classification** | **`PARTIALLY_TECHNICALLY_ENFORCED`** |
| Staging / production verified? | **No** / **No** |

---

## Dossier IR-INT-03 (F-TB-IR-05)

| Field | Content |
|---|---|
| Intended security property | Production reviewer authentication does not use `CVR_IDENTITY_TEST_MODE` / test injection |
| Exact prohibited operation | Enabling test-mode authn for production reviewer workflows; forging WEBAUTHN_VERIFIED via helpers |
| Enforcement point | `injectVerifiedCredentialForTest` / `markVerifiedForTest` refuse unless `CVR_IDENTITY_TEST_MODE===1`. **No** NODE_ENV/production fail-closed |
| Identity / privilege boundary | Helper gate only; production ban is operator env policy |
| Default when dependencies fail | IdP down: out of IR-INT-03 scope (OIDC errors). TEST_MODE unset → helpers refuse (ARP-05). TEST_MODE=1 + NODE_ENV=production → helpers **allow** (ARP-06) |
| Bypass / misconfiguration | Set `CVR_IDENTITY_TEST_MODE=1` in a production process |
| Audit evidence | ARP-05/06/07/08; F-TB-IR-05 @ `ff9682c` |
| Monitoring / alerting | **None** for TEST_MODE in deployed envs |
| Recovery / rollback | Unset TEST_MODE; restart processes; revoke forged sessions if any |
| Production prerequisites | Env deny-list / admission control — **not verified** |
| Independent verification | Production env scan + real-authenticator e2e before prod authn claims |
| **Classification** | **`PARTIALLY_TECHNICALLY_ENFORCED`** (helpers) with **production prohibition = documented-only component** |
| Staging / production verified? | **No** / **No** |

---

## Rollup

| ID | Finding | Classification | Lab evidence | Production evidence |
|---|---|---|---|---|
| IR-INT-01 | F-TB-IR-04 | **`DOCUMENTED_ONLY`** | ARP-01 | Unavailable |
| IR-INT-02 | F-TB-IR-01 | **`PARTIALLY_TECHNICALLY_ENFORCED`** | ARP-02/03/04/09 | Unavailable |
| IR-INT-03 | F-TB-IR-05 | **`PARTIALLY_TECHNICALLY_ENFORCED`** | ARP-05/06 | Unavailable |

No restriction is `STAGING_VERIFIED` or `PRODUCTION_VERIFIED`. None classified `FAILED` as an intended hard control that unexpectedly broke—gaps are expected residuals under current design.

Related prior assurance: [`interim-restriction-assurance.md`](./interim-restriction-assurance.md) (superseded for classification vocabulary by this document where they differ; both preserve incomplete disposition).
