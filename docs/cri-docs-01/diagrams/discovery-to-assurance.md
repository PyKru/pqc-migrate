# Diagram — discovery → assurance (implemented local loop)

```mermaid
flowchart TD
  A["discover / discovery run<br/>local FS · synthetic labs"] --> B["assess + posture dial<br/>prioritization scores"]
  B --> C["plan + report<br/>hybrid→PQ waves · custody honesty"]
  C --> D["cbom export --path<br/>cbom validate --file"]
  C --> E["migration simulate<br/>dryRun default"]
  E --> F["demo:migration-readiness<br/>26/26 + local assurance bind"]
  F --> G["demo:migration-assurance<br/>5/5 fail-closed"]
  G --> H["test:assurance:p0-1<br/>19/19 PASS_WITH_LIMITATIONS"]

  X["NOT on default path"]
  X --> X1["org-authoritative CONFIRMED"]
  X --> X2["auto prod cert/key replace"]
  X --> X3["fleet production orchestration"]
  X --> X4["CONTINUOUS_INGESTION_READY"]
```

Lab intelligence (`demo:intelligence`) may inform exposure **states** but does not reopen CRI-00 or authorize org alerts.
