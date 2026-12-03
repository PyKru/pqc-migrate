/**
 * CRI-COLLECT-02 (SEC-REVIEW Stage 2) — Kubernetes TLS Secret filesystem vertical.
 *
 * Locks: collectionSourceKind=filesystem_k8s_tls ≠ provenance sourceKind,
 * PARSED_FROM_CONFIGURATION honesty, provenanceImpliesCertification=false,
 * tls.key / private-key refusal, INV-CUST file-byte binding, CBOM pointers
 * without MAC secrets. Does not touch passive-network or SSH.
 */
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { discoveryInventoryToCbom, runDiscovery } from "../../../discovery";
import {
  K8S_TLS_COLLECTION_SOURCE_KIND,
  bridgeK8sTlsSharedProvenance,
} from "../../../capabilities/discovery/k8s-tls-provenance";
import { extractKubernetesTlsCrt } from "../../../discovery/collectors/kubernetes-tls";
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
import { listCollectors } from "../../../capabilities/discovery/orchestrator";

const LAB_K8S = path.resolve("examples/discovery-lab/k8s-tls");

describe("CRI-COLLECT-02 kubernetes-tls provenance vertical", () => {
  it("registers kubernetes-tls in the discovery collector registry", () => {
    expect(listCollectors().some((c) => c.id === "kubernetes-tls")).toBe(true);
  });

  it("emits collectionSourceKind + sharedProvenance on k8s TLS Secret evidence", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB_K8S],
      includeCollectors: ["kubernetes-tls"],
    });
    expect(inv.executionState).toBe("COMPLETED");
    const assets = inv.assets.filter((a) =>
      a.discoverySources.includes("kubernetes-tls"),
    );
    expect(assets.length).toBeGreaterThanOrEqual(1);
    for (const asset of assets) {
      expect(asset.assetType).toBe("certificate");
      expect(asset.observationKind).toBe("PARSED_FROM_CONFIGURATION");
      expect(asset.evidence.length).toBeGreaterThan(0);
      for (const ev of asset.evidence) {
        expect(ev.collectorId).toBe("kubernetes-tls");
        expect(ev.collectionSourceKind).toBe(K8S_TLS_COLLECTION_SOURCE_KIND);
        expect(ev.collectionSourceKind).toBe("filesystem_k8s_tls");
        expect(ev.contentFingerprint).toMatch(/^[0-9a-f]{64}$/);
        expect(ev.sharedProvenance).toBeDefined();
        const prov = ev.sharedProvenance!;
        expect(prov.sourceKind).toBe("automated_harness");
        expect(prov.sourceKind).not.toBe("filesystem_k8s_tls");
        expect(prov.evidence.trustClass).toBe("locally_reproducible");
        expect(prov.evidence.digest.hex).toBe(ev.contentFingerprint);
        expect(prov.evidence.kind).toBe("discovery-k8s-tls-secret-artifact");
        expect(prov.producedBy).toMatch(/^kubernetes-tls@/);
        expect(provenanceImpliesCertification(prov)).toBe(false);
      }
    }
  });

  it("ignores Opaque Secrets without tls.crt", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB_K8S],
      includeCollectors: ["kubernetes-tls"],
    });
    // Only the kubernetes.io/tls example should emit; opaque.secret.yaml must not.
    expect(
      inv.assets.every((a) => a.metadata?.k8sSecretType === "kubernetes.io/tls"),
    ).toBe(true);
    expect(
      extractKubernetesTlsCrt(
        readFileSync(path.join(LAB_K8S, "opaque.secret.yaml"), "utf8"),
      ),
    ).toBeNull();
  });

  it("is idempotent: same roots yield same observationIds across runs", async () => {
    const a = await runDiscovery({
      filesystemRoots: [LAB_K8S],
      includeCollectors: ["kubernetes-tls"],
    });
    const b = await runDiscovery({
      filesystemRoots: [LAB_K8S],
      includeCollectors: ["kubernetes-tls"],
    });
    const idsA = a.assets.flatMap((x) => x.observationIds).sort();
    const idsB = b.assets.flatMap((x) => x.observationIds).sort();
    expect(idsA).toEqual(idsB);
    expect(idsA.length).toBeGreaterThan(0);
  });

  it("refuses private-key PEM disguised as tls.crt", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-collect-k8s-"));
    const keyKind = ["RSA", "PRIVATE", "KEY"].join(" ");
    const fakePrivate = [
      `-----BEGIN ${keyKind}-----`,
      "fake",
      `-----END ${keyKind}-----`,
      "",
    ].join("\n");
    const b64 = Buffer.from(fakePrivate, "utf8").toString("base64");
    writeFileSync(
      path.join(dir, "bad-tls.secret.yaml"),
      [
        "apiVersion: v1",
        "kind: Secret",
        "metadata:",
        "  name: bad-tls",
        "type: kubernetes.tls",
        "data:",
        `  tls.crt: ${b64}`,
        "",
      ].join("\n"),
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["kubernetes-tls"],
    });
    expect(
      inv.assets.filter((a) => a.discoverySources.includes("kubernetes-tls")),
    ).toHaveLength(0);
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "kubernetes-tls" &&
          f.code === "PRIVATE_KEY_REFUSED" &&
          f.status === "partial",
      ),
    ).toBe(true);
  });

  it("exposes provenance pointers on CBOM without embedding custody MAC", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB_K8S],
      includeCollectors: ["kubernetes-tls"],
    });
    const cbom = discoveryInventoryToCbom(inv);
    const component = cbom.components.find((c) =>
      c.properties?.some(
        (p) =>
          p.name === "pqcmigrate:evidence.0.collectionSourceKind" &&
          p.value === "filesystem_k8s_tls",
      ),
    );
    expect(component).toBeDefined();
    const props = Object.fromEntries(
      (component!.properties ?? []).map((p) => [p.name, p.value]),
    );
    expect(props["pqcmigrate:evidence.0.collectionSourceKind"]).toBe(
      "filesystem_k8s_tls",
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
      (component!.properties ?? []).some(
        (p) => /mac|hmac/i.test(p.name) || /mac|hmac/i.test(p.value),
      ),
    ).toBe(false);
  });

  it("bridge helper refuses filesystem_k8s_tls as provenance sourceKind", () => {
    const digest = "c".repeat(64);
    const prov = bridgeK8sTlsSharedProvenance({
      observationId: "obs-k8s",
      executionId: "run-k8s",
      collectorVersion: "0.1.0",
      sourceReference: "/tmp/tls.secret.yaml",
      contentFingerprint: digest,
      observedAt: new Date().toISOString(),
    });
    expect(prov.sourceKind).toBe("automated_harness");
    expect(provenanceImpliesCertification(prov)).toBe(false);

    expect(() =>
      bridgeK8sTlsSharedProvenance({
        observationId: "obs-k8s-bad",
        executionId: "run-k8s",
        collectorVersion: "0.1.0",
        sourceReference: "/tmp/tls.secret.yaml",
        contentFingerprint: digest,
        observedAt: new Date().toISOString(),
        provenanceSourceKind: "filesystem_k8s_tls" as "automated_harness",
      }),
    ).toThrow(/filesystem_k8s_tls/);
  });

  it("contentFingerprint matches raw Secret file / INV-CUST digest", async () => {
    setInventoryCustodyKeyForTests(Buffer.alloc(32, 17).toString("base64"));
    try {
      const inv = await runDiscovery({
        filesystemRoots: [LAB_K8S],
        includeCollectors: ["kubernetes-tls"],
      });
      const asset = inv.assets.find((a) =>
        a.discoverySources.includes("kubernetes-tls"),
      );
      expect(asset).toBeDefined();
      const ev = asset!.evidence[0]!;
      const fileBytes = readFileSync(ev.sourceReference);
      const fileSha = createHash("sha256").update(fileBytes).digest("hex");
      expect(ev.contentFingerprint).toBe(fileSha);
      expect(ev.sharedProvenance!.evidence.digest.hex).toBe(fileSha);

      const receipts = inv.inventoryCustodyReceipts ?? [];
      const receipt = receipts.find((r) => r.sourcePath === ev.sourceReference);
      expect(receipt).toBeDefined();
      expect(receipt!.contentSha256).toBe(ev.contentFingerprint);
      expect(asset!.fingerprintSha256).toBeTruthy();
      expect(asset!.fingerprintSha256).not.toBe(ev.contentFingerprint);
    } finally {
      resetInventoryCustodyKeyForTests();
    }
  });

  it("INV-CUST gate — without receipts UNKNOWN; with matching receipts CONFIRMED", async () => {
    setInventoryCustodyKeyForTests(Buffer.alloc(32, 19).toString("base64"));
    try {
      const inv = await runDiscovery({
        filesystemRoots: [LAB_K8S],
        includeCollectors: ["kubernetes-tls"],
      });
      const sample = inv.assets.find((a) =>
        a.discoverySources.includes("kubernetes-tls"),
      );
      expect(sample).toBeDefined();
      expect(sample!.evidence[0]?.sharedProvenance).toBeDefined();
      expect(inv.inventoryCustodyReceipts?.length).toBeGreaterThan(0);

      const finding: CryptographicFinding = {
        id: "collect-02-k8s-l2-find",
        title: "K8s TLS provenance≠confirmation",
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
        matchId: "m-k8s-l2",
        findingId: "collect-02-k8s-l2-find",
        assetId: sample!.assetId,
        observationIds: sample!.observationIds,
        matchingRule: "algorithm",
        rationale: "RSA cert from k8s Secret",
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

      const withReceipts = assessExposures([finding], [match], {
        assets: [sample!],
        inventoryCustodyReceipts: inv.inventoryCustodyReceipts,
      });
      expect(withReceipts[0]!.evidenceTrust?.trusted).toBe(true);
      expect(withReceipts[0]!.state).toBe("CONFIRMED_AFFECTED");

      const reminted = mintInventoryCustodyReceiptsForAssets(inv.assets, {
        maxBytes: inv.scope.maxFileBytes,
      });
      expect(Array.isArray(reminted)).toBe(true);
    } finally {
      resetInventoryCustodyKeyForTests();
    }
  });

  it("does not modify passive-network or ssh collector sources", async () => {
    const { existsSync } = await import("node:fs");
    expect(
      existsSync(path.resolve("discovery/collectors/passive-network/index.ts")),
    ).toBe(true);
    const k8sSrc = readFileSync(
      path.resolve("discovery/collectors/kubernetes-tls.ts"),
      "utf8",
    );
    expect(k8sSrc).not.toMatch(/passive-network/);
    expect(k8sSrc).not.toMatch(/sshCollector/);
  });
});
