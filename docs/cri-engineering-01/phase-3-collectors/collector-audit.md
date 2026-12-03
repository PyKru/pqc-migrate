---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-COLLECT-02 — Collector audit

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **3** |
| Slice | **CRI-COLLECT-02** |
| Tip base | `067d684` (+ this slice) |
| Freeze | `CRI_COLLECT_02_COLLECTOR_EXPANSION` |
| Recorded | 2026-12-03T07:35Z (UTC) |

## Existing collectors (Model B)

| id | Path | Observation honesty | Provenance overlay (pre-slice) | Rank for COLLECT-02 |
|---|---|---|---|---|
| `certificates` | `discovery/collectors/certificates.ts` | `DIRECTLY_OBSERVED` X.509 | **Yes** (CRI-COLLECT-01) | Done — preserve |
| `ssh` | `discovery/collectors/ssh.ts` | `PARSED_FROM_CONFIGURATION` | **No** (type `filesystem_ssh` reserved) | **Selected** |
| `source-code` | `discovery/collectors/source-code.ts` | code-scan heuristics | No | Later |
| `dependencies` | `discovery/collectors/dependencies.ts` | lockfile/manifest | No | Later |
| `tls-endpoint` | `discovery/collectors/tls-endpoint.ts` | Authz-gated live probe | No — needs binding design | Deferred (docs-first) |
| `passive-network` | `discovery/collectors/passive-network/` | Synthetic offline | No — large blast radius | **Preserve hard negatives; do not modify** |

## Highest-value selection

**SSH provenance vertical** — recommended next vertical in CRI-COLLECT-01 known-limitations (§ Next-assignment #2): same Option A overlay pattern; weaker observation honesty than certificates (must remain `PARSED_FROM_CONFIGURATION`).

### Rejected this slice

| Candidate | Why not |
|---|---|
| tls-endpoint binding | Would invent probe-transcript policy |
| Passive-network hardening | Separate track; hard negatives preserved |
| Cloud collectors | ADV-DISC-009 permission model required |
| All collectors at once | Mission: **one** vertical |
| Model A merge | ADR 0002 deferred; Phase 4 |

## Constraints preserved

CRI-00 EXTERNAL_HOLD · product Phase 3 / BENCH expansion **NOT_AUTHORIZED** · no secrets · no SoftHSM-as-hardware · no rename · extend COLLECT-01 contracts (not parallel SoT).
