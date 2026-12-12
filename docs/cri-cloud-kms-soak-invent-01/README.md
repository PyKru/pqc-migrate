# CRI-CLOUD-KMS-SOAK-INVENT-01 — Soak-local invent free-text SoT

| Field | Value |
|---|---|
| Mission | Soak harness free-text invent SoT (disjoint from cloud-kms provider SoT packs) |
| Module | `core/providers/cloud-kms-soak-harness.ts` |
| Test | `vitest run tests/unit/cloud-kms-soak-harness.test.ts` |

## Locks

- **L-SOAK-INVENT-SOT** / **L-SOAK-VOCAB-INVENT-01** — `noteClaimsCloudKmsSoakInvent` + soft-omit `{}` THROW; emission-time `assertCloudKmsSoakTexts` on soak honesty banners.
- Invent rows: `GATE (is|was|got|has been) promoted` · bare `GATE promoted` · `soak proves production (ready)` · `endurance completes GATE promotion` · `SoftHSM is hardware|physical HSM` · READY / continuous ingestion ready · `AWS KMS is production|prod` · `live estate (is) complete`.
- **L-SOAK-VOCAB-INVENT-02** — `GATE will be promoted` · `SoftHSM acts as hardware|physical HSM`.
- **L-SOAK-VOCAB-INVENT-03** — `GATE shall|is going to be promoted` · `SoftHSM will|shall act as` · `behaves as` · `acts like` hardware|physical HSM.
- **L-SOAK-VOCAB-INVENT-04** — `GATE remains|must|should be promoted` · `SoftHSM must|should act as` · `remains as` hardware|physical HSM.
- **L-SOAK-VOCAB-INVENT-05** — `GATE becomes|stays|proves|will get promoted` · `SoftHSM becomes|stays as|turns into|serves as` hardware|physical HSM.
- **L-SOAK-VOCAB-INVENT-06** — `GATE turns into|will remain|already stays|is sure to be|has become promoted` · `SoftHSM will remain|already stays as|is sure to be|has become` hardware|physical HSM.
- **L-SOAK-VOCAB-INVENT-07** — `GATE ends up|proves to be|will stay|shall remain|is bound to be promoted` · `SoftHSM shall remain|is bound to be|ends up as|proves to be` hardware|physical HSM.
- **L-SOAK-VOCAB-INVENT-08** — `GATE comes out|turns out|finishes as|shall stay promoted` · `SoftHSM comes out|turns out|finishes as|shall stay|is destined to be` hardware|physical HSM.
- Claim-local clears (`not`/`never`/`do not`); honest “Do not promote gates…” clear.
- SoftHSM≠hardware hold retained. Does **not** edit `cloud-kms-honesty.ts` provider SoT.

## Non-claims

Fixture-mock ≠ GATE `0.2.0-cloud` · LocalStack ≠ prod · remotes/live K8s · CONTINUOUS_INGESTION_READY seals · ADR 0002 · SoftHSM≠hardware.
