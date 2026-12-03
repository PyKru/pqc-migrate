/**
 * Shared parameter-identity contract (CRI-TRANSFORM-01-B03).
 *
 * Thin, capability-agnostic references for algorithm / parameter-set identity.
 * Full research records remain owned by `cri/types.ts` (CRI-RI SoT).
 * This module must not silently equate a generic algorithm name with a
 * specific parameter set, security strength, or applicability verdict.
 */

export const CRI_PARAMETER_IDENTITY_SCHEMA_VERSION =
  "cri-parameter-identity-1.0.0" as const;

/** Opaque stable id; never treat display names as sufficient identity. */
export type AlgorithmFamilyRef = {
  kind: "algorithm_family";
  id: string;
};

export type AlgorithmRef = {
  kind: "algorithm";
  id: string;
  /** Optional family binding when known; absence ≠ unknown family forever. */
  algorithmFamilyId?: string;
};

/**
 * Parameter-set identity is distinct from algorithm identity.
 * Consumers must not collapse `publishedName` into cryptographic strength.
 */
export type ParameterSetRef = {
  kind: "parameter_set";
  id: string;
  algorithmId?: string;
  algorithmFamilyId?: string;
  /** Display / catalog name only — not a security claim. */
  publishedName?: string;
};

export type ParameterIdentityRef =
  | AlgorithmFamilyRef
  | AlgorithmRef
  | ParameterSetRef;

export interface ParameterIdentityBundle {
  schemaVersion: typeof CRI_PARAMETER_IDENTITY_SCHEMA_VERSION;
  /** Explicit pairing: algorithm without parameter set is incomplete for applicability. */
  algorithm?: AlgorithmRef;
  parameterSet?: ParameterSetRef;
  algorithmFamily?: AlgorithmFamilyRef;
}

function requireId(id: string, label: string): string {
  const trimmed = id.trim();
  if (!trimmed) throw new Error(`${label} id is required`);
  return trimmed;
}

export function createAlgorithmFamilyRef(id: string): AlgorithmFamilyRef {
  return { kind: "algorithm_family", id: requireId(id, "AlgorithmFamily") };
}

export function createAlgorithmRef(input: {
  id: string;
  algorithmFamilyId?: string;
}): AlgorithmRef {
  return {
    kind: "algorithm",
    id: requireId(input.id, "Algorithm"),
    algorithmFamilyId: input.algorithmFamilyId?.trim() || undefined,
  };
}

export function createParameterSetRef(input: {
  id: string;
  algorithmId?: string;
  algorithmFamilyId?: string;
  publishedName?: string;
}): ParameterSetRef {
  return {
    kind: "parameter_set",
    id: requireId(input.id, "ParameterSet"),
    algorithmId: input.algorithmId?.trim() || undefined,
    algorithmFamilyId: input.algorithmFamilyId?.trim() || undefined,
    publishedName: input.publishedName?.trim() || undefined,
  };
}

export function createParameterIdentityBundle(input: {
  algorithm?: { id: string; algorithmFamilyId?: string };
  parameterSet?: {
    id: string;
    algorithmId?: string;
    algorithmFamilyId?: string;
    publishedName?: string;
  };
  algorithmFamily?: { id: string };
}): ParameterIdentityBundle {
  if (!input.algorithm && !input.parameterSet && !input.algorithmFamily) {
    throw new Error("ParameterIdentityBundle requires at least one ref");
  }
  return {
    schemaVersion: CRI_PARAMETER_IDENTITY_SCHEMA_VERSION,
    algorithm: input.algorithm ? createAlgorithmRef(input.algorithm) : undefined,
    parameterSet: input.parameterSet
      ? createParameterSetRef(input.parameterSet)
      : undefined,
    algorithmFamily: input.algorithmFamily
      ? createAlgorithmFamilyRef(input.algorithmFamily.id)
      : undefined,
  };
}

/**
 * Applicability / strength assessment requires a parameter set, not only an
 * algorithm name. This helper encodes that honesty rule for callers.
 */
export function hasParameterSetBinding(
  bundle: ParameterIdentityBundle,
): boolean {
  return Boolean(bundle.parameterSet?.id);
}
