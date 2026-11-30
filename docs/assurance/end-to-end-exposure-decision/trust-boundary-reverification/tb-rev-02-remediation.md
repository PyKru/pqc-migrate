# TB-REV-02 Remediation — Passive provenance stripping

**Status:** Remediated in implementation (independent reverification pending)  
**Package version:** `0.1.0`  
**Track:** Trust-boundary bypass closure (does not rewrite historical READY_AFTER_REMEDIATION verdict)

## Root cause

The integrity gate keyed primarily on stripable asset labels (`discoverySources` starting with `passive-network`, `collectorId === "passive-network"`). An attacker who rewrote those markers (or replaced them with active/direct labels) could skip the integrity requirement while retaining a telemetry-class inventory match (`PARSED_FROM_TELEMETRY`), yielding decisive CONFIRMED without re-verification.

## Implementation

1. **`requiresArtifactIntegrity(asset, matchesForAsset)`** (`intelligence/evidence-trust.ts`):
   - Requires integrity when any match has `observationKind === "PARSED_FROM_TELEMETRY"` or a passive matching rule — even if asset markers were stripped.
   - Still recognizes asset/evidence telemetry signals (`passive-network` sources, `PARSED_FROM_TELEMETRY` on evidence, tls-handshake methods).
2. **`integritySourcePaths`**: Collects `sourceReference` paths for verification when the match class requires integrity, resisting partial evidence stripping.
3. Passive discovery remains valid input; its evidentiary class is preserved, not rejected wholesale.

## Semantic discipline preserved

| Kind | Treatment |
|---|---|
| `PARSED_FROM_TELEMETRY` | Integrity required for decisive states |
| `DIRECTLY_OBSERVED` | Not upgraded from stripped telemetry when match still says telemetry |
| `UNKNOWN` / missing markers without telemetry match | Does not invent passive trust; also does not silently become “active strong” |

## Properties closed

| # | Property | Mechanism |
|---|---|---|
| 1–5 | Origin established / used authoritatively | Match + evidence class, not caller rewrite of labels |
| 6–8 | Strip / substitute / missing cannot upgrade | Gate still fires; UNKNOWN without INTACT re-hash |
| 9–12 | Association / multi-origin / legacy uncertainty | Match observationKind survives serialization; UNKNOWN retains uncertainty |

## Adversarial tests

- Marker strip, active-label forge, observationKind clear, JSON round-trip strip (`tb-rev-bypass-closure.test.ts`)
- Independent probe REV-INT-05

## Limitations

- If both asset markers and match `observationKind` are attacker-controlled at assessment construction time, the caller is already inside the assessor trust boundary. Inventory matches produced by the engine retain telemetry class from discovery.
- NAT/LB same-SNI backend merge (TB-REV-04 Medium) is out of this remediation’s scope.
- Dedup/CBOM multi-sensor provenance richness remains bounded by existing correlate/CBOM fields; this fix prevents trust upgrade via strip, not a new provenance product.

## Historical note

Independent review finding TB-REV-02 in `findings.md` remains the discovery record.
