/**
 * CRI-DISCOVERY-02 — Dual-inventory reconciliation **without** merge.
 *
 * Consumes Model A + Model B *projections* (opaque refs + heuristic hints) and
 * emits a deterministic correspondence / presence report.
 *
 * Hard locks (ADR 0002 + Phase 4 honesty):
 * - Do **not** merge inventories or invent a third asset SoT.
 * - `crossModelEquivalence` stays `"not_asserted"` on every correspondence.
 * - Peer absence is `"unobserved_in_peer_scan"` — **never** deletion.
 * - Correspondence / discovery ≠ exposure confirmation (`confirmationStatus`
 *   is always `"not_confirmed"`).
 * - Same-string ids across models are never treated as equal.
 */

import { createHash } from "node:crypto";
import {
  createModelAAssetRef,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  refuseCrossModelMerge,
  type InventoryAssetRef,
} from "./inventory-identity";

export const CRI_INVENTORY_RECONCILE_SCHEMA_VERSION =
  "cri-inventory-reconcile-1.0.0" as const;

export const CRI_INVENTORY_RECONCILER_VERSION = "0.1.0" as const;

/**
 * Presence relative to the peer inventory scan.
 * Absence from a peer scan must never be encoded as deletion.
 */
export type PeerPresence = "unobserved_in_peer_scan";

/** Correspondence strength — never asserts cross-model identity. */
export type CorrespondenceStrength =
  | "candidate"
  | "rejected"
  | "insufficient";

/**
 * Confirmation of cross-model sameness / exposure.
 * Always `not_confirmed` — discovered ≠ confirmed (INV-CUST / exposure remain
 * the CONFIRMED gates on Model B; Model A `confidence: "confirmed"` does not
 * authorize cross-model confirmation here).
 */
export type CorrespondenceConfirmation = "not_confirmed";

/** Duck-typed Model A row for reconcile input (no import of estate types). */
export interface ModelAReconcileInput {
  id: string;
  sourcePath: string;
  algorithm: string;
  assetType?: string;
  /** Model A ConfidenceLevel — informational only; never upgrades confirmation. */
  confidence?: string;
}

/** Duck-typed Model B row for reconcile input (no import of CBOM types). */
export interface ModelBReconcileInput {
  assetId: string;
  sourceLocation?: string;
  algorithm?: string;
  assetType?: string;
  /** ObservationKind — informational only; never upgrades confirmation. */
  observationKind?: string;
}

export interface CrossModelCorrespondence {
  modelA: InventoryAssetRef;
  modelB: InventoryAssetRef;
  strength: CorrespondenceStrength;
  reasons: string[];
  crossModelEquivalence: "not_asserted";
  confirmationStatus: CorrespondenceConfirmation;
}

export interface InventoryPresenceRow {
  ref: InventoryAssetRef;
  peerPresence: PeerPresence;
  /** Hard-locked false — absence ≠ deletion. */
  deletionAsserted: false;
  reasons: string[];
}

export interface InventoryReconcileConflict {
  kind:
    | "same_string_id_cross_model"
    | "heuristic_algorithm_mismatch"
    | "attempted_merge_refused";
  modelA?: InventoryAssetRef;
  modelB?: InventoryAssetRef;
  detail: string;
}

export interface InventoryReconcileReport {
  schemaVersion: typeof CRI_INVENTORY_RECONCILE_SCHEMA_VERSION;
  reconcilerVersion: typeof CRI_INVENTORY_RECONCILER_VERSION;
  generatedAt: string;
  inputDigest: string;
  modelARefs: InventoryAssetRef[];
  modelBRefs: InventoryAssetRef[];
  correspondences: CrossModelCorrespondence[];
  onlyInModelA: InventoryPresenceRow[];
  onlyInModelB: InventoryPresenceRow[];
  conflicts: InventoryReconcileConflict[];
  /** Hard-locked — this report is never a merged inventory SoT. */
  mergesDualInventory: false;
  notes: string[];
}

export interface ReconcileDualInventoriesOptions {
  /** Injected for deterministic fixtures; defaults to ISO now. */
  generatedAt?: string;
}

function normalizePathHint(p: string | undefined): string | undefined {
  if (!p) return undefined;
  const trimmed = p.trim().replace(/\\/g, "/");
  if (!trimmed) return undefined;
  // Compare on basename + trailing path segments; keep case for display elsewhere.
  return trimmed.toLowerCase();
}

function normalizeAlgorithmHint(a: string | undefined): string | undefined {
  if (!a) return undefined;
  const t = a.trim().toLowerCase();
  if (!t) return undefined;
  // Light alias folding for candidate matching only — not identity.
  if (t === "rsa-oaep" || t.startsWith("rsa")) return "rsa";
  if (t.includes("ed25519")) return "ed25519";
  if (t.includes("ecdsa") || t.startsWith("ec-")) return "ecdsa";
  return t;
}

function pathOverlap(a: string | undefined, b: string | undefined): boolean {
  if (!a || !b) return false;
  if (a === b) return true;
  // Basename equality as weak candidate signal.
  const baseA = a.split("/").pop() ?? a;
  const baseB = b.split("/").pop() ?? b;
  return baseA.length > 0 && baseA === baseB;
}

function compareRefs(a: InventoryAssetRef, b: InventoryAssetRef): number {
  if (a.model !== b.model) return a.model < b.model ? -1 : 1;
  return a.assetId < b.assetId ? -1 : a.assetId > b.assetId ? 1 : 0;
}

function canonicalInputDigest(
  modelA: ModelAReconcileInput[],
  modelB: ModelBReconcileInput[],
): string {
  const a = [...modelA]
    .map((r) => ({
      id: r.id.trim(),
      sourcePath: r.sourcePath.trim(),
      algorithm: r.algorithm.trim(),
      assetType: r.assetType?.trim() ?? "",
      confidence: r.confidence?.trim() ?? "",
    }))
    .sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0));
  const b = [...modelB]
    .map((r) => ({
      assetId: r.assetId.trim(),
      sourceLocation: r.sourceLocation?.trim() ?? "",
      algorithm: r.algorithm?.trim() ?? "",
      assetType: r.assetType?.trim() ?? "",
      observationKind: r.observationKind?.trim() ?? "",
    }))
    .sort((x, y) =>
      x.assetId < y.assetId ? -1 : x.assetId > y.assetId ? 1 : 0,
    );
  return createHash("sha256")
    .update(JSON.stringify({ a, b }))
    .digest("hex");
}

/**
 * Deterministic dual-inventory reconciliation.
 * Never mutates inputs; never returns a merged asset SoT; never asserts deletion.
 */
export function reconcileDualInventories(
  modelA: readonly ModelAReconcileInput[],
  modelB: readonly ModelBReconcileInput[],
  options?: ReconcileDualInventoriesOptions,
): InventoryReconcileReport {
  const generatedAt = options?.generatedAt ?? new Date().toISOString();
  const inputDigest = canonicalInputDigest([...modelA], [...modelB]);

  const modelARefs = modelA
    .map((r) => createModelAAssetRef(r.id))
    .sort(compareRefs);
  const modelBRefs = modelB
    .map((r) => createModelBAssetRef(r.assetId))
    .sort(compareRefs);

  const conflicts: InventoryReconcileConflict[] = [];
  const correspondences: CrossModelCorrespondence[] = [];
  const matchedA = new Set<string>();
  const matchedB = new Set<string>();

  // Same-string-id across models → conflict + refuse (never equate).
  for (const a of modelA) {
    for (const b of modelB) {
      if (a.id.trim() === b.assetId.trim()) {
        const refA = createModelAAssetRef(a.id);
        const refB = createModelBAssetRef(b.assetId);
        conflicts.push({
          kind: "same_string_id_cross_model",
          modelA: refA,
          modelB: refB,
          detail:
            "Identical assetId strings across Model A and Model B are not equal (ADR 0002); inventoryAssetIdsEqual remains false.",
        });
        // Prove refuse still hard-fails if a caller tried to merge these refs.
        try {
          refuseCrossModelMerge(refA, refB);
        } catch (err) {
          conflicts.push({
            kind: "attempted_merge_refused",
            modelA: refA,
            modelB: refB,
            detail: err instanceof Error ? err.message : String(err),
          });
        }
        // Still allow a rejected correspondence so the pair is auditable.
        correspondences.push({
          modelA: refA,
          modelB: refB,
          strength: "rejected",
          reasons: [
            "same-string-id-across-models-does-not-imply-equivalence",
            "crossModelEquivalence=not_asserted",
          ],
          crossModelEquivalence: "not_asserted",
          confirmationStatus: "not_confirmed",
        });
        // Do not mark as matched — they remain peer-unobserved for presence.
      }
    }
  }

  // Heuristic candidate matching: path overlap + algorithm family hint.
  for (const a of modelA) {
    const pathA = normalizePathHint(a.sourcePath);
    const algA = normalizeAlgorithmHint(a.algorithm);
    const refA = createModelAAssetRef(a.id);

    for (const b of modelB) {
      const pathB = normalizePathHint(b.sourceLocation);
      const algB = normalizeAlgorithmHint(b.algorithm);
      const refB = createModelBAssetRef(b.assetId);

      // Skip pairs already recorded as same-string-id rejects.
      if (a.id.trim() === b.assetId.trim()) continue;

      const pathsOverlap = pathOverlap(pathA, pathB);
      if (!pathsOverlap) continue;

      const reasons: string[] = ["location-hint-overlap"];
      let strength: CorrespondenceStrength = "insufficient";

      if (algA && algB && algA === algB) {
        strength = "candidate";
        reasons.push("algorithm-hint-match");
      } else if (algA && algB && algA !== algB) {
        strength = "rejected";
        reasons.push("algorithm-hint-mismatch");
        conflicts.push({
          kind: "heuristic_algorithm_mismatch",
          modelA: refA,
          modelB: refB,
          detail: `Model A algorithm hint "${a.algorithm}" vs Model B "${b.algorithm ?? ""}" under overlapping location hints`,
        });
      } else {
        reasons.push("algorithm-hint-incomplete");
      }

      // Model A confidence / Model B observation never upgrade confirmation.
      if (a.confidence === "confirmed") {
        reasons.push(
          "model-a-confidence-confirmed-does-not-authorize-cross-model-confirmation",
        );
      }
      if (b.observationKind) {
        reasons.push(
          `model-b-observationKind=${b.observationKind}-does-not-authorize-cross-model-confirmation`,
        );
      }

      correspondences.push({
        modelA: refA,
        modelB: refB,
        strength,
        reasons,
        crossModelEquivalence: "not_asserted",
        confirmationStatus: "not_confirmed",
      });

      // Any location-linked pair counts as peer-observed for presence
      // accounting — strength still never asserts equivalence or confirmation.
      matchedA.add(refA.assetId);
      matchedB.add(refB.assetId);

      // Defensive: same-model equality helpers must never true across models.
      if (inventoryAssetIdsEqual(refA, refB)) {
        throw new Error(
          "invariant violated: inventoryAssetIdsEqual true across models",
        );
      }
    }
  }

  correspondences.sort((x, y) => {
    const c = compareRefs(x.modelA, y.modelA);
    if (c !== 0) return c;
    return compareRefs(x.modelB, y.modelB);
  });

  const onlyInModelA: InventoryPresenceRow[] = modelARefs
    .filter((r) => !matchedA.has(r.assetId))
    .map((ref) => ({
      ref,
      peerPresence: "unobserved_in_peer_scan" as const,
      deletionAsserted: false as const,
      reasons: [
        "not-observed-in-model-b-scan",
        "absence-does-not-assert-deletion",
      ],
    }));

  const onlyInModelB: InventoryPresenceRow[] = modelBRefs
    .filter((r) => !matchedB.has(r.assetId))
    .map((ref) => ({
      ref,
      peerPresence: "unobserved_in_peer_scan" as const,
      deletionAsserted: false as const,
      reasons: [
        "not-observed-in-model-a-scan",
        "absence-does-not-assert-deletion",
      ],
    }));

  return {
    schemaVersion: CRI_INVENTORY_RECONCILE_SCHEMA_VERSION,
    reconcilerVersion: CRI_INVENTORY_RECONCILER_VERSION,
    generatedAt,
    inputDigest,
    modelARefs,
    modelBRefs,
    correspondences,
    onlyInModelA,
    onlyInModelB,
    conflicts,
    mergesDualInventory: false,
    notes: [
      "CRI-DISCOVERY-02 dual-inventory reconcile report — not a merged asset SoT",
      "crossModelEquivalence remains not_asserted on all correspondences",
      "peer absence is unobserved_in_peer_scan; deletionAsserted is always false",
      "confirmationStatus is always not_confirmed (discovered ≠ confirmed)",
      "INV-CUST / exposure gates remain authoritative for Model B CONFIRMED states",
    ],
  };
}

/** True when a report never asserts merge, deletion, or cross-model confirmation. */
export function assertReconcileHonesty(report: InventoryReconcileReport): void {
  if (report.mergesDualInventory !== false) {
    throw new Error("reconcile report must set mergesDualInventory=false");
  }
  if ("assets" in (report as object)) {
    throw new Error("reconcile report must not carry a merged assets SoT");
  }
  for (const c of report.correspondences) {
    if (c.crossModelEquivalence !== "not_asserted") {
      throw new Error("correspondence must keep crossModelEquivalence=not_asserted");
    }
    if (c.confirmationStatus !== "not_confirmed") {
      throw new Error("correspondence must keep confirmationStatus=not_confirmed");
    }
  }
  for (const row of [...report.onlyInModelA, ...report.onlyInModelB]) {
    if (row.deletionAsserted !== false) {
      throw new Error("presence row must not assert deletion");
    }
    if (row.peerPresence !== "unobserved_in_peer_scan") {
      throw new Error("peer absence must be unobserved_in_peer_scan");
    }
  }
}
