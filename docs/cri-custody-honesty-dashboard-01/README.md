# CRI-CUSTODY-HONESTY-DASHBOARD-01 — R10 custody panel invent

| Field | Value |
|---|---|
| Mission | Map custody HTTP surface into Control Center; fail-closed invent |
| Module | `src/lib/custody-honesty-dashboard.ts` |
| Test | `npm run test:custody-honesty-dashboard` |

## Invent

- Provider SoTs (SoftHSM / sealed / cloud-kms) remain delegated — SoftHSM≠hardware hold unchanged.
- **L-CUSTODY-PANEL-VOCAB-INVENT-01** — panel-local invent: `GATE is|has been promoted` · `auto-replaces production certificates` · `production cert(s) auto-replaced` · `hardware cloud release ready`; claim-local clears.
- **L-CUSTODY-PANEL-VOCAB-INVENT-02** — `GATE was|got promoted` · `auto replace production certificates` · `hardware-cloud release (is) ready`; claim-local clears.
- **L-CUSTODY-PANEL-VOCAB-INVENT-03** — `GATE has got promoted` invent+THROW; claim-local clears.
- **L-CUSTODY-PANEL-VOCAB-INVENT-04** — `GATE will be promoted` invent+THROW; claim-local clears.
- **L-CUSTODY-PANEL-VOCAB-INVENT-05** — `GATE shall|is going to be promoted` · `GATE remains promoted`.
- **L-CUSTODY-PANEL-VOCAB-INVENT-06** — `GATE becomes|stays|proves promoted` · `GATE must get promoted`.
- **L-CUSTODY-PANEL-VOCAB-INVENT-07** — `GATE turns into|will remain|is sure to be|already stays|has become promoted`.
- **L-CUSTODY-PANEL-VOCAB-INVENT-08** — `GATE ends up|proves to be|will stay|shall remain|is bound to be promoted`.
- **L-CUSTODY-PANEL-VOCAB-INVENT-09** — `GATE comes out|turns out|finishes as|shall stay|is destined to be promoted`.
