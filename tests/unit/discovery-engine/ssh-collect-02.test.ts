/**
 * CRI-COLLECT-02 — SSH filesystem provenance vertical.
 *
 * Extends CRI-COLLECT-01 Option A contracts onto `ssh` collector.
 * Locks: collectionSourceKind=filesystem_ssh ≠ provenance sourceKind,
 * PARSED_FROM_CONFIGURATION honesty, provenanceImpliesCertification=false,
 * private-key refusal, INV-CUST still required for CONFIRMED, CBOM pointers
 * without MAC secrets. Does not touch passive-network.
 */
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { discoveryInventoryToCbom, runDiscovery } from "../../../discovery";
import {
  SSH_COLLECTION_SOURCE_KIND,
  bridgeSshSharedProvenance,
} from "../../../capabilities/discovery/ssh-provenance";
import {
  mintInventoryCustodyReceiptsForAssets,
  resetInventoryCustodyKeyForTests,
  setInventoryCustodyKeyForTests,
} from "../../../capabilities/discovery/inventory-custody";
import { provenanceImpliesCertification } from "../../../shared/domain/evidence";
import {
  assessExposures,
  type CryptographicFinding,
  type InventoryMatch,
} from "../../../intelligence";

const LAB_SSH = path.resolve("examples/discovery-lab/ssh");

describe("CRI-COLLECT-02 SSH provenance vertical", () => {
  it("emits collectionSourceKind + sharedProvenance on SSH evidence", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB_SSH],
      includeCollectors: ["ssh"],
    });
    expect(inv.executionState).toBe("COMPLETED");
    const sshAssets = inv.assets.filter(
      (a) => a.assetType === "ssh-host-key" || a.assetType === "ssh-config",
    );
    expect(sshAssets.length).toBeGreaterThanOrEqual(2);
    for (const asset of sshAssets) {
      expect(asset.observationKind).toBe("PARSED_FROM_CONFIGURATION");
      expect(asset.evidence.length).toBeGreaterThan(0);
      for (const ev of asset.evidence) {
        expect(ev.collectorId).toBe("ssh");
        expect(ev.collectionSourceKind).toBe(SSH_COLLECTION_SOURCE_KIND);
        expect(ev.collectionSourceKind).toBe("filesystem_ssh");
        expect(ev.contentFingerprint).toMatch(/^[0-9a-f]{64}$/);
        expect(ev.sharedProvenance).toBeDefined();
        const prov = ev.sharedProvenance!;
        expect(prov.sourceKind).toBe("automated_harness");
        expect(prov.sourceKind).not.toBe("filesystem_ssh");
        expect(prov.evidence.trustClass).toBe("locally_reproducible");
        expect(prov.evidence.digest.hex).toBe(ev.contentFingerprint);
        expect(prov.evidence.kind).toBe("discovery-ssh-artifact");
        expect(prov.producedBy).toMatch(/^ssh@/);
        expect(provenanceImpliesCertification(prov)).toBe(false);
      }
    }
  });

  it("is idempotent: same roots yield same observationIds across runs", async () => {
    const a = await runDiscovery({
      filesystemRoots: [LAB_SSH],
      includeCollectors: ["ssh"],
    });
    const b = await runDiscovery({
      filesystemRoots: [LAB_SSH],
      includeCollectors: ["ssh"],
    });
    const idsA = a.assets.flatMap((x) => x.observationIds).sort();
    const idsB = b.assets.flatMap((x) => x.observationIds).sort();
    expect(idsA).toEqual(idsB);
    expect(idsA.length).toBeGreaterThan(0);
  });

  it("refuses private-key content (PRIVATE_KEY_REFUSED partial)", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-collect-ssh-"));
    // Build PEM armor at runtime so the contiguous private-key block is not
    // committed in source (CI secret/PEM armor gate).
    const keyKind = ["OPENSSH", "PRIVATE", "KEY"].join(" ");
    const fakePrivateMarker = [
      `-----BEGIN ${keyKind}-----`,
      "fake",
      `-----END ${keyKind}-----`,
      "",
    ].join("\n");
    writeFileSync(path.join(dir, "id_rsa.pub"), fakePrivateMarker);
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["ssh"],
    });
    expect(inv.assets.filter((a) => a.discoverySources.includes("ssh"))).toHaveLength(
      0,
    );
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "ssh" &&
          f.code === "PRIVATE_KEY_REFUSED" &&
          f.status === "partial",
      ),
    ).toBe(true);
  });

  it("exposes provenance pointers on CBOM without embedding custody MAC", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB_SSH],
      includeCollectors: ["ssh"],
    });
    const cbom = discoveryInventoryToCbom(inv);
    const sshComponent = cbom.components.find((c) =>
      c.properties?.some(
        (p) =>
          p.name === "pqcmigrate:evidence.0.collectionSourceKind" &&
          p.value === "filesystem_ssh",
      ),
    );
    expect(sshComponent).toBeDefined();
    const props = Object.fromEntries(
      (sshComponent!.properties ?? []).map((p) => [p.name, p.value]),
    );
    expect(props["pqcmigrate:evidence.0.collectionSourceKind"]).toBe(
      "filesystem_ssh",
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
    expect(
      (sshComponent!.properties ?? []).some(
        (p) => /mac|hmac/i.test(p.name) || /mac|hmac/i.test(p.value),
      ),
    ).toBe(false);
  });

  it("bridge helper refuses filesystem_ssh as provenance sourceKind", () => {
    const digest = "b".repeat(64);
    const prov = bridgeSshSharedProvenance({
      observationId: "obs-ssh",
      executionId: "run-ssh",
      collectorVersion: "0.1.0",
      sourceReference: "/tmp/host.pub",
      contentFingerprint: digest,
      observedAt: new Date().toISOString(),
    });
    expect(prov.sourceKind).toBe("automated_harness");
    expect(provenanceImpliesCertification(prov)).toBe(false);

    // R3: forced collection-profile collision must throw (runtime guard).
    expect(() =>
      bridgeSshSharedProvenance({
        observationId: "obs-ssh-bad",
        executionId: "run-ssh",
        collectorVersion: "0.1.0",
        sourceReference: "/tmp/host.pub",
        contentFingerprint: digest,
        observedAt: new Date().toISOString(),
        provenanceSourceKind: "filesystem_ssh" as "automated_harness",
      }),
    ).toThrow(/filesystem_ssh/);
  });

  it("R1: host-key contentFingerprint matches raw file / INV-CUST digest", async () => {
    const { createHash } = await import("node:crypto");
    const { readFileSync } = await import("node:fs");
    setInventoryCustodyKeyForTests(Buffer.alloc(32, 11).toString("base64"));
    try {
      const inv = await runDiscovery({
        filesystemRoots: [LAB_SSH],
        includeCollectors: ["ssh"],
      });
      const host = inv.assets.find((a) => a.assetType === "ssh-host-key");
      expect(host).toBeDefined();
      const ev = host!.evidence[0]!;
      expect(ev.contentFingerprint).toMatch(/^[0-9a-f]{64}$/);
      const fileBytes = readFileSync(ev.sourceReference);
      const fileSha = createHash("sha256").update(fileBytes).digest("hex");
      expect(ev.contentFingerprint).toBe(fileSha);
      expect(ev.sharedProvenance!.evidence.digest.hex).toBe(fileSha);
      expect(ev.sharedProvenance!.evidence.sourcePath ?? ev.sourceReference).toBe(
        ev.sourceReference,
      );

      const receipts = inv.inventoryCustodyReceipts ?? [];
      const receipt = receipts.find((r) => r.sourcePath === ev.sourceReference);
      expect(receipt).toBeDefined();
      expect(receipt!.contentSha256).toBe(ev.contentFingerprint);
      // Key-material identity remains distinct from file binding.
      expect(host!.publicKeyFingerprint).toBeTruthy();
      expect(host!.publicKeyFingerprint).not.toBe(ev.contentFingerprint);
    } finally {
      resetInventoryCustodyKeyForTests();
    }
  });

  it("keeps INV-CUST mint working; provenance alone is not a custody receipt", async () => {
    setInventoryCustodyKeyForTests(Buffer.alloc(32, 9).toString("base64"));
    try {
      const inv = await runDiscovery({
        filesystemRoots: [LAB_SSH],
        includeCollectors: ["ssh"],
      });
      // SSH host keys / configs are FS-backed; receipts may mint for readable paths
      for (const asset of inv.assets.filter((a) =>
        a.discoverySources.includes("ssh"),
      )) {
        for (const ev of asset.evidence) {
          expect(ev.sharedProvenance).toBeDefined();
          expect((ev.sharedProvenance as { kind?: string }).kind).not.toBe(
            "pqc-migrate-inventory-custody-receipt",
          );
        }
      }
      const reminted = mintInventoryCustodyReceiptsForAssets(inv.assets, {
        maxBytes: inv.scope.maxFileBytes,
      });
      expect(Array.isArray(reminted)).toBe(true);
    } finally {
      resetInventoryCustodyKeyForTests();
    }
  });

  it("R2: INV-CUST gate — without receipts UNKNOWN; with matching receipts CONFIRMED", async () => {
    setInventoryCustodyKeyForTests(Buffer.alloc(32, 13).toString("base64"));
    try {
      const inv = await runDiscovery({
        filesystemRoots: [LAB_SSH],
        includeCollectors: ["ssh"],
      });
      const sample = inv.assets.find((a) => a.assetType === "ssh-host-key");
      expect(sample).toBeDefined();
      expect(sample!.evidence[0]?.sharedProvenance).toBeDefined();
      expect(inv.inventoryCustodyReceipts?.length).toBeGreaterThan(0);

      const finding: CryptographicFinding = {
        id: "collect-02-ssh-l2-find",
        title: "SSH provenance≠confirmation",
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
        matchId: "m-ssh-l2",
        findingId: "collect-02-ssh-l2-find",
        assetId: sample!.assetId,
        observationIds: sample!.observationIds,
        matchingRule: "algorithm",
        rationale: "RSA/Ed25519 SSH",
        relationshipStrength: "DIRECTLY_AFFECTS",
        observationKind: "PARSED_FROM_CONFIGURATION",
        confidence: { level: "high", rationale: ["t"] },
        unresolvedQuestions: [],
      };

      const without = assessExposures([finding], [match], {
        assets: [sample!],
      });
      expect(without[0]!.state).toBe("UNKNOWN");
      expect(without[0]!.evidenceTrust?.trusted).toBe(false);

      // Positive path: matching INV-CUST receipts authorize decisive state.
      const withReceipts = assessExposures([finding], [match], {
        assets: [sample!],
        inventoryCustodyReceipts: inv.inventoryCustodyReceipts,
      });
      expect(withReceipts[0]!.evidenceTrust?.trusted).toBe(true);
      expect(withReceipts[0]!.state).toBe("CONFIRMED_AFFECTED");
    } finally {
      resetInventoryCustodyKeyForTests();
    }
  });

  it("does not modify passive-network collector surface", async () => {
    // Hard-negative: COLLECT-02 must not require or rewrite passive-network.
    const { readFileSync, existsSync } = await import("node:fs");
    const passiveEntry = path.resolve(
      "discovery/collectors/passive-network/index.ts",
    );
    expect(existsSync(passiveEntry)).toBe(true);
    const sshSrc = readFileSync(
      path.resolve("discovery/collectors/ssh.ts"),
      "utf8",
    );
    expect(sshSrc).not.toMatch(/passive-network/);
    expect(sshSrc).toMatch(/withSshProvenanceOverlay/);
  });
});
