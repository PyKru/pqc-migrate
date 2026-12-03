/**
 * CRI-COLLECT-01 Phase 3 — certificates filesystem vertical.
 *
 * Locks: shared provenance bridge, collectionSourceKind disambiguation,
 * INV-CUST still required for CONFIRMED (provenance alone insufficient),
 * provenanceImpliesCertification === false, idempotent observation ids,
 * malformed input reporting, executionState derivation, CBOM pointers.
 */
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  discoveryInventoryToCbom,
  runDiscovery,
} from "../../../discovery";
import {
  CERTIFICATES_COLLECTION_SOURCE_KIND,
  bridgeCertificatesSharedProvenance,
} from "../../../capabilities/discovery/certificates-provenance";
import { deriveCollectorExecutionState } from "../../../capabilities/discovery/execution-state";
import {
  mintInventoryCustodyReceiptsForAssets,
  setInventoryCustodyKeyForTests,
  resetInventoryCustodyKeyForTests,
} from "../../../capabilities/discovery/inventory-custody";
import { provenanceImpliesCertification } from "../../../shared/domain/evidence";
import {
  assessExposures,
  type CryptographicFinding,
  type InventoryMatch,
} from "../../../intelligence";

const LAB = path.resolve("examples/discovery-lab");
const LAB_CERTS = path.join(LAB, "certs");

describe("CRI-COLLECT-01 certificates vertical", () => {
  it("emits collectionSourceKind + sharedProvenance on certificate evidence", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB_CERTS],
      includeCollectors: ["certificates"],
    });
    expect(inv.executionState).toBe("COMPLETED");
    const certs = inv.assets.filter((a) => a.assetType === "certificate");
    expect(certs.length).toBeGreaterThanOrEqual(2);
    for (const asset of certs) {
      expect(asset.observationKind).toBe("DIRECTLY_OBSERVED");
      expect(asset.evidence.length).toBeGreaterThan(0);
      for (const ev of asset.evidence) {
        expect(ev.collectorId).toBe("certificates");
        expect(ev.collectionSourceKind).toBe(CERTIFICATES_COLLECTION_SOURCE_KIND);
        expect(ev.collectionSourceKind).toBe("filesystem_x509");
        expect(ev.contentFingerprint).toMatch(/^[0-9a-f]{64}$/);
        expect(ev.sharedProvenance).toBeDefined();
        const prov = ev.sharedProvenance!;
        // Disambiguation: provenance sourceKind is shared enum — NOT filesystem_x509
        expect(prov.sourceKind).toBe("automated_harness");
        expect(prov.sourceKind).not.toBe("filesystem_x509");
        expect(prov.evidence.trustClass).toBe("locally_reproducible");
        expect(prov.evidence.digest.hex).toBe(ev.contentFingerprint);
        expect(prov.evidence.kind).toBe("discovery-certificate-artifact");
        expect(prov.producedBy).toMatch(/^certificates@/);
        expect(provenanceImpliesCertification(prov)).toBe(false);
        expect(prov.id).toMatch(/^prov:/);
      }
    }
  });

  it("is idempotent: same roots yield same observationIds across runs", async () => {
    const a = await runDiscovery({
      filesystemRoots: [LAB_CERTS],
      includeCollectors: ["certificates"],
    });
    const b = await runDiscovery({
      filesystemRoots: [LAB_CERTS],
      includeCollectors: ["certificates"],
    });
    const idsA = a.assets
      .flatMap((x) => x.observationIds)
      .sort();
    const idsB = b.assets
      .flatMap((x) => x.observationIds)
      .sort();
    expect(idsA).toEqual(idsB);
    expect(idsA.length).toBeGreaterThan(0);
  });

  it("reports MALFORMED_CERT for unparseable candidate files (partial)", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-collect-certs-"));
    writeFileSync(path.join(dir, "bogus.crt"), "not-a-certificate\n");
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["certificates"],
    });
    expect(inv.assets.filter((a) => a.assetType === "certificate")).toHaveLength(
      0,
    );
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "certificates" &&
          f.code === "MALFORMED_CERT" &&
          f.status === "partial",
      ),
    ).toBe(true);
    expect(inv.executionState).toBe("COMPLETED_WITH_LIMITATIONS");
  });

  it("exposes provenance pointers on CBOM without embedding custody MAC", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB_CERTS],
      includeCollectors: ["certificates"],
    });
    const cbom = discoveryInventoryToCbom(inv);
    const certComponent = cbom.components.find((c) =>
      c.properties?.some(
        (p) =>
          p.name === "pqcmigrate:evidence.0.sharedProvenanceId" &&
          p.value.startsWith("prov:"),
      ),
    );
    expect(certComponent).toBeDefined();
    const props = Object.fromEntries(
      (certComponent!.properties ?? []).map((p) => [p.name, p.value]),
    );
    expect(props["pqcmigrate:evidence.0.collectionSourceKind"]).toBe(
      "filesystem_x509",
    );
    expect(props["pqcmigrate:evidence.0.sharedProvenanceSourceKind"]).toBe(
      "automated_harness",
    );
    expect(props["pqcmigrate:evidence.0.sharedEvidenceTrustClass"]).toBe(
      "locally_reproducible",
    );
    expect(props["pqcmigrate:evidence.0.sharedEvidenceDigestSha256"]).toMatch(
      /^[0-9a-f]{64}$/,
    );
    expect(props["pqcmigrate:confidencePolicy"]).toBe("per-evidence-only");
    expect(Number(props["pqcmigrate:bridgedEvidenceCount"])).toBeGreaterThan(0);
    // No HMAC / mac secrets in BOM
    expect(
      (certComponent!.properties ?? []).some((p) =>
        /mac|hmac/i.test(p.name) || /mac|hmac/i.test(p.value),
      ),
    ).toBe(false);
  });

  it("keeps INV-CUST mint working; provenance alone is not a custody receipt", async () => {
    setInventoryCustodyKeyForTests(
      Buffer.alloc(32, 7).toString("base64"),
    );
    try {
      const inv = await runDiscovery({
        filesystemRoots: [LAB_CERTS],
        includeCollectors: ["certificates"],
      });
      expect(inv.inventoryCustodyReceipts?.length).toBeGreaterThan(0);
      for (const asset of inv.assets.filter((a) => a.assetType === "certificate")) {
        for (const ev of asset.evidence) {
          expect(ev.sharedProvenance).toBeDefined();
          // Provenance is not an INV-CUST receipt shape
          expect(
            (ev.sharedProvenance as { kind?: string }).kind,
          ).not.toBe("pqc-migrate-inventory-custody-receipt");
        }
      }
      // Remint still succeeds from verified bytes
      const reminted = mintInventoryCustodyReceiptsForAssets(inv.assets, {
        maxBytes: inv.scope.maxFileBytes,
      });
      expect(reminted.length).toBeGreaterThan(0);
    } finally {
      resetInventoryCustodyKeyForTests();
    }
  });

  it("bridge helper refuses filesystem_x509 as provenance sourceKind", () => {
    const digest = "a".repeat(64);
    const prov = bridgeCertificatesSharedProvenance({
      observationId: "obs1",
      executionId: "run1",
      collectorVersion: "0.1.0",
      sourceReference: "/tmp/lab.crt",
      contentFingerprint: digest,
      observedAt: new Date().toISOString(),
    });
    expect(prov.sourceKind).toBe("automated_harness");
    expect(provenanceImpliesCertification(prov)).toBe(false);
  });

  it("deriveCollectorExecutionState maps partial → COMPLETED_WITH_LIMITATIONS", () => {
    expect(
      deriveCollectorExecutionState({
        failures: [],
        focusCollectorId: "certificates",
      }),
    ).toBe("COMPLETED");
    expect(
      deriveCollectorExecutionState({
        failures: [
          {
            collectorId: "certificates",
            status: "partial",
            code: "MALFORMED_CERT",
            message: "x",
            retriable: false,
          },
        ],
        focusCollectorId: "certificates",
      }),
    ).toBe("COMPLETED_WITH_LIMITATIONS");
    expect(
      deriveCollectorExecutionState({
        failures: [
          {
            collectorId: "certificates",
            status: "failed",
            code: "COLLECTOR_CRASH",
            message: "x",
            retriable: true,
          },
        ],
        focusCollectorId: "certificates",
      }),
    ).toBe("FAILED");
  });

  it("does not invent assets under a private/ directory skip", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-collect-priv-"));
    const priv = path.join(dir, "private");
    mkdirSync(priv);
    // Even a valid-looking name under private/ is skipped by walker
    writeFileSync(path.join(priv, "secret.crt"), "not-a-cert");
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["certificates"],
    });
    expect(inv.assets).toHaveLength(0);
  });

  /**
   * Phase 3 IR L2 / Phase 4 A5 — certificates assets with sharedProvenance but
   * without INV-CUST receipts must not become CONFIRMED.
   */
  it("L2: cert+sharedProvenance without receipts → UNKNOWN (INV-CUST gate)", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB_CERTS],
      includeCollectors: ["certificates"],
    });
    const sample = inv.assets.find((a) => a.assetType === "certificate");
    expect(sample).toBeDefined();
    expect(sample!.evidence[0]?.sharedProvenance).toBeDefined();

    const finding: CryptographicFinding = {
      id: "collect-01-l2-find",
      title: "L2 provenance≠confirmation",
      summary: "s",
      sourceReferences: [],
      findingType: "standards-deprecation",
      attackModel: {
        classicalAttacker: true,
        quantumAttacker: true,
        passive: true,
        active: false,
        offline: true,
        online: false,
        asymptotic: false,
        concrete: true,
        demonstrated: true,
        complexityNotes: [],
      },
      securityImpact: "s",
      relationships: [
        {
          strength: "DIRECTLY_AFFECTS",
          targetKind: "primitive",
          targetId: "prim-rsa",
          rationale: "RSA",
          evidenceRefs: ["t"],
          inventoryProperty: "algorithm",
        },
      ],
      applicabilityConditions: [],
      status: "CLAIM_EXTRACTED",
      confidence: { level: "high", rationale: ["t"] },
      knowledgeBaseVersion: "kb-2026.11.0",
      synthetic: true,
    };
    const match: InventoryMatch = {
      matchId: "m-l2",
      findingId: "collect-01-l2-find",
      assetId: sample!.assetId,
      observationIds: sample!.observationIds,
      matchingRule: "algorithm",
      rationale: "RSA",
      relationshipStrength: "DIRECTLY_AFFECTS",
      observationKind: "DIRECTLY_OBSERVED",
      confidence: { level: "high", rationale: ["t"] },
      unresolvedQuestions: [],
    };

    const without = assessExposures([finding], [match], {
      assets: [sample!],
      // Explicitly omit inventoryCustodyReceipts
    });
    expect(without[0]!.state).toBe("UNKNOWN");
    expect(without[0]!.evidenceTrust?.trusted).toBe(false);

    const withReceipts = assessExposures([finding], [match], {
      assets: [sample!],
      inventoryCustodyReceipts: inv.inventoryCustodyReceipts,
    });
    expect(withReceipts[0]!.state).toBe("CONFIRMED_AFFECTED");
    expect(withReceipts[0]!.evidenceTrust?.trusted).toBe(true);
  });
});
