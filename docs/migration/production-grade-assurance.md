# Production-Grade Migration Assurance

**Package:** `0.1.0` (unchanged)  
**Module:** `migration/assurance/*`  
**Goal:** Make the strongest differentiator — operation-bound evidence + durable recovery — **independently verifiable under failure**, without building a full orchestration platform.

## What this is (and is not)

| This milestone | Not this milestone |
|----------------|--------------------|
| Durable per-operation store under `.pqc-migrate/assurance/<runId>/` | Multi-tenant job scheduler / fleet orchestration |
| Evidence bound to exact `operationId` + canonical content digest | Third-party certification / FIPS attestation |
| Independent on-disk verifier after process restart | Live mutation of customer applications |
| Child-process crash injection + resume/rollback | Soft in-process “pretend crash” as the only proof |
| Provider outage fail-closed (no weaker classical fallback) | Automatic provider failover to RSA-only |

Security contracts (`ASSURANCE_BOUNDARY_DISCLAIMER`, no silent downgrade, secrets out of public evidence) are preserved.

## Durable layout

```
.pqc-migrate/assurance/<runId>/
  evidence.json      # public — operation-bound, contentSha256, no secrets
  manifest.json      # public — raw file hashes + evidenceContentSha256
  checkpoint.json    # public digests + legacy/hybrid ciphertext (no private keys)
  private/
    keyring.json     # mode 0600 — NEVER copied into evidence exports
```

## Stages

`init` → `policy-check` → `legacy-seal` → `migrate-hybrid` → `verify-forward` → `checkpoint` → `complete`

On intentional crash, status becomes `crashed` after the named stage is persisted. Recovery:

- **resume** — continue forward from durable checkpoint (child process already dead)
- **rollback** — `restoreFromCheckpoint` using on-disk checkpoint + `private/keyring.json`

## Acceptance coverage

| Requirement | Test / mechanism |
|-------------|------------------|
| Evidence verification against exact migration operation | `verifyAssuranceStore({ expectedOperationId })` |
| Independent verification after process restart | Re-read store; verify again with no in-memory handle |
| Crash injection during migration | `runAssuranceWithProcessCrash` → child exits `77` |
| Recovery after partial state changes | Crash after `legacy-seal` / `migrate-hybrid`, then resume |
| Provider outage before and during execution | `providerOutage.beforeExecution` / `duringExecution` |
| Rejection of weaker fallback algorithms | `attemptWeakerFallback` → `enforceNegotiation` refuse |
| Tampered / stale / mismatched evidence rejection | digest fail / `maxAgeMs` / wrong `operationId` |
| No secret material in exported evidence | `assertNoSecretLeak` + private/ isolation |
| Durable rollback via **actual process failure** | Child crash then `rollbackAssuranceRun` (not only in-process) |

Run:

```bash
npx vitest run tests/integration/migration-assurance.test.ts
npm run test:assurance
```

## API surface

```ts
import {
  runAssuranceMigration,
  runAssuranceWithProcessCrash,
  resumeAssuranceRun,
  rollbackAssuranceRun,
  verifyAssuranceStore,
} from "./migration/assurance";
```

## Honesty boundary

This proves crash-consistent **local** migration assurance for a single operation store. It does not claim production fleet orchestration, certified auditors, or FIPS 140-3 module validation. See [`docs/evidence/external/ASSURANCE-BOUNDARY.md`](../evidence/external/ASSURANCE-BOUNDARY.md).
