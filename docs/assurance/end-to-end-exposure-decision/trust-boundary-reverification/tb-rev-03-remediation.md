# TB-REV-03 Remediation — Mandatory subject binding

**Status:** Remediated in implementation (independent reverification pending)  
**Package version:** `0.1.0`  
**Track:** Trust-boundary bypass closure (does not rewrite historical READY_AFTER_REMEDIATION verdict)

## Root cause

`verifyAssuranceStore` accepted `requireSubjectBinding: false`, which skipped the entire expected-* subject ID check block. Callers could verify an operation while substituting `expectedAssetId` / assessment IDs and still receive `ok: true`.

## Call-site analysis

| Location | Role |
|---|---|
| `migration/assurance/verify.ts` | Production verify API — opt-out removed |
| Independent review probe / unit tests | Only remaining call sites of `requireSubjectBinding: false` (adversarial) |
| CLI / resume / rollback | Do not persist or expose a disable flag for subject binding |

## Implementation

1. **Refuse opt-out** (`migration/assurance/verify.ts`):
   - `requireSubjectBinding === false` → `input_rejected` with explicit detail.
2. **Always enforce** when binding is present:
   - Evidence ↔ manifest fingerprint match
   - `assertVerifySubjectBinding` for expected assessment / asset / finding / recommendation IDs
3. Resume / authorize paths already reject substituted bindings (`AssuranceSubjectBindingError`); covered by existing E2E-EXP-03 tests.

## Properties closed

| # | Property | Mechanism |
|---|---|---|
| 1–7 | Assessment / recommendation / operation / asset / verification binding | Existing subjectBinding + mandatory verify checks |
| 8–9 | Mismatch / missing IDs rejected | `assertVerifySubjectBinding` / normalize |
| 10–11 | Caller options / legacy cannot disable | Opt-out refused |
| 12–14 | Resume / rollback / cross-operation | Resume binding equality; verify expected* IDs |

## Adversarial tests

- `tb-rev-bypass-closure.test.ts` TB-REV-03 + cross-track
- `tests/integration/migration-assurance-subject-binding.test.ts`
- Independent probe REV-BIND-04 (now expects refusal)

## Compatibility impact

- Any caller that previously passed `requireSubjectBinding: false` will receive `input_rejected`. No production call sites found in-repo.
- Type field remains optional for source compatibility; only `false` is refused. Default / `true` / omitted behave as mandatory binding.

## Limitations

- Does not cryptographically bind to an external PKI identity of the assessor — process-local assurance store trust model unchanged.
- Finding ID may be explicitly `null` where the schema allows absence; silent omission of required assessment/asset IDs remains rejected.

## Historical note

Independent review finding TB-REV-03 in `findings.md` remains the discovery record.
