/**
 * CRI-05 Cryptographic Agility — authorization + adversarial tests.
 */
import { existsSync, readFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  AGILITY_DEMO_DEPENDENCIES,
  CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI05_A1_CUSTODY_STATUS,
  CRI05_AUTHORIZATION_STATUS,
  CRI05_CRI00_TRACKING,
  CRI05_EVIDENCE_PATH,
  CRI05_IMPLEMENTATION_STATUS,
  CRI05_NON_CLAIMS,
  CRI05_OWNER_STATE,
  CRI05_PACK_DOCUMENTS,
  analyzeCryptographicAgility,
  assertCri05AuthorizationEvidenceConsistent,
  assertCri05ExecutionTreesPresent,
  buildCri05AuthorizationEvidence,
  createCriStore,
  cri05AuthorizationDigest,
} from "../../../cri";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("CRI-05 authorization lock", () => {
  it("locks CRI_05_AUTHORIZED with A1 ADVANCED_NOT_COMPLETE and CRI-00 EXTERNAL_HOLD", () => {
    const evidence = buildCri05AuthorizationEvidence();
    expect(evidence.authorizationStatus).toBe("CRI_05_AUTHORIZED");
    expect(evidence.authorizationStatus).toBe(CRI05_AUTHORIZATION_STATUS);
    expect(evidence.implementationStatus).toBe(CRI05_IMPLEMENTATION_STATUS);
    expect(evidence.a1CustodyStatus).toBe(CRI05_A1_CUSTODY_STATUS);
    expect(evidence.a1CustodyStatus).toContain("ADVANCED_NOT_COMPLETE");
    expect(evidence.a1CryptographicCustodyComplete).toBe(false);
    expect(evidence.a1CryptographicCustodyComplete).toBe(
      CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
    );
    expect(evidence.cri00Tracking).toBe("EXTERNAL_HOLD");
    expect(evidence.cri00Tracking).toBe(CRI05_CRI00_TRACKING);
    expect(evidence.ownerState).toBe("OWNER_UNKNOWN");
    expect(evidence.ownerState).toBe(CRI05_OWNER_STATE);
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.selfApproved).toBe(false);
    expect(evidence.nonClaims).toEqual([...CRI05_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_a1_cryptographic_custody_complete");
    expect(evidence.nonClaims).toContain("not_agility_label_as_complete");
    expect(evidence.nonClaims).toContain("not_cryptographic_agility_complete");
    expect(evidence.nonClaims).toContain(
      "not_algorithm_name_diversity_as_math_independence",
    );
    expect(evidence.nonClaims).toContain("not_hybrid_label_as_security_assurance");
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.explicitlyExcluded).toContain(
      "cryptographic-agility-complete-claim",
    );
    expect(evidence.explicitlyExcluded).toContain("migration-execution");
    expect(evidence.explicitlyExcluded).toContain("invented-accepted-risk-owners");
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertCri05AuthorizationEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(cri05AuthorizationDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(CRI05_EVIDENCE_PATH);
  });

  it("requires execution trees and pack documents with honesty language", () => {
    assertCri05ExecutionTreesPresent(REPO);
    for (const rel of CRI05_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain("CRI_05_AUTHORIZED");
      expect(body).toMatch(/ADVANCED_NOT_COMPLETE|not.*complete/i);
      expect(body).toMatch(/EXTERNAL_HOLD/);
      expect(body).toContain("OWNER_UNKNOWN");
      expect(body).toMatch(/NOT APPROVED|not self-approve|Independent Reviewer/i);
      expect(body).toMatch(
        /agil(e|ity).*(≠|!=|not).*complete|labeling ≠|swap.?ready|path friction/i,
      );
    }
  });
});

describe("CRI-05 cryptographic agility analysis", () => {
  it("does not treat agile labeling as complete (hard-coded RSA claim)", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-05-"));
    const store = createCriStore(dir);
    const analysis = analyzeCryptographicAgility(store, {
      dependencies: AGILITY_DEMO_DEPENDENCIES.filter(
        (d) => d.id === "dep-hardcoded-rsa-agile-claim",
      ),
      seed: "hardcoded-rsa",
    });

    expect(analysis.agilityFallacyDetected).toBe(true);
    expect(analysis.metrics.blockedCount).toBe(1);
    const d = analysis.dependencies[0];
    expect(d.swapReadiness).toBe("BLOCKED");
    expect(d.pathFriction).toMatch(/CRITICAL|HIGH/);
    expect(d.claimExceedsEvidence).toBe(true);
    expect(d.agilityFallacySignals).toEqual(
      expect.arrayContaining([
        "agile-label-as-agility-complete",
        "hard-coded-as-agile",
      ]),
    );
    expect(analysis.a1CryptographicCustodyComplete).toBe(false);
    expect(analysis.nonClaims).toContain("not_agility_label_as_complete");
    expect(analysis.nonClaims).toContain("not_cryptographic_agility_complete");
  });

  it("scores negotiable TLS+ML-KEM as swappable-with-friction without complete claim", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-05-tls-"));
    const store = createCriStore(dir);
    const analysis = analyzeCryptographicAgility(store, {
      dependencies: AGILITY_DEMO_DEPENDENCIES.filter(
        (d) => d.id === "dep-tls-negotiable-mlkem",
      ),
      seed: "tls-negotiable",
    });
    const d = analysis.dependencies[0];
    expect(d.swapReadiness).toBe("SWAPPABLE_WITH_FRICTION");
    expect(d.alternativeCount).toBe(1);
    expect(d.alternativeFoundationClasses).toEqual(
      expect.arrayContaining(["LATTICE"]),
    );
    expect(d.claimExceedsEvidence).toBe(false);
    expect(d.pathFriction).toMatch(/MODERATE|LOW|HIGH/);
    expect(analysis.gaps.some((g) => /migration execution/i.test(g))).toBe(true);
    expect(analysis.nonClaims).toContain("not_cryptographic_agility_complete");
  });

  it("preserves CRI-03 independence fallacy for same-foundation alternatives", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-05-lattice-"));
    const store = createCriStore(dir);
    const analysis = analyzeCryptographicAgility(store, {
      dependencies: AGILITY_DEMO_DEPENDENCIES.filter(
        (d) => d.id === "dep-same-foundation-alts",
      ),
      seed: "same-foundation",
    });

    expect(analysis.independenceFallacyPreservedFromCri03).toBe(true);
    const d = analysis.dependencies[0];
    expect(d.independenceFallacyAmongAlternatives).toBe(true);
    expect(d.alternativesShareSingleFoundation).toBe(true);
    expect(d.pathFriction).toMatch(/CRITICAL|HIGH/);
    expect(d.agilityFallacySignals).toEqual(
      expect.arrayContaining([
        "same-foundation-alt-as-mathematical-independence",
        "name-diversity-as-mathematical-independence",
        "agile-label-as-agility-complete",
      ]),
    );
  });

  it("preserves CRI-04 hybrid honesty for naive concat bridge", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-05-concat-"));
    const store = createCriStore(dir);
    const analysis = analyzeCryptographicAgility(store, {
      dependencies: AGILITY_DEMO_DEPENDENCIES.filter(
        (d) => d.id === "dep-naive-concat-bridge",
      ),
      seed: "naive-concat",
    });

    expect(analysis.hybridLabelingHonestyPreservedFromCri04).toBe(true);
    const d = analysis.dependencies[0];
    expect(d.hybridBridge).toBe("NAIVE_CONCAT_BRIDGE");
    expect(d.hybridAssuranceFallacyPreservedFromCri04).toBe(true);
    expect(d.agilityFallacySignals).toEqual(
      expect.arrayContaining(["hybrid-bridge-as-hybrid-assurance"]),
    );
    expect(analysis.nonClaims).toContain("not_hybrid_label_as_security_assurance");
  });

  it("demo suite surfaces agility fallacy and persists history when requested", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-05-demo-"));
    const store = createCriStore(dir);
    const analysis = analyzeCryptographicAgility(store, {
      persist: true,
      seed: "demo-suite",
    });
    expect(analysis.metrics.dependencyCount).toBe(4);
    expect(analysis.agilityFallacyDetected).toBe(true);
    expect(analysis.metrics.maxPathFriction).toMatch(/CRITICAL|HIGH/);
    expect(analysis.independenceFallacyPreservedFromCri03).toBe(true);
    expect(analysis.hybridLabelingHonestyPreservedFromCri04).toBe(true);
    expect(store.get().history.some((h) => h.kind === "AGILITY_ANALYZED")).toBe(
      true,
    );
  });
});
