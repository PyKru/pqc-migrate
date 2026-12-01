/**
 * L-FA1 — ParameterSet ↔ AlgebraicStructure classification consistency.
 *
 * Authoritative fields:
 * - ParameterSet.structureClass, ringDegree, moduleRank, modulusQ, algebraicStructureId
 * - AlgebraicStructure.structureClass, ringDegree, moduleRank, modulusQ, foundationId
 *
 * Rationale: algebraic structure is independent of algorithm family and security
 * assumption. Structured vs unstructured, and ring degree / module rank, are
 * distinct hardness regimes — never silently equated.
 */
import type {
  AlgebraicStructure,
  ClassificationConsistencyOutcome,
  ParameterSet,
  StructureClass,
} from "./types";

const LATTICE_STRUCTURES = new Set<StructureClass>([
  "STRUCTURED_LATTICE",
  "UNSTRUCTURED_LATTICE",
]);

export interface StructureConsistencyResult {
  outcome: ClassificationConsistencyOutcome;
  rationale: string[];
  blocksTrustedConclusions: boolean;
}

function numConflict(
  a: number | undefined,
  b: number | undefined,
  label: string,
  rationale: string[],
): boolean {
  if (a == null || b == null) return false;
  if (a !== b) {
    rationale.push(
      `Contradictory ${label}: ParameterSet=${a} vs AlgebraicStructure=${b}`,
    );
    return true;
  }
  return false;
}

function strConflict(
  a: string | undefined,
  b: string | undefined,
  label: string,
  rationale: string[],
): boolean {
  if (a == null || b == null || a === "" || b === "") return false;
  if (a !== b) {
    rationale.push(
      `Contradictory ${label}: ParameterSet=${a} vs AlgebraicStructure=${b}`,
    );
    return true;
  }
  return false;
}

/**
 * Evaluate consistency between a ParameterSet and an optional AlgebraicStructure.
 * Does not invent mathematical equivalences between distinct families.
 */
export function evaluateStructureConsistency(args: {
  parameterSet?: ParameterSet;
  algebraicStructure?: AlgebraicStructure | null;
  /** When PS references an AS id that is missing from the store. */
  algebraicStructureMissing?: boolean;
}): StructureConsistencyResult {
  const rationale: string[] = [];
  const ps = args.parameterSet;

  if (!ps) {
    return {
      outcome: "INSUFFICIENT_INFORMATION",
      rationale: ["No ParameterSet available for structure consistency check"],
      blocksTrustedConclusions: true,
    };
  }

  if (ps.structureClass === "UNKNOWN") {
    rationale.push(
      "ParameterSet.structureClass=UNKNOWN — classification insufficient",
    );
    return {
      outcome: "INSUFFICIENT_INFORMATION",
      rationale,
      blocksTrustedConclusions: true,
    };
  }

  if (args.algebraicStructureMissing) {
    rationale.push(
      `ParameterSet references AlgebraicStructure ${ps.algebraicStructureId} which is missing from catalog`,
    );
    return {
      outcome: "INSUFFICIENT_INFORMATION",
      rationale,
      blocksTrustedConclusions: true,
    };
  }

  const as = args.algebraicStructure ?? null;

  // Structured lattice without AS binding → insufficient (ENG-07 FA-05)
  if (!as && !ps.algebraicStructureId) {
    if (ps.structureClass === "STRUCTURED_LATTICE") {
      rationale.push(
        "Structured lattice ParameterSet lacks AlgebraicStructure binding — ring degree / module rank discrimination incomplete",
      );
      return {
        outcome: "INSUFFICIENT_INFORMATION",
        rationale,
        blocksTrustedConclusions: true,
      };
    }
    // Unstructured / other without AS can be consistent at PS-only granularity
    rationale.push(
      "No AlgebraicStructure bound; ParameterSet structureClass alone recorded",
    );
    return {
      outcome: "CONSISTENT",
      rationale,
      blocksTrustedConclusions: false,
    };
  }

  if (!as) {
    rationale.push("AlgebraicStructure unresolved");
    return {
      outcome: "INSUFFICIENT_INFORMATION",
      rationale,
      blocksTrustedConclusions: true,
    };
  }

  if (as.structureClass === "UNKNOWN") {
    rationale.push("AlgebraicStructure.structureClass=UNKNOWN");
    return {
      outcome: "INSUFFICIENT_INFORMATION",
      rationale,
      blocksTrustedConclusions: true,
    };
  }

  // Unsupported: lattice PS bound to non-lattice structure class (or vice versa)
  const psLattice = LATTICE_STRUCTURES.has(ps.structureClass);
  const asLattice = LATTICE_STRUCTURES.has(as.structureClass);
  if (psLattice !== asLattice) {
    rationale.push(
      `Unsupported classification pairing: ParameterSet.structureClass=${ps.structureClass} with AlgebraicStructure.structureClass=${as.structureClass}`,
    );
    return {
      outcome: "UNSUPPORTED_CLASSIFICATION",
      rationale,
      blocksTrustedConclusions: true,
    };
  }

  let contradictory = false;
  if (ps.structureClass !== as.structureClass) {
    rationale.push(
      `Contradictory structureClass: ParameterSet=${ps.structureClass} vs AlgebraicStructure=${as.structureClass}`,
    );
    contradictory = true;
  }

  if (numConflict(ps.ringDegree, as.ringDegree, "ringDegree", rationale)) {
    contradictory = true;
  }
  if (numConflict(ps.moduleRank, as.moduleRank, "moduleRank", rationale)) {
    contradictory = true;
  }
  if (strConflict(ps.modulusQ, as.modulusQ, "modulusQ", rationale)) {
    contradictory = true;
  }

  // Structured AS claiming moduleRank while PS says unstructured — already caught by structureClass
  // Composite/mixed: STRUCTURED with both ringDegree and moduleRank present on both sides and agreeing is CONSISTENT
  if (contradictory) {
    return {
      outcome: "CONTRADICTORY",
      rationale,
      blocksTrustedConclusions: true,
    };
  }

  rationale.push(
    `ParameterSet and AlgebraicStructure agree on structureClass=${ps.structureClass}` +
      (ps.ringDegree != null ? `, ringDegree=${ps.ringDegree}` : "") +
      (ps.moduleRank != null ? `, moduleRank=${ps.moduleRank}` : ""),
  );
  return {
    outcome: "CONSISTENT",
    rationale,
    blocksTrustedConclusions: false,
  };
}

/** Outcomes that must not silently support trusted APPLICABLE. */
export function consistencyBlocksTrusted(
  outcome: ClassificationConsistencyOutcome,
): boolean {
  return (
    outcome === "CONTRADICTORY" ||
    outcome === "INSUFFICIENT_INFORMATION" ||
    outcome === "UNSUPPORTED_CLASSIFICATION"
  );
}
