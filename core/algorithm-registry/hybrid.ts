/**
 * Capability binding: algorithm-registry → shared hybrid composition labels
 * (CRI-TRANSFORM-01-B11). Labeling ≠ CRI-04 hybrid assurance.
 */
import {
  createHybridComponentRef,
  createHybridCompositionRef,
  hybridLabelingImpliesAssurance,
  type HybridCompositionRef,
} from "../../shared/domain/cryptography/hybrid-composition";

/** Known hybrid algorithm ids in ALGORITHM_REGISTRY mapped to composition refs. */
export function hybridCompositionForAlgorithm(
  algorithmId: string,
): HybridCompositionRef | undefined {
  const id = algorithmId.trim();
  if (id === "X25519+ML-KEM-768") {
    const composition = createHybridCompositionRef({
      id,
      components: [
        createHybridComponentRef({
          role: "CLASSICAL",
          label: "X25519",
          algorithmId: "X25519",
        }),
        createHybridComponentRef({
          role: "POST_QUANTUM",
          label: "ML-KEM-768",
          algorithmId: "ML-KEM-768",
        }),
      ],
      notes:
        "Registry hybrid KEM; HKDF combiner guidance — not hybrid assurance proof.",
    });
    if (hybridLabelingImpliesAssurance(composition)) {
      throw new Error("unreachable: hybrid labeling must not imply assurance");
    }
    return composition;
  }
  return undefined;
}
