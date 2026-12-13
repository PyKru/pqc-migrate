# CRI-ENTERPRISE-COMPLETION-01

| Field | Value |
|---|---|
| Mission | Suite green + synthetic Model-B evidence chain (ONE PR) |
| Tracker | CRCR-235 |
| Baseline | `4048b4030b0976786ee9a097c25ba3015dab5dfb` |
| Branch | `cursor/cri-enterprise-completion-01` |
| Posture | **Exit 5 Not Met** · **Exit 6 Not Met** · Met seals hard-false |
| SoftHSM | SoftHSM ≠ hardware |
| CRI-00 | EXTERNAL_HOLD retained (`OWNER_UNKNOWN` · `ACCEPTED_RISK=0`) |
| READY | CONTINUOUS_INGESTION_READY forbidden |

## Shipped (P0)

1. Import-boundary honesty — allowlist `core→capabilities` / `core→discovery` tip-floor edges + known cycles  
2. Honesty-API semantic contract — RI disclaimer retains **display only** + deny CONFIRMED/READY  
3. JWKS AC-JWKS-08d reliability — DECODE_TOO_LARGE semantics + 60s budget  
4. Semgrep-safe gold forbidden-pattern match (no dynamic `RegExp`)  
5. Evidence chain — Model-B `assetId` → CBOM property + XML RT → RI → lab exposure (`promotesToConfirmed:false`)  
6. `test:enterprise-completion-01` + CI job · invent-clean docs  

## Non-claims

Not Exit 5/6 Met · SoftHSM ≠ hardware · orch gap open · not CRI-00 cleared · not org CONFIRMED · invent CLOSED · JWKS P3 STOPPED · never self-merge

## Review

See [REVIEW_MAP.md](./REVIEW_MAP.md).
