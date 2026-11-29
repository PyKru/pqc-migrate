# Language SDKs

Thin clients for the PQC Migrate HTTP API. Applications should call these adapters rather than embedding crypto providers directly.

| SDK | Path | Notes |
|-----|------|-------|
| TypeScript | `integrations/typescript` | Native fetch client |
| Python | `integrations/python` | `urllib` stdlib client |
| Go | `integrations/go` | `net/http` client |
| Java | `integrations/java` | `HttpClient` (Java 11+) |
| .NET | `integrations/dotnet` | `HttpClient` |

All SDKs share the same endpoint contracts (`/api/status`, `/api/encrypt`, `/api/decrypt`, `/api/migrate`, `/api/report`).
