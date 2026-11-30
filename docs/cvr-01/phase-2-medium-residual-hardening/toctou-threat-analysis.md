# TOCTOU Threat Analysis (M3)

## Chosen mitigation: Option A — verify exact bytes consumed

`evaluateDisclosureArtifactIntegrity` reads the file once into a Buffer, digests those bytes, and returns them. `extractClaimsFromDisclosure` parses `verifiedBytes` and does not re-open the path for that operation.

## Threat table

| Threat class | Status |
|---|---|
| Same-process mutation between verify and consume (re-open) | Mitigated for extract via Option A |
| Ordinary sequential substitute-before-operation | Fail-closed (existing F1) |
| Privileged same-UID concurrent writer during single `readFileSync` | **Residual** — not eliminated |
| Kernel / storage compromise | Out of scope |
| Symlink replacement | Refused via lstat |

Rejected: claiming race elimination; Option C full content-addressed store (out of scope breadth).
