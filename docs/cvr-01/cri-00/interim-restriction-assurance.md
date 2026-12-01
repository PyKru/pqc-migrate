# CRI-00 Interim Restriction Assurance — IR-INT-01…03

| Field | Value |
|---|---|
| Assignment | `CRI-00-DECISION-EXECUTION-01` |
| Companion | [`decision-execution-register.md`](./decision-execution-register.md) |
| Restriction source | [`approval-readiness.md`](./approval-readiness.md) YAML |
| Independent review | `ff9682c` |
| Implementation changes in this assignment | **None** |

## Enforcement classification legend

| Class | Meaning |
|---|---|
| `TECHNICALLY_ENFORCED` | Code/runtime rejects prohibited activity without relying on human policy |
| `CONDITIONALLY_ENFORCEABLE` | Technical control exists only when operators correctly configure env/deployment |
| `HELPER_GATED` | Dangerous helpers refuse unless an env flag is set; flag itself is not production-blocked |
| `DOCUMENTATION_ONLY` | Written policy / governance bound; no runtime rejection of the prohibited activity |
| `ACTIVE_IN_PRODUCTION` | Deployment evidence shows the control is configured and monitored in production |
| `NOT_VERIFIED_ACTIVE` | No production inventory / monitoring evidence available in this repository |

**Rule:** A restriction described as “enforceable” in governance prose is **not** claimed active unless technical and/or operational evidence supports it.

---

## IR-INT-01 — Integrity-trusted workflows beyond broker-custody boundary

| Field | Content |
|---|---|
| Finding | **F-TB-IR-04** |
| Exact prohibited activity | Treating sync non-broker case-local artifacts as **integrity-trusted / authoritative** evidence in CRI/CVR research workflows |
| Affected workflows / components | Sync `ingestResearchArtifact` (`cvr/research/ingest.ts`); case-local `artifacts/` paths; any downstream consumer that would treat those digests as integrity-trusted |
| Intended compensating path | `ingestResearchArtifactWithBrokerCustody` + broker store immutability under broker UID |
| Enforcement mechanism | **None universal.** Default sync ingest still writes app-mutable local artifacts when `CVR_EVIDENCE_BROKER_SOCK && CVR_BROKER_REQUIRE=1` is **not** both set (BYPASS-01 at `ff9682c`). No runtime “integrity-trusted” claim gate or CRI workflow hard-block exists. |
| Technical class | **`DOCUMENTATION_ONLY`** for the integrity-trusted prohibition; broker custody API is **opt-in** |
| Responsible operational function (role type) | Production service owner + product security owner (A2) — **OWNER_UNKNOWN** |
| Evidence enforcement is active | **None.** Restriction exists in CRI-00 YAML/docs. Probes confirm non-broker local path remains available by default. |
| Bypass conditions | Use sync ingest without SOCK∧REQUIRE; label (informally) local artifacts as trusted; ignore governance docs |
| Monitoring / violation detection | **None implemented** for “integrity-trusted misuse” of local artifacts |
| Consequences of violation | Same-UID mutable evidence may underpin false integrity conclusions (F-TB-IR-04) |
| Reassessment / removal criteria | A2/A3 dated decision + A4 verification that integrity-trusted paths require broker custody **or** explicit untrusted scope; until then restriction remains documented |
| Production active? | **`NOT_VERIFIED_ACTIVE`** |

### Assurance verdict (IR-INT-01)

**Written policy only.** Do **not** claim technical enforcement of IR-INT-01. Operators and CRI consumers must treat non-broker artifacts as untrusted until A2/A5 decisions and/or technical fail-closed controls exist.

---

## IR-INT-02 — “Broker required” ⇒ SOCK ∧ REQUIRE (or broker custody API)

| Field | Content |
|---|---|
| Finding | **F-TB-IR-01** |
| Exact prohibited activity | Claiming or operating under a “broker required” posture while relying on `CVR_BROKER_REQUIRE=1` **alone** (without `CVR_EVIDENCE_BROKER_SOCK`) or otherwise using sync local ingest under that claim |
| Affected workflows / components | `ingestResearchArtifact` gate in `cvr/research/ingest.ts` (lines: SOCK && REQUIRE throw); ops runbooks; deployment env |
| Enforcement mechanism | **Conditional technical:** when **both** `CVR_EVIDENCE_BROKER_SOCK` and `CVR_BROKER_REQUIRE=1` are set, sync ingest throws `INGEST_REJECTED` / “broker custody required”. BYPASS-03 PASS at `ff9682c`. REQUIRE alone does **not** block (BYPASS-02). |
| Technical class | **`CONDITIONALLY_ENFORCEABLE`** |
| Responsible operational function (role type) | Production service owner (configure SOCK∧REQUIRE) + product security (A2) — **OWNER_UNKNOWN** |
| Evidence enforcement is active | **Code path verified** under independent probes. **Production env inventory:** unavailable — cannot assert deployments set both variables. |
| Bypass conditions | Omit SOCK; omit REQUIRE; call sync ingest in non-broker mode; docs that overstate REQUIRE-alone |
| Monitoring / violation detection | **None** in-repo (no config drift monitor for SOCK∧REQUIRE pairing) |
| Consequences of violation | Operators believe broker is forced; local mutable artifacts remain (F-TB-IR-01/04) |
| Reassessment / removal criteria | A2 approval of alternate gate design + A4 re-probe; or REMEDIATE to fail-closed semantics under separate A1 |
| Production active? | **`NOT_VERIFIED_ACTIVE`** (control latent until configured) |

### Assurance verdict (IR-INT-02)

**Technically real when correctly configured; not verified active in production.** Governance must not equate “gate exists in code” with “restriction is enforced in deployed environments.”

---

## IR-INT-03 — Prohibit test-mode authentication in production reviewer workflows

| Field | Content |
|---|---|
| Finding | **F-TB-IR-05** |
| Exact prohibited activity | Enabling or relying on `CVR_IDENTITY_TEST_MODE=1` (and test injection helpers) for **production** reviewer authentication / assurance |
| Affected workflows / components | `cvr/identity/webauthn.ts` — `injectVerifiedCredentialForTest`, `markVerifiedForTest`; production review attestation paths that require `WEBAUTHN_VERIFIED` |
| Enforcement mechanism | **Helper gate:** test injectors throw unless `CVR_IDENTITY_TEST_MODE === "1"`. **No** runtime refuse of setting that env var in production; **no** `NODE_ENV`/deployment fail-closed observed in this review of the module. |
| Technical class | **`HELPER_GATED` + `DOCUMENTATION_ONLY`** for production prohibition |
| Responsible operational function (role type) | IAM owner + production service owner (A2) — **OWNER_UNKNOWN** |
| Evidence enforcement is active | Helpers refuse outside test mode (code). Production env scan / deny-list: **unavailable**. Independent review notes CI/test-mode path as Medium residual (PRE-04 / F-TB-IR-05). |
| Bypass conditions | Set `CVR_IDENTITY_TEST_MODE=1` in a production process; call test helpers |
| Monitoring / violation detection | **None** in-repo for production env flag presence |
| Consequences of violation | Forged WebAuthn-verified sessions / attestations if test path reachable |
| Reassessment / removal criteria | A2 production prohibition approval + A4 config probe (+ e2e if claiming prod authn); optional future A1 fail-closed startup check (not authorized here) |
| Production active? | **`NOT_VERIFIED_ACTIVE`** |

### Assurance verdict (IR-INT-03)

**Partial technical containment of helpers; production ban is policy until ops evidence or fail-closed control exists.** Do not claim production reviewer authn is protected solely by IR-INT-03 documentation.

---

## Rollup

| ID | Finding | Policy documented? | Technical enforcement | Production active? |
|---|---|---|---|---|
| IR-INT-01 | F-TB-IR-04 | Yes | **No** (documentation only) | Not verified |
| IR-INT-02 | F-TB-IR-01 | Yes | **Conditional** (SOCK∧REQUIRE) | Not verified |
| IR-INT-03 | F-TB-IR-05 | Yes | **Helper-gated only** | Not verified |

### Correction to prior governance wording

Earlier CRI-00 text labeled the YAML set `INTERIM_ENFORCEABLE`. That meant **intended operational bounds**, not a verified claim that all three are technically and actively enforced. This assurance document **supersedes** any reading that IR-INT-01…03 are fully enforced controls. Status of the set:

```yaml
schemaVersion: 1
status: INTERIM_DOCUMENTED_PARTIAL_TECHNICAL
# IR-INT-01: DOCUMENTATION_ONLY
# IR-INT-02: CONDITIONALLY_ENFORCEABLE / NOT_VERIFIED_ACTIVE
# IR-INT-03: HELPER_GATED + DOCUMENTATION_ONLY / NOT_VERIFIED_ACTIVE
independentReview: ff9682c
```

Removal or weakening of any interim restriction requires an authorized A2/A3 decision with approval evidence — **not** performed in this assignment.
