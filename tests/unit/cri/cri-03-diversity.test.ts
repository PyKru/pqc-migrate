/**
 * CRI-03 Cryptographic Diversity Intelligence — authorization + adversarial tests.
 */
import { existsSync, readFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CATALOG_SEEDS,
  CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI03_A1_CUSTODY_STATUS,
  CRI03_AUTHORIZATION_STATUS,
  CRI03_CRI00_TRACKING,
  CRI03_EVIDENCE_PATH,
  CRI03_IMPLEMENTATION_STATUS,
  CRI03_NON_CLAIMS,
  CRI03_OWNER_STATE,
  CRI03_PACK_DOCUMENTS,
  DIVERSITY_CATALOG_EXTENSION_SEEDS,
  analyzeCryptographicDiversity,
  assertCri03AuthorizationEvidenceConsistent,
  assertCri03ExecutionTreesPresent,
  buildCri03AuthorizationEvidence,
  createCriStore,
  cri03AuthorizationDigest,
  ensureDiversityCatalogExtensions,
} from "../../../cri";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("CRI-03 authorization lock", () => {
  it("locks CRI_03_AUTHORIZED with A1 ADVANCED_NOT_COMPLETE and CRI-00 EXTERNAL_HOLD", () => {
    const evidence = buildCri03AuthorizationEvidence();
    expect(evidence.authorizationStatus).toBe("CRI_03_AUTHORIZED");
    expect(evidence.authorizationStatus).toBe(CRI03_AUTHORIZATION_STATUS);
    expect(evidence.implementationStatus).toBe(CRI03_IMPLEMENTATION_STATUS);
    expect(evidence.a1CustodyStatus).toBe(CRI03_A1_CUSTODY_STATUS);
    expect(evidence.a1CustodyStatus).toContain("ADVANCED_NOT_COMPLETE");
    expect(evidence.a1CryptographicCustodyComplete).toBe(false);
    expect(evidence.a1CryptographicCustodyComplete).toBe(
      CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
    );
    expect(evidence.cri00Tracking).toBe("EXTERNAL_HOLD");
    expect(evidence.cri00Tracking).toBe(CRI03_CRI00_TRACKING);
    expect(evidence.ownerState).toBe("OWNER_UNKNOWN");
    expect(evidence.ownerState).toBe(CRI03_OWNER_STATE);
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.selfApproved).toBe(false);
    expect(evidence.nonClaims).toEqual([...CRI03_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_a1_cryptographic_custody_complete");
    expect(evidence.nonClaims).toContain(
      "not_algorithm_name_diversity_as_math_independence",
    );
    expect(evidence.nonClaims).toContain("not_cri_04_authorized");
    expect(evidence.nonClaims).toContain("not_cri_05_authorized");
    expect(evidence.nonClaims).toContain("not_self_approved");
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertCri03AuthorizationEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(cri03AuthorizationDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(CRI03_EVIDENCE_PATH);
  });

  it("requires execution trees and pack documents with honesty language", () => {
    assertCri03ExecutionTreesPresent(REPO);
    for (const rel of CRI03_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain("CRI_03_AUTHORIZED");
      expect(body).toMatch(/ADVANCED_NOT_COMPLETE|not.*complete/i);
      expect(body).toMatch(/EXTERNAL_HOLD/);
      expect(body).toContain("OWNER_UNKNOWN");
      expect(body).toMatch(/NOT APPROVED|not self-approve|Independent Reviewer/i);
      expect(body).toMatch(/mathematical independence|≠|!=/i);
    }
  });
});

describe("CRI-03 diversity analysis", () => {
  it("detects independence fallacy: ML-KEM and ML-DSA share Module-LWE", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-03-"));
    const store = createCriStore(dir);
    const analysis = analyzeCryptographicDiversity(store, {
      algorithmFamilyIds: [CATALOG_SEEDS.afMlKem, CATALOG_SEEDS.afMlDsa],
      seed: "mlkem-mldsa",
    });

    expect(analysis.independenceFallacyDetected).toBe(true);
    expect(analysis.concentrationRisk).toMatch(/CRITICAL|HIGH/);
    expect(analysis.metrics.distinctAlgorithmFamilyNames).toBe(2);
    expect(analysis.metrics.distinctFoundations).toBe(1);
    expect(analysis.metrics.nameVsFoundationDivergence).toBeGreaterThan(0);

    const cluster = analysis.sharedAssumptionClusters.find(
      (c) => c.problemFamilyId === CATALOG_SEEDS.pfModuleLwe,
    );
    expect(cluster).toBeTruthy();
    expect(cluster!.nameDiversityWithoutMathIndependence).toBe(true);
    expect(cluster!.algorithmFamilyNames).toEqual(
      expect.arrayContaining(["ML-KEM", "ML-DSA"]),
    );
    expect(cluster!.explanation).toMatch(/mathematical independence/i);

    expect(analysis.graph.nodes.some((n) => n.kind === "mathematicalFoundation")).toBe(
      true,
    );
    expect(
      analysis.graph.edges.some((e) => e.relation === "SHARES_ASSUMPTION_CLUSTER"),
    ).toBe(true);
    expect(analysis.a1CryptographicCustodyComplete).toBe(false);
    expect(analysis.nonClaims).toContain(
      "not_algorithm_name_diversity_as_math_independence",
    );
  });

  it("does not treat algorithm-name count alone as diversity", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-03-names-"));
    const store = createCriStore(dir);
    const analysis = analyzeCryptographicDiversity(store, {
      algorithmFamilyIds: [CATALOG_SEEDS.afMlKem, CATALOG_SEEDS.afMlDsa],
    });
    // Two names present…
    expect(analysis.metrics.distinctAlgorithmFamilyNames).toBe(2);
    // …but still concentrated / fallacy flagged.
    expect(analysis.independenceFallacyDetected).toBe(true);
    expect(analysis.explanations.some((e) => /INDEPENDENCE_FALLACY/i.test(e))).toBe(
      true,
    );
    expect(analysis.warnings.some((w) => /algorithm-name count/i.test(w))).toBe(
      true,
    );
  });

  it("lowers concentration when a distinct HASH foundation family is present", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-03-alt-"));
    const store = createCriStore(dir);
    const latticeOnly = analyzeCryptographicDiversity(store, {
      algorithmFamilyIds: [CATALOG_SEEDS.afMlKem, CATALOG_SEEDS.afMlDsa],
      seed: "lattice-only",
    });
    ensureDiversityCatalogExtensions(store);
    const withHash = analyzeCryptographicDiversity(store, {
      algorithmFamilyIds: [
        CATALOG_SEEDS.afMlKem,
        CATALOG_SEEDS.afMlDsa,
        DIVERSITY_CATALOG_EXTENSION_SEEDS.afSlhDsa,
      ],
      seed: "lattice+hash",
    });

    expect(latticeOnly.metrics.distinctFoundations).toBe(1);
    expect(withHash.metrics.distinctFoundations).toBe(2);
    expect(withHash.alternativeFamilies.presentClassCodes).toEqual(
      expect.arrayContaining(["LATTICE", "HASH"]),
    );
    expect(withHash.independenceFallacyDetected).toBe(true); // ML-KEM/ML-DSA still share
    // Risk should not stay CRITICAL once a second foundation exists
    expect(withHash.concentrationRisk).not.toBe("CRITICAL");
    const riskRank = { INSUFFICIENT_DATA: 0, LOW: 1, MODERATE: 2, HIGH: 3, CRITICAL: 4 };
    expect(riskRank[withHash.concentrationRisk]).toBeLessThan(
      riskRank[latticeOnly.concentrationRisk],
    );
  });

  it("includes inventory footprint when ACTIVE bindings exist", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-03-inv-"));
    const store = createCriStore(dir);
    store.mutate((s) => {
      s.bindings["bind-1"] = {
        id: "bind-1",
        parameterSetId: CATALOG_SEEDS.ps768,
        assetId: "asset-tls-1",
        assetLabel: "edge-tls",
        matchQuality: "EXACT",
        lifecycle: "ACTIVE",
        createdAt: new Date().toISOString(),
      };
    });
    const analysis = analyzeCryptographicDiversity(store, {
      algorithmFamilyIds: [CATALOG_SEEDS.afMlKem, CATALOG_SEEDS.afMlDsa],
      includeInventory: true,
      persist: true,
    });
    expect(analysis.scope).toBe("catalog+inventory");
    expect(analysis.metrics.inventoryAssetCount).toBe(1);
    expect(
      analysis.foundationConcentrations.some((f) => f.inventoryAssetCount === 1),
    ).toBe(true);
    expect(analysis.graph.nodes.some((n) => n.kind === "inventoryAsset")).toBe(true);
    expect(store.get().history.some((h) => h.kind === "DIVERSITY_ANALYZED")).toBe(
      true,
    );
  });

  it("records standardization maturity for ML-KEM / ML-DSA", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-03-mat-"));
    const store = createCriStore(dir);
    const analysis = analyzeCryptographicDiversity(store, {
      algorithmFamilyIds: [CATALOG_SEEDS.afMlKem, CATALOG_SEEDS.afMlDsa],
    });
    const mk = analysis.standardizationMaturity.find(
      (m) => m.algorithmFamilyId === CATALOG_SEEDS.afMlKem,
    );
    const md = analysis.standardizationMaturity.find(
      (m) => m.algorithmFamilyId === CATALOG_SEEDS.afMlDsa,
    );
    expect(mk?.maturity).toBe("STANDARDIZED");
    expect(md?.maturity).toBe("STANDARDIZED");
  });
});
