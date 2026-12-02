/**
 * Floors for L-PQC-01 gate maturity — keep in sync with
 * gates/pqc-correctness/fixtures/MANIFEST.json.
 */
export const PQC_KAT_FLOOR = {
  hybridCombinerVectors: 4,
  deterministicKemKats: 3,
  deterministicDsaKats: 3,
  /** All-parameter deterministic KATs + locked hybrid combiner vectors. */
  officialStyleKatCases: 10,
  requiredCrossProviderGateCells: 4,
} as const;
