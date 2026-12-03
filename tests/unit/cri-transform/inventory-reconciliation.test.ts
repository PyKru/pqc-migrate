/**
 * CRI-DISCOVERY-02 — dual-inventory reconcile without merge.
 */
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  assertReconcileHonesty,
  createModelAAssetRef,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  reconcileDualInventories,
  refuseCrossModelMerge,
  CRI_INVENTORY_RECONCILE_SCHEMA_VERSION,
} from "../../../shared/domain/assets";
import {
  reconcileDualInventories as fromDiscovery,
  assertReconcileHonesty as honestyFromDiscovery,
} from "../../../capabilities/discovery";
import {
  reconcileDualInventories as fromPqm,
} from "../../../capabilities/pqc_migration/inventory-identity";

describe("CRI-DISCOVERY-02 inventory reconciliation", () => {
  it("seeds shared reconcile module + ADR amendment", () => {
    expect(
      fs.existsSync(
        path.join(
          process.cwd(),
          "shared/domain/assets/inventory-reconciliation.ts",
        ),
      ),
    ).toBe(true);
    const adr = fs.readFileSync("docs/adr/0002-dual-inventory-sot.md", "utf8");
    expect(adr).toMatch(/CRI-DISCOVERY-02/);
    expect(adr).toMatch(/absence ≠ deletion|absence ≠ deletion|unobserved_in_peer_scan/);
  });

  it("is deterministic for identical inputs", () => {
    const a = [
      {
        id: "a-rsa-1",
        sourcePath: "/estate/certs/api.pem",
        algorithm: "RSA",
        assetType: "certificate",
        confidence: "confirmed",
      },
    ];
    const b = [
      {
        assetId: "b-cert-1",
        sourceLocation: "/lab/certs/api.pem",
        algorithm: "RSA",
        assetType: "certificate",
        observationKind: "DIRECTLY_OBSERVED",
      },
    ];
    const r1 = reconcileDualInventories(a, b, {
      generatedAt: "2026-12-03T00:00:00.000Z",
    });
    const r2 = reconcileDualInventories(a, b, {
      generatedAt: "2026-12-03T00:00:00.000Z",
    });
    expect(r1.inputDigest).toBe(r2.inputDigest);
    expect(r1.correspondences).toEqual(r2.correspondences);
    expect(r1.schemaVersion).toBe(CRI_INVENTORY_RECONCILE_SCHEMA_VERSION);
    expect(r1.mergesDualInventory).toBe(false);
  });

  it("emits candidate correspondence without asserting equivalence or confirmation", () => {
    const report = reconcileDualInventories(
      [
        {
          id: "estate-ssh-1",
          sourcePath: "/estate/ssh/host_rsa.pub",
          algorithm: "RSA",
          confidence: "confirmed",
        },
      ],
      [
        {
          assetId: "collector-ssh-1",
          sourceLocation: "/lab/ssh/host_rsa.pub",
          algorithm: "RSA",
          observationKind: "PARSED_FROM_CONFIGURATION",
        },
      ],
      { generatedAt: "2026-12-03T00:00:00.000Z" },
    );
    assertReconcileHonesty(report);
    expect(report.correspondences).toHaveLength(1);
    const c = report.correspondences[0]!;
    expect(c.strength).toBe("candidate");
    expect(c.crossModelEquivalence).toBe("not_asserted");
    expect(c.confirmationStatus).toBe("not_confirmed");
    expect(c.reasons.some((r) => r.includes("confidence-confirmed"))).toBe(
      true,
    );
    expect(inventoryAssetIdsEqual(c.modelA, c.modelB)).toBe(false);
    expect(report.onlyInModelA).toHaveLength(0);
    expect(report.onlyInModelB).toHaveLength(0);
  });

  it("absence in peer scan ≠ deletion", () => {
    const report = reconcileDualInventories(
      [
        {
          id: "only-a",
          sourcePath: "/estate/only-a.pem",
          algorithm: "RSA",
        },
      ],
      [
        {
          assetId: "only-b",
          sourceLocation: "/lab/only-b.crt",
          algorithm: "Ed25519",
        },
      ],
      { generatedAt: "2026-12-03T00:00:00.000Z" },
    );
    assertReconcileHonesty(report);
    expect(report.correspondences).toHaveLength(0);
    expect(report.onlyInModelA).toHaveLength(1);
    expect(report.onlyInModelB).toHaveLength(1);
    expect(report.onlyInModelA[0]!.peerPresence).toBe(
      "unobserved_in_peer_scan",
    );
    expect(report.onlyInModelA[0]!.deletionAsserted).toBe(false);
    expect(report.onlyInModelB[0]!.deletionAsserted).toBe(false);
    expect(
      report.onlyInModelA[0]!.reasons.some((r) =>
        r.includes("absence-does-not-assert-deletion"),
      ),
    ).toBe(true);
  });

  it("same-string ids across models are rejected and refuseCrossModelMerge still throws", () => {
    const report = reconcileDualInventories(
      [{ id: "shared-id", sourcePath: "/a/x", algorithm: "RSA" }],
      [{ assetId: "shared-id", sourceLocation: "/b/y", algorithm: "RSA" }],
      { generatedAt: "2026-12-03T00:00:00.000Z" },
    );
    assertReconcileHonesty(report);
    expect(
      report.conflicts.some((c) => c.kind === "same_string_id_cross_model"),
    ).toBe(true);
    expect(
      report.conflicts.some((c) => c.kind === "attempted_merge_refused"),
    ).toBe(true);
    expect(
      report.correspondences.some(
        (c) =>
          c.strength === "rejected" &&
          c.crossModelEquivalence === "not_asserted",
      ),
    ).toBe(true);
    // Presence: same-string reject does not count as peer observation.
    expect(report.onlyInModelA).toHaveLength(1);
    expect(report.onlyInModelB).toHaveLength(1);
    expect(() =>
      refuseCrossModelMerge(
        createModelAAssetRef("shared-id"),
        createModelBAssetRef("shared-id"),
      ),
    ).toThrow(/ADR 0002/);
  });

  it("does not expose a merged assets SoT on the report", () => {
    const report = reconcileDualInventories([], [], {
      generatedAt: "2026-12-03T00:00:00.000Z",
    });
    expect(report.mergesDualInventory).toBe(false);
    expect(
      Object.prototype.hasOwnProperty.call(report, "assets"),
    ).toBe(false);
    assertReconcileHonesty(report);
  });

  it("façades re-export the same reconcile function identity", () => {
    expect(fromDiscovery).toBe(reconcileDualInventories);
    expect(fromPqm).toBe(reconcileDualInventories);
    expect(honestyFromDiscovery).toBe(assertReconcileHonesty);
  });
});
