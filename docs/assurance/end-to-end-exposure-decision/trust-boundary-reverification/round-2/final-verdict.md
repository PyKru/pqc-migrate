# Independent Trust-Boundary Reverification — Round 2 Final Verdict

## Verdict

# `READY_AFTER_REMEDIATION`

**Tip reviewed:** `e4b48a8`  
**Package:** `0.1.0`

### What this means

1. The **exact three High bypasses** from Round 1 (forged INTACT rows; passive **marker** stripping; `requireSubjectBinding: false`) are **independently confirmed closed** at the authoritative boundaries exercised by those attacks.
2. A **new High residual** (`TB-REV-02-R2`) shows that rewriting **match/asset observation classification** to `DIRECTLY_OBSERVED` still skips the integrity gate and can yield `CONFIRMED_AFFECTED` without re-hash.
3. Therefore Round-2 does **not** establish complete trust-boundary verification for tip `e4b48a8`.

### Historical verdicts preserved

- Parent `../final-verdict.md` — Round-1 `READY_AFTER_REMEDIATION` for its reviewed tip — **unchanged**.  
- Prior E2E pack `VERIFIED_WITH_LIMITATIONS` — **not** upgraded by this review.  
- Implementer status `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION` was a handoff signal; this Round-2 review is the independent response and finds remaining High work.

## Track assessment

| Track | Original Round-1 bypasses | Round-2 deep residual | Assessment |
|---|---|---|---|
| E2E-EXP-01 / TB-REV-01 | Closed | Inventory digest custody Medium; post-assess consumer limitation | Ready after further residual work for full closure; original attack closed |
| TB-REV-02 provenance | Marker strip closed | **TB-REV-02-R2 High** match rewrite | **Ready after remediation** |
| TB-REV-03 binding | Closed | None High found in Round-2 deep set | Verified against original + alternate substitution |
| E2E-EXP-02 identity | Fingerprint collapse closed | TB-REV-04 Medium NAT/LB | Verified with limitations |
| Historical P0/P0.1/SEM/ADV-15 | Suites green | — | Intact as separate tracks |

## Probe summary

```bash
npx tsx scripts/e2e-trust-boundary-round2-reverification.ts
```

**PASS 8 · FAIL 1 · PARTIAL 3 · total 12** (exit 1 due to FAIL)

Round-1 probe still: **PASS 24 · FAIL 0 · PARTIAL 1**.

Full suite: **351/351**.

## Mandatory next engineering milestone

Close **TB-REV-02-R2**: prevent caller-controlled match/asset classification from upgrading passive/telemetry evidence into integrity-exempt direct observation for decisive states. Prefer sticky ingest provenance or fail-closed ambiguous provenance — without rejecting legitimate passive discovery.

Do **not** treat 351→N more tests as the achievement. Re-run independent Round-3 after remediation.

## What was verified

- Original TB-REV-01/02/03 attack shapes fail closed.  
- Stale INTACT snapshot labels fail closed at assess.  
- Subject-binding opt-out and asset substitution fail closed.  
- Historical assurance suites remain green and unmerged.

## What was not verified

- Resistance to dishonest `InventoryMatch.observationKind` / full provenance rewrite at the assess API.  
- Resistance to same-privilege inventory digest forgery (documented limitation).  
- NAT/LB multi-backend identity separation.  
- Production readiness or third-party certification.
