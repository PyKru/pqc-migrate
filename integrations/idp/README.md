# Identity provider integration

Enterprise deployments should gate mutating actions (`migration.execute`, orchestration) behind an IdP.

## Interface

- Map IdP groups to PQC Migrate RBAC roles: `viewer`, `operator`, `approver`, `admin` (`core/rbac`)
- Pass actor identity into audit events (`core/audit`)

## Tested in-repo

- Role permission matrix unit tests
- Dashboard role selector (demo principals)

## Not claimed

- A specific vendor SSO connector ships as production-certified
