# Production-Grade Migration Assurance

**Package:** `0.1.0` (unchanged)  
**Module:** `migration/assurance/*`  
**Goal:** Make the strongest differentiator — operation-bound evidence + durable recovery — **independently verifiable under failure**, without building a full orchestration platform.

## Honesty boundary (read first)

**Passing these suites establishes tested assurance properties under the tested conditions.**  
It does **not** automatically establish production readiness, enterprise SLA fitness, or third-party certification / FIPS 140-3 validation.

Follow-ups:

1. **Independent adversarial assurance review** — [`adversarial-assurance-review.md`](./adversarial-assurance-review.md).  
2. **P0 security remediation** — [`p0-security-remediation.md`](./p0-security-remediation.md): ADV-001/002/003 closed (path containment, trust receipt, independent policy).  
3. Competitive benchmark **v4** — P0.1 IR no longer blocks planning/citation (**PASS_WITH_LIMITATIONS**); v4 itself remains **not started** and still needs Coordinator re-cut before execution.

## What this is (and is not)

| This milestone | Not this milestone |
|----------------|--------------------|
| Durable per-operation store under `.pqc-migrate/assurance/<runId>/` | Multi-tenant job scheduler / fleet orchestration |
| Evidence bound to exact `operationId` + canonical content digest | Third-party certification / FIPS attestation |
| Independent on-disk verifier after process restart | Live mutation of customer applications |
| Child-process crash injection + resume/rollback | Soft in-process “pretend crash” as the only proof |
| Provider outage fail-closed (no weaker classical fallback) | Automatic provider failover to RSA-only |
| Exclusive per-store operation lock | Distributed consensus / multi-node locking |
| Atomic write + torn-file detection | Guaranteed durability on every filesystem / NFS edge case |

Security contracts (`ASSURANCE_BOUNDARY_DISCLAIMER`, no silent downgrade, secrets out of public evidence) are preserved.

## Durable layout

```
.pqc-migrate/assurance/<runId>/
  evidence.json      # public — operation-bound, contentSha256, no secrets
  manifest.json      # public — raw file hashes + evidenceContentSha256
  checkpoint.json    # public digests + legacy/hybrid ciphertext (no private keys)
  operation.lock     # exclusive worker lock (removed on release)
  private/
    keyring.json     # mode 0600 — NEVER copied into evidence exports
```

## Stages & crash windows

`init` → `policy-check` → `legacy-seal` → `migrate-hybrid` → `verify-forward` → `checkpoint` → `complete`

Crash windows (injectable via `crashPlan`):

| Window | Meaning | Resume behavior |
|--------|---------|-----------------|
| `before-persist` | Stage work may be in-memory; prior durable stage kept | Retry incomplete stage |
| `during-checkpoint-write` | Torn / truncated checkpoint on disk | **Fail closed** (corrupt rejected) |
| `after-persist` | Stage durable; evidence marks that stage crashed | Advance to next stage |

Recovery:

- **resume** — continue forward from durable checkpoint (child process already dead)
- **rollback** — `restoreFromCheckpoint` + **crypto state assertion** (legacy decrypt, phase, digests) — not status-only

Both resume and rollback are **idempotent** when already completed / rolled-back.

## Baseline acceptance coverage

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

## Adversarial verification pass

| Property class | What is tested |
|----------------|----------------|
| **1. Crash-window coverage** | before-persist, after-persist, during hybrid-envelope write, partial migration |
| **2. Recovery idempotency** | Repeated resume/rollback neither corrupts state nor contradicts evidence |
| **3. Evidence authenticity** | Cross-operation substitution, rehashed alteration, pinned state digests |
| **4. Concurrent execution** | Exclusive `operation.lock`; second worker fails closed |
| **5. Filesystem durability** | Temp leftovers, atomic replace, torn checkpoint, permission denial |
| **6. Rollback correctness** | Independent RSA-OAEP+AES-GCM unwrap + digest/phase checks via `assertRolledBackCryptoState` |

Run:

```bash
npm run test:assurance              # baseline acceptance
npm run test:assurance:adversarial  # six property classes above
npm run demo:migration-assurance
npm run demo:migration-readiness    # also nests a local-first assurance bind (MIG-ASSURE-READINESS-BIND)
```

**Readiness bind note:** `demo:migration-readiness` writes a durable assurance run under `<outDir>/assurance/` and surfaces `assuranceBinding` on the readiness report. That is **single-op / local-first** wiring — not fleet orchestration. ASSURE-P01-IR closed P0.1 containment with **PASS_WITH_LIMITATIONS** (see [`p0-1-independent-reverification-disposition.md`](./p0-1-independent-reverification-disposition.md)); this bind still must **not** be read as production readiness, host-compromise-resistant HMAC, or Bench v4 completion.

## API surface

```ts
import {
  runAssuranceMigration,
  runAssuranceWithProcessCrash,
  resumeAssuranceRun,
  rollbackAssuranceRun,
  verifyAssuranceStore,
  assertRolledBackCryptoState,
  acquireStoreLock,
} from "./migration/assurance";
```

Verifier pins (anti-substitution): `expectedContentSha256`, `expectedStateDigests`, storePath bind, checkpoint raw hash.
