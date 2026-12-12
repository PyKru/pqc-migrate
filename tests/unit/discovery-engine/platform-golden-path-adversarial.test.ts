/**
 * CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 — adversarial identity / trust tests.
 */
import { describe, expect, it } from "vitest";
import {
  projectDiscoveryInventoryForPlanning,
  assertPlanningProjectionHonesty,
  assertDiscoveryPlanTexts,
  noteClaimsDiscoveryPlanInvent,
  createModelAAssetRef,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  refuseCrossModelMerge,
  reconcileDualInventories,
} from "../../../discovery";
import { computeAssetId } from "../../../capabilities/discovery/identity";

describe("golden-path adversarial identity", () => {
  it("deduplicates equivalent observations under one assetId without silent field overwrite", () => {
    const id = computeAssetId({
      assetType: "certificate",
      fingerprintSha256: "aa".repeat(32),
      environment: "lab",
    });
    const projection = projectDiscoveryInventoryForPlanning(
      [
        {
          assetId: id,
          assetType: "certificate",
          algorithm: "RSA-2048",
          fingerprintSha256: "aa".repeat(32),
          sourceLocation: "/lab/a.crt",
          observationKind: "DIRECTLY_OBSERVED",
          discoverySources: ["certificates"],
          observationIds: ["obs-1"],
          migrationPriority: 80,
        },
        {
          assetId: id,
          assetType: "certificate",
          algorithm: "RSA-2048",
          fingerprintSha256: "aa".repeat(32),
          sourceLocation: "/lab/a.crt",
          observationKind: "PARSED_FROM_CONFIGURATION",
          discoverySources: ["apache-tls"],
          observationIds: ["obs-2"],
          migrationPriority: 80,
        },
      ],
      { rootPath: "/lab", scannedAt: "2026-12-11T00:00:00.000Z" },
    );
    // Duplicate assetId rows collapse to one planning dependency (first-wins).
    expect(projection.discovery.dependencies).toHaveLength(1);
    expect(projection.discovery.dependencies[0]!.id).toBe(id);
    expect(projection.correlations).toHaveLength(1);
    expect(projection.correlations[0]!.observationKind).toBe(
      "DIRECTLY_OBSERVED",
    );
    expect(projection.discovery.dependencies[0]!.compatibilityNotes).toMatch(
      /observationKind=DIRECTLY_OBSERVED/,
    );
    expect(
      projection.discovery.dependencies.every(
        (d) => d.confidence !== ("confirmed" as never),
      ),
    ).toBe(true);
    assertPlanningProjectionHonesty(projection);
  });

  it("keeps two distinct assets with similar names separate", () => {
    const a = computeAssetId({
      assetType: "tls-endpoint",
      endpoint: "api.example.lab:443",
      environment: "lab",
    });
    const b = computeAssetId({
      assetType: "tls-endpoint",
      endpoint: "api.example.lab:8443",
      environment: "lab",
    });
    expect(a).not.toBe(b);
    const projection = projectDiscoveryInventoryForPlanning(
      [
        {
          assetId: a,
          assetType: "tls-endpoint",
          endpoint: "api.example.lab:443",
          algorithm: "RSA",
          observationKind: "DIRECTLY_OBSERVED",
          discoverySources: ["tls-endpoint"],
          observationIds: ["e1"],
          roles: ["tls"],
        },
        {
          assetId: b,
          assetType: "tls-endpoint",
          endpoint: "api.example.lab:8443",
          algorithm: "RSA",
          observationKind: "DIRECTLY_OBSERVED",
          discoverySources: ["tls-endpoint"],
          observationIds: ["e2"],
          roles: ["tls"],
        },
      ],
      { rootPath: "/lab", scannedAt: "2026-12-11T00:00:00.000Z" },
    );
    expect(projection.discovery.dependencies.map((d) => d.id).sort()).toEqual(
      [a, b].sort(),
    );
  });

  it("fails closed on missing assetId", () => {
    const projection = projectDiscoveryInventoryForPlanning(
      [
        {
          assetType: "certificate",
          fingerprintSha256: "bb".repeat(32),
          sourceLocation: "/lab/missing-id.crt",
          observationKind: "DIRECTLY_OBSERVED",
          discoverySources: ["certificates"],
        },
      ],
      { rootPath: "/lab", scannedAt: "2026-12-11T00:00:00.000Z" },
    );
    expect(projection.discovery.dependencies).toHaveLength(0);
    expect(projection.unresolved.some((u) => u.reason === "missing_asset_id")).toBe(
      true,
    );
  });

  it("fails closed on ambiguous scalar conflicts", () => {
    const id = computeAssetId({
      assetType: "certificate",
      fingerprintSha256: "cc".repeat(32),
    });
    const projection = projectDiscoveryInventoryForPlanning(
      [
        {
          assetId: id,
          assetType: "certificate",
          fingerprintSha256: "cc".repeat(32),
          sourceLocation: "/lab/conflict.crt",
          algorithm: "RSA-2048",
          observationKind: "DIRECTLY_OBSERVED",
          discoverySources: ["certificates", "pkcs12"],
          conflicts: ['algorithm: "RSA-2048" vs "ECDSA-P256"'],
        },
      ],
      {
        rootPath: "/lab",
        scannedAt: "2026-12-11T00:00:00.000Z",
        failClosedOnConflicts: true,
      },
    );
    expect(projection.discovery.dependencies).toHaveLength(0);
    expect(
      projection.unresolved.some((u) => u.reason === "ambiguous_conflicts"),
    ).toBe(true);
  });

  it("fails closed on insufficient identity attributes", () => {
    const projection = projectDiscoveryInventoryForPlanning(
      [
        {
          assetId: "deadbeefdeadbeefdeadbeefdeadbeef",
          observationKind: "UNKNOWN",
          discoverySources: ["unknown"],
        },
      ],
      { rootPath: "/lab", scannedAt: "2026-12-11T00:00:00.000Z" },
    );
    expect(
      projection.unresolved.some((u) => u.reason === "insufficient_identity"),
    ).toBe(true);
  });

  it("preserves provenance labels and never promotes to CONFIRMED", () => {
    const id = computeAssetId({
      assetType: "public-key",
      publicKeyFingerprint: "dd".repeat(32),
      sourceLocation: "/lab/keys.jwks",
    });
    const projection = projectDiscoveryInventoryForPlanning(
      [
        {
          assetId: id,
          assetType: "public-key",
          publicKeyFingerprint: "dd".repeat(32),
          sourceLocation: "/lab/keys.jwks",
          algorithm: "RSA",
          observationKind: "PARSED_FROM_CONFIGURATION",
          discoverySources: ["jwks"],
          observationIds: ["jwks-1"],
          evidence: [
            {
              observationKind: "PARSED_FROM_CONFIGURATION",
              collectorId: "jwks",
              confidenceBand: "band-parsed",
              notes: ["ASSERTED_UNVERIFIED lab fixture"],
            },
          ],
        },
      ],
      { rootPath: "/lab", scannedAt: "2026-12-11T00:00:00.000Z" },
    );
    expect(projection.promotesToConfirmed).toBe(false);
    expect(projection.discovery.dependencies[0]!.confidence).not.toBe(
      "confirmed" as never,
    );
    const labels = projection.correlations[0]!.trustLabels;
    expect(labels).toContain("trustPromotion:CONFIRMED=forbidden");
    expect(labels.some((l) => /ASSERTED_UNVERIFIED/.test(l))).toBe(true);
    assertPlanningProjectionHonesty(projection);
  });

  it("L-PLAN-INVENT-SOT / L-PLAN-VOCAB-INVENT-01: READY/CONFIRMED invent", () => {
    const rows = [
      "CONTINUOUS_INGESTION_READY",
      "org CONFIRMED",
      "promotes to CONFIRMED",
      "CONFIRMED by org",
      "organizationally CONFIRMED",
      "Planning equals execution",
      "planning means execution",
      "Planning = execution",
      "merges dual inventories",
      "Merges Model A and B inventories",
      "continuous ingestion ready",
      "continuous ingestion is ready now",
      "live estate complete",
      "live estate is complete",
      "production scale complete",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPlanInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryPlanTexts({ notes: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(noteClaimsDiscoveryPlanInvent("Not CONTINUOUS_INGESTION_READY")).toBe(
      false,
    );
    expect(noteClaimsDiscoveryPlanInvent("not org CONFIRMED")).toBe(false);
    expect(
      noteClaimsDiscoveryPlanInvent("Planning ≠ execution; auto production"),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryPlanInvent(
        "Model A confidence 'confirmed' is never emitted from this projection.",
      ),
    ).toBe(false);
    expect(() => assertDiscoveryPlanTexts({})).toThrow(/soft-omits/i);
  });

  it("L-PLAN-VOCAB-INVENT-02: org is CONFIRMED invent", () => {
    const rows = ["org is CONFIRMED"];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPlanInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryPlanTexts({ notes: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(noteClaimsDiscoveryPlanInvent("not org is CONFIRMED")).toBe(false);
  });

  it("L-PLAN-VOCAB-INVENT-03: shall/will be · organization is · equals/got/has been", () => {
    const rows = [
      "org shall be CONFIRMED",
      "org will be CONFIRMED",
      "organization is CONFIRMED",
      "org equals CONFIRMED",
      "org got CONFIRMED",
      "org has been CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPlanInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryPlanTexts({ notes: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(noteClaimsDiscoveryPlanInvent("never org shall be CONFIRMED")).toBe(
      false,
    );
    expect(
      noteClaimsDiscoveryPlanInvent("not organization is CONFIRMED"),
    ).toBe(false);
  });

  it("L-PLAN-VOCAB-INVENT-04: remains/must/should/already is · organization will be", () => {
    const rows = [
      "org remains CONFIRMED",
      "org must be CONFIRMED",
      "org should be CONFIRMED",
      "org already is CONFIRMED",
      "organization will be CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPlanInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryPlanTexts({ notes: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(noteClaimsDiscoveryPlanInvent("never org remains CONFIRMED")).toBe(
      false,
    );
    expect(
      noteClaimsDiscoveryPlanInvent("not organization will be CONFIRMED"),
    ).toBe(false);
  });

  it("L-PLAN-VOCAB-INVENT-05: becomes/stays/proves · organization remains/must/should/stays · will remain", () => {
    const rows = [
      "org becomes CONFIRMED",
      "org stays CONFIRMED",
      "org proves CONFIRMED",
      "org will remain CONFIRMED",
      "organization remains CONFIRMED",
      "organization must be CONFIRMED",
      "organization should be CONFIRMED",
      "organization stays CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPlanInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryPlanTexts({ notes: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(noteClaimsDiscoveryPlanInvent("never org stays CONFIRMED")).toBe(
      false,
    );
    expect(
      noteClaimsDiscoveryPlanInvent("not organization remains CONFIRMED"),
    ).toBe(false);
  });

  it("L-PLAN-VOCAB-INVENT-06: turns into/already stays/is sure to be/has become · organization becomes/proves/will remain/already is", () => {
    const rows = [
      "org turns into CONFIRMED",
      "org already stays CONFIRMED",
      "org is sure to be CONFIRMED",
      "org has become CONFIRMED",
      "organization becomes CONFIRMED",
      "organization proves CONFIRMED",
      "organization will remain CONFIRMED",
      "organization already is CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPlanInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryPlanTexts({ notes: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryPlanInvent("never org has become CONFIRMED"),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryPlanInvent("not organization will remain CONFIRMED"),
    ).toBe(false);
  });

  it("L-PLAN-VOCAB-INVENT-07: ends up/proves to be/will stay/shall remain/is bound to be · organization turns into/has become/is sure to be", () => {
    const rows = [
      "org ends up CONFIRMED",
      "org proves to be CONFIRMED",
      "org will stay CONFIRMED",
      "org shall remain CONFIRMED",
      "org is bound to be CONFIRMED",
      "organization turns into CONFIRMED",
      "organization has become CONFIRMED",
      "organization is sure to be CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPlanInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryPlanTexts({ notes: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(noteClaimsDiscoveryPlanInvent("never org will stay CONFIRMED")).toBe(
      false,
    );
    expect(
      noteClaimsDiscoveryPlanInvent(
        "not organization has become CONFIRMED",
      ),
    ).toBe(false);
  });

  it("L-PLAN-VOCAB-INVENT-08: comes out/turns out/finishes as/shall stay · organization comes out/shall stay/is destined to be", () => {
    const rows = [
      "org comes out CONFIRMED",
      "org turns out CONFIRMED",
      "org finishes as CONFIRMED",
      "org shall stay CONFIRMED",
      "organization comes out CONFIRMED",
      "organization turns out CONFIRMED",
      "organization finishes as CONFIRMED",
      "organization shall stay CONFIRMED",
      "organization is destined to be CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPlanInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryPlanTexts({ notes: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryPlanInvent("never org shall stay CONFIRMED"),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryPlanInvent(
        "not organization is destined to be CONFIRMED",
      ),
    ).toBe(false);
  });

  it("keeps Model A/B distinct and reconcile-without-merge", () => {
    const id = "same-string-id-across-models";
    const a = createModelAAssetRef(id);
    const b = createModelBAssetRef(id);
    expect(inventoryAssetIdsEqual(a, b)).toBe(false);
    expect(() => refuseCrossModelMerge(a, b)).toThrow(/not authorized/);
    const report = reconcileDualInventories(
      [
        {
          id,
          sourcePath: "/estate/a.pem",
          algorithm: "RSA",
          confidence: "confirmed",
        },
      ],
      [
        {
          assetId: id,
          sourceLocation: "/lab/a.pem",
          algorithm: "RSA",
          observationKind: "DIRECTLY_OBSERVED",
        },
      ],
      { generatedAt: "2026-12-11T00:00:00.000Z" },
    );
    expect(report.mergesDualInventory).toBe(false);
    expect(
      report.correspondences.every(
        (c) => c.crossModelEquivalence === "not_asserted",
      ),
    ).toBe(true);
    expect(
      report.correspondences.every(
        (c) => c.confirmationStatus === "not_confirmed",
      ),
    ).toBe(true);
  });

  it("repeated projection is bit-stable for fixed inputs", () => {
    const id = computeAssetId({
      assetType: "ssh-host-key",
      fingerprintSha256: "ee".repeat(32),
      sourceLocation: "/lab/ssh/host_rsa.pub",
    });
    const input = [
      {
        assetId: id,
        assetType: "ssh-host-key" as const,
        fingerprintSha256: "ee".repeat(32),
        sourceLocation: "/lab/ssh/host_rsa.pub",
        algorithm: "RSA",
        observationKind: "DIRECTLY_OBSERVED" as const,
        discoverySources: ["ssh"],
        observationIds: ["ssh-1"],
        roles: ["ssh-authentication"],
      },
    ];
    const a = projectDiscoveryInventoryForPlanning(input, {
      rootPath: "/lab",
      scannedAt: "2026-12-11T00:00:00.000Z",
    });
    const b = projectDiscoveryInventoryForPlanning(input, {
      rootPath: "/lab",
      scannedAt: "2026-12-11T00:00:00.000Z",
    });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});
