# Review map — CRI-ENTERPRISE-COMPLETION-01

| Field | Value |
|---|---|
| Baseline SHA | `4048b4030b0976786ee9a097c25ba3015dab5dfb` |
| Branch | `cursor/cri-enterprise-completion-01` |
| Tip SHA | **Authoritative:** Origin PR head / `git rev-parse HEAD` |
| Status | **Awaiting Coordinator IR** (never self-merge) |
| Exit 5 | **Exit 5 Not Met** |
| Exit 6 | **Exit 6 Not Met** |
| SoftHSM | SoftHSM ≠ hardware |
| CRI-00 | EXTERNAL_HOLD · OWNER_UNKNOWN |
| Orch gap | Remains **open** |

## How to review (order)

1. **Honesty first** — Met hard-false; SoftHSM≠hardware; CRI-00 hold; READY forbidden; invent CLOSED; JWKS P3 STOPPED.  
2. **Boundaries** — TX-DEP-007/008 allowlist honesty; unexpectedViolations=[]; residual cycles documented.  
3. **Honesty API** — display-only SoT + deny CONFIRMED/READY locks.  
4. **JWKS** — AC-JWKS-08d DECODE_TOO_LARGE (reliability only).  
5. **Semgrep** — bench gold no dynamic RegExp.  
6. **Evidence chain** — assetId/fingerprint/serial/bom-ref correlation; lab exposure `promotesToConfirmed:false`; ADR 0002 refuse-merge; fail-closed invent.  
7. **DX** — `npm run test:enterprise-completion-01` + diagnose after `npm ci`.  
8. **Diff allowlist** — ∩ NO paths = ∅.  
9. **Merge** — Human UI; Gate E ops BLOCKED_OPERATIONAL; no self-merge.

## Non-claims

Not Exit 5/6 Met · not consumer certified · not EXTERNAL_HOLD closed · not gap closed · SoftHSM ≠ hardware · not org CONFIRMED
