# P2 accuracy and intelligence

## Labeled corpus

- Path: `tests/fixtures/discovery-accuracy/v1/`
- Version: **v1**
- Fixture count: 5 labeled cases
- Evaluation: `tests/unit/discovery-engine/accuracy-corpus-v1.test.ts`
- Metrics: precision/recall with explicit TP/FP/FN denominators on this corpus only
- **Not** production accuracy

## Collector improvements in this milestone

- Source partitioned detection + categories
- Certificate signature capture
- Nested dependency manifests
- TLS negotiatedCipher field
- Explainable recommendations via `explainMigrationPriority`

## CBOM

See `cbom-semantic-validation.md` — PK vs signature separation enforced; local structural validate + semantic assertions.

## Migration prioritization

See `migration-prioritization-model.md`.

## Limits

Tiny synthetic corpus; no cloud; no independent CycloneDX tool interoperability proof.
