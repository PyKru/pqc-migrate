# BENCH-04 reproducibility

1. Checkout a tip that includes `docs/bench-04/` and Request B APPROVED in `docs/bench-auth/authorization-request.md`.
2. Ensure Node matches `package.json` `engines`.
3. Confirm fixture hashes:

```bash
node -e "const m=require('./docs/bench-04/fixture-manifest.json'); console.log(m.fixtures.map(f=>f.id+':'+f.sha256).join('\n'))"
```

4. Run:

```bash
npm run bench:04
npm run test:bench-04
```

5. Compare `docs/bench-04/metrics.json` and `docs/evidence/bench/bench-04-workloads.json` digest to the published tip.

Determinism metric: canonical JSON digest stability across three parses of each accept-class fixture (not wall-clock performance).

**Out of band:** `npm run cbom:schema-validate` is ADV-DISC-008 schema CI — useful adjacent evidence, not this workload harness.
