# Diagram — capability façades

```mermaid
flowchart LR
  CLI["cli/pqc-migrate.ts<br/>working CLI SoT"]
  APP["apps/cli<br/>thin routes only"]
  subgraph facades [Capability façades]
    RI["capabilities/ri<br/>CRI-RI"]
    D["capabilities/discovery<br/>CRI-Discovery"]
    P["capabilities/pqc_migration<br/>CRI-PQM"]
    A["capabilities/assurance<br/>CRI-Assurance"]
    R["capabilities/resilience_posture"]
  end
  subgraph sot [Existing SoT trees]
    cri["cri/"]
    disc["discovery/"]
    mig["migration/"]
    cvr["cvr/"]
    eng["engines/ + core/"]
  end
  SD["shared/domain"]
  APP -.->|discovers| facades
  CLI --> sot
  RI --> cri
  D --> disc
  P --> mig
  A --> cvr
  R --> eng
  facades --> SD
```

Hard-false: `appsCliRewritesWorkingCli=false` · `planningImpliesExecution=false` · `pqmFacadeAuthorizesProductionMigration=false` · assurance weaken/rewrite helpers `false`.
