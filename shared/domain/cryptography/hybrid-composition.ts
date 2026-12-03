/**
 * Shared hybrid / classical-component labels (CRI-TRANSFORM-01-B09).
 *
 * Thin composition taxonomy for classical+PQ constructions.
 * Normative (aligned with CRI-04): **hybrid labeling ≠ hybrid security
 * assurance**. Full hybrid-assurance analysis remains in
 * `cri/hybrid-assurance-analysis.ts`. Does not imply mathematical
 * independence, certification, hold reopen, or production cutover.
 */

export const CRI_HYBRID_COMPOSITION_SCHEMA_VERSION =
  "cri-hybrid-composition-1.0.0" as const;

export type HybridComponentRole = "CLASSICAL" | "POST_QUANTUM" | "OTHER";

export type HybridCompositionKind =
  | "classical_only"
  | "pq_only"
  | "hybrid"
  | "unknown";

/** Classical-side quantum exposure label — not a break claim. */
export type ClassicalComponentRisk =
  | "quantum_vulnerable"
  | "classical_strength_unknown"
  | "not_applicable";

export interface HybridComponentRef {
  role: HybridComponentRole;
  /** Display / catalog label only — not a security claim. */
  label: string;
  algorithmId?: string;
  classicalRisk?: ClassicalComponentRisk;
}

export interface HybridCompositionRef {
  schemaVersion: typeof CRI_HYBRID_COMPOSITION_SCHEMA_VERSION;
  id: string;
  kind: HybridCompositionKind;
  components: HybridComponentRef[];
  notes?: string;
}

function requireNonEmpty(value: string, label: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new Error(`${label} is required`);
  return trimmed;
}

export function createHybridComponentRef(input: {
  role: HybridComponentRole;
  label: string;
  algorithmId?: string;
  classicalRisk?: ClassicalComponentRisk;
}): HybridComponentRef {
  const role = input.role;
  const classicalRisk =
    input.classicalRisk ??
    (role === "CLASSICAL"
      ? "quantum_vulnerable"
      : role === "POST_QUANTUM"
        ? "not_applicable"
        : "classical_strength_unknown");
  return {
    role,
    label: requireNonEmpty(input.label, "HybridComponentRef.label"),
    ...(input.algorithmId !== undefined
      ? { algorithmId: input.algorithmId.trim() || undefined }
      : {}),
    classicalRisk,
  };
}

export function inferHybridCompositionKind(
  components: readonly HybridComponentRef[],
): HybridCompositionKind {
  if (components.length === 0) return "unknown";
  const hasClassical = components.some((c) => c.role === "CLASSICAL");
  const hasPq = components.some((c) => c.role === "POST_QUANTUM");
  if (hasClassical && hasPq) return "hybrid";
  if (hasClassical && !hasPq) return "classical_only";
  if (hasPq && !hasClassical) return "pq_only";
  return "unknown";
}

export function createHybridCompositionRef(input: {
  id: string;
  components: HybridComponentRef[];
  kind?: HybridCompositionKind;
  notes?: string;
}): HybridCompositionRef {
  const components = input.components.map((c) => ({ ...c }));
  return {
    schemaVersion: CRI_HYBRID_COMPOSITION_SCHEMA_VERSION,
    id: requireNonEmpty(input.id, "HybridCompositionRef.id"),
    kind: input.kind ?? inferHybridCompositionKind(components),
    components,
    ...(input.notes !== undefined ? { notes: input.notes } : {}),
  };
}

/** CRI-04: labeling a construction hybrid is not hybrid security assurance. */
export function hybridLabelingImpliesAssurance(
  _composition: HybridCompositionRef,
): false {
  return false;
}

/** Distinct component roles do not imply mathematical independence. */
export function hybridComponentsImplyIndependence(
  _composition: HybridCompositionRef,
): false {
  return false;
}

export function hybridCompositionImpliesProductionCutover(
  _composition: HybridCompositionRef,
): false {
  return false;
}
