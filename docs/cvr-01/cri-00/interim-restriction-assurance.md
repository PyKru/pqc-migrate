# CRI-00 Interim Restriction Assurance — IR-INT-01…03

| Field | Value |
|---|---|
| Assignment | `CRI-00-DECISION-EXECUTION-01` + `CRI-00-RESIDUAL-DISPOSITION` honesty |
| Companion | [`decision-execution-register.md`](./decision-execution-register.md) · [`engineering-disposition-honesty.md`](./engineering-disposition-honesty.md) |
| Restriction source | [`approval-readiness.md`](./approval-readiness.md) YAML |
| Disposition | **`CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE`** |
| Independent review | `ff9682c` (preserved) |
| Implementation changes | Lab honesty remediations for IR-INT-01…03 (not org disposition complete) |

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
| Enforcement mechanism | **Partial.** Sync non-broker ingest still writes app-mutable local artifacts when `CVR_BROKER_REQUIRE` is unset (BYPASS-01 at `ff9682c` preserved). CRI `elevateSourceTrust(…, INTEGRITY_VERIFIED)` now refuses without broker custody markers unless `CRI_IR_INT_01_LAB_OVERRIDE=1` (CRI-00 honesty). |
| Technical class | **`CONDITIONALLY_ENFORCEABLE`** for INTEGRITY_VERIFIED elevation; local sync path remains available by default |
| Responsible operational function (role type) | Production service owner + product security owner (A2) — **OWNER_UNKNOWN** |
| Evidence enforcement is active | **Lab:** elevation gate in `cri/lifecycle.ts`. **Production env inventory:** unavailable. |
| Bypass conditions | Set `CRI_IR_INT_01_LAB_OVERRIDE=1` (not suite-wide; `NODE_ENV=test` is not automatic); attach well-formed broker-shaped markers via in-process store mutation without live broker verify (L-CRCR3-02 / N-CRCR7-02 residual — not A1 cryptographic custody); informally label local digests as trusted outside elevateSourceTrust; ignore governance docs |
| Monitoring / violation detection | **None implemented** for lab-override misuse in deployments |
| Consequences of violation | Same-UID mutable evidence may underpin false integrity conclusions (F-TB-IR-04) if elevation bypassed |
| Reassessment / removal criteria | A2/A3 dated decision + A4 verification that integrity-trusted paths require broker custody **or** explicit untrusted scope |
| Production active? | **`NOT_VERIFIED_ACTIVE`** |

### Assurance verdict (IR-INT-01)

**Partial technical gate on INTEGRITY_VERIFIED elevation; local sync path still exists.** Do **not** claim production-verified enforcement. Historical `ff9682c` documentation-only finding is preserved as pre-remediation evidence.

---

## IR-INT-02 — “Broker required” ⇒ REQUIRE fail-closed (or broker custody API)

| Field | Content |
|---|---|
| Finding | **F-TB-IR-01** |
| Exact prohibited activity | Claiming or operating under a “broker required” posture while using sync local ingest (REQUIRE unset or bypassed) |
| Affected workflows / components | `ingestResearchArtifact` gate in `cvr/research/ingest.ts` (throws when `CVR_BROKER_REQUIRE === "1"`; public options cannot bypass); ops runbooks; deployment env |
| Enforcement mechanism | **Conditional technical (remediated):** `CVR_BROKER_REQUIRE=1` alone fails closed on sync ingest (CRI-00 honesty). Broker custody API still needs SOCK+token and uses module-private staging. Historical BYPASS-02 at `ff9682c` recorded pre-remediation REQUIRE-alone allow — preserved, not rewritten. |
| Technical class | **`CONDITIONALLY_ENFORCEABLE`** |
| Responsible operational function (role type) | Production service owner (configure REQUIRE / broker API) + product security (A2) — **OWNER_UNKNOWN** |
| Evidence enforcement is active | **Lab code path** under CRI-00 honesty tests/probes. **Production env inventory:** unavailable. |
| Bypass conditions | Clear REQUIRE; call sync ingest in non-broker mode; module-private staging inside `ingestResearchArtifactWithBrokerCustody` (L-CRCR3-03 residual — not exported on public options; public ingest strips smuggled `allowDespiteBrokerRequire` at runtime — N-CRCR7-01) |
| Monitoring / violation detection | **None** in-repo for REQUIRE config drift |
| Consequences of violation | Local mutable artifacts remain when REQUIRE unset (F-TB-IR-04 coupling) |
| Reassessment / removal criteria | A2 approval of alternate gate design + A4 re-probe |
| Production active? | **`NOT_VERIFIED_ACTIVE`** (control latent until configured) |

### Assurance verdict (IR-INT-02)

**Technically real when REQUIRE is set; not verified active in production.** Governance must not equate “gate exists in code” with “restriction is enforced in deployed environments.”

---

## IR-INT-03 — Prohibit test-mode authentication in production reviewer workflows

| Field | Content |
|---|---|
| Finding | **F-TB-IR-05** |
| Exact prohibited activity | Enabling or relying on `CVR_IDENTITY_TEST_MODE=1` (and test injection helpers) for **production** reviewer authentication / assurance |
| Affected workflows / components | `cvr/identity/webauthn.ts` — `injectVerifiedCredentialForTest`, `markVerifiedForTest`; production review attestation paths that require `WEBAUTHN_VERIFIED` |
| Enforcement mechanism | **Helper gate + production refuse:** test injectors throw unless `CVR_IDENTITY_TEST_MODE === "1"`, and **also** throw when `NODE_ENV=production` (CRI-00 honesty). Historical ARP-06 at prior tip documented the pre-remediation allow. |
| Technical class | **`HELPER_GATED` + production `NODE_ENV` refuse** |
| Responsible operational function (role type) | IAM owner + production service owner (A2) — **OWNER_UNKNOWN** |
| Evidence enforcement is active | Helpers refuse outside test mode and under `NODE_ENV=production` (lab). Production env scan: **unavailable**. |
| Bypass conditions | Run production workloads with `NODE_ENV` unset/non-production while TEST_MODE=1; call test helpers |
| Monitoring / violation detection | **None** in-repo for production env flag presence |
| Consequences of violation | Forged WebAuthn-verified sessions / attestations if test path reachable outside NODE_ENV=production |
| Reassessment / removal criteria | A2 production prohibition approval + A4 config probe (+ e2e if claiming prod authn) |
| Production active? | **`NOT_VERIFIED_ACTIVE`** |

### Assurance verdict (IR-INT-03)

**Lab fail-closed for helpers under NODE_ENV=production; production inventory still unverified.** Do not claim production reviewer authn is fully protected without ops evidence.

---

## Rollup

| ID | Finding | Policy documented? | Technical enforcement | Production active? |
|---|---|---|---|---|
| IR-INT-01 | F-TB-IR-04 | Yes | **Partial** (INTEGRITY_VERIFIED elevation gated) | Not verified |
| IR-INT-02 | F-TB-IR-01 | Yes | **Conditional** (REQUIRE fail-closed) | Not verified |
| IR-INT-03 | F-TB-IR-05 | Yes | **Helper-gated + NODE_ENV=production refuse** | Not verified |

### Correction to prior governance wording

Earlier CRI-00 text labeled the YAML set `INTERIM_ENFORCEABLE` / `INTERIM_DOCUMENTED_PARTIAL_TECHNICAL`. CRI-00 disposition honesty upgrades lab enforcement for IR-INT-01…03 but **does not** claim production verification or organizational disposition complete. Status of the set:

```yaml
schemaVersion: 2
status: INTERIM_PARTIAL_TECHNICAL_LAB
# IR-INT-01: CONDITIONALLY_ENFORCEABLE (elevation gate) / NOT_VERIFIED_ACTIVE
# IR-INT-02: CONDITIONALLY_ENFORCEABLE (REQUIRE fail-closed) / NOT_VERIFIED_ACTIVE
# IR-INT-03: HELPER_GATED + NODE_ENV production refuse / NOT_VERIFIED_ACTIVE
independentReview: ff9682c  # historical verdict preserved
```

Removal or weakening of any interim restriction requires an authorized A2/A3 decision with approval evidence — **not** performed in this assignment.
