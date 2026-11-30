# Original TB-REV bypasses — Round 2 confirmation

Each original High bypass from Round 1 was re-executed against tip `e4b48a8`.

| ID | Original bypass | Round-2 result | Authoritative boundary |
|---|---|---|---|
| TB-REV-01 | Forged `artifactIntegrity.status: "INTACT"` with mutated on-disk bytes | **Blocked** (`R2-TB01-ORIG` PASS) | Assessment re-hash ignores caller status |
| TB-REV-02 | Strip `discoverySources` / `collectorId` while match remains `PARSED_FROM_TELEMETRY` | **Blocked** (`R2-TB02-ORIG` PASS) | Match class still requires integrity |
| TB-REV-03 | `requireSubjectBinding: false` + substituted `expectedAssetId` | **Blocked** (`R2-TB03-ORIG` PASS) | Verify refuses opt-out |

Round-1 probe cross-check (`npm run review:e2e-trust-boundary`): REV-INT-04, REV-INT-05, REV-BIND-04 all PASS (closed).

**Conclusion:** The three remediations close the **exact** bypasses identified in Round 1.
