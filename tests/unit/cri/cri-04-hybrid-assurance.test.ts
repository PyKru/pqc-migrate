/**
 * CRI-04 Hybrid Security Assurance — authorization + adversarial tests.
 */
import { existsSync, readFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI04_A1_CUSTODY_STATUS,
  CRI04_AUTHORIZATION_STATUS,
  CRI04_CRI00_TRACKING,
  CRI04_EVIDENCE_PATH,
  CRI04_IMPLEMENTATION_STATUS,
  CRI04_NON_CLAIMS,
  CRI04_OWNER_STATE,
  CRI04_PACK_DOCUMENTS,
  HYBRID_DEMO_CONSTRUCTIONS,
  analyzeHybridAssurance,
  assertCri04AuthorizationEvidenceConsistent,
  assertCri04ExecutionTreesPresent,
  buildCri04AuthorizationEvidence,
  createCriStore,
  cri04AuthorizationDigest,
} from "../../../cri";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("CRI-04 authorization lock", () => {
  it("locks CRI_04_AUTHORIZED with A1 ADVANCED_NOT_COMPLETE and CRI-00 EXTERNAL_HOLD", () => {
    const evidence = buildCri04AuthorizationEvidence();
    expect(evidence.authorizationStatus).toBe("CRI_04_AUTHORIZED");
    expect(evidence.authorizationStatus).toBe(CRI04_AUTHORIZATION_STATUS);
    expect(evidence.implementationStatus).toBe(CRI04_IMPLEMENTATION_STATUS);
    expect(evidence.a1CustodyStatus).toBe(CRI04_A1_CUSTODY_STATUS);
    expect(evidence.a1CustodyStatus).toContain("ADVANCED_NOT_COMPLETE");
    expect(evidence.a1CryptographicCustodyComplete).toBe(false);
    expect(evidence.a1CryptographicCustodyComplete).toBe(
      CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
    );
    expect(evidence.cri00Tracking).toBe("EXTERNAL_HOLD");
    expect(evidence.cri00Tracking).toBe(CRI04_CRI00_TRACKING);
    expect(evidence.ownerState).toBe("OWNER_UNKNOWN");
    expect(evidence.ownerState).toBe(CRI04_OWNER_STATE);
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.selfApproved).toBe(false);
    expect(evidence.nonClaims).toEqual([...CRI04_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_a1_cryptographic_custody_complete");
    expect(evidence.nonClaims).toContain("not_hybrid_label_as_security_assurance");
    expect(evidence.nonClaims).toContain("not_hybrid_assurance_complete");
    expect(evidence.nonClaims).toContain(
      "not_algorithm_name_diversity_as_math_independence",
    );
    expect(evidence.nonClaims).toContain("not_cri_05_authorized");
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.explicitlyExcluded).toContain("cri-05-crypto-agility-product");
    expect(evidence.explicitlyExcluded).toContain("hybrid-assurance-complete-claim");
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertCri04AuthorizationEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(cri04AuthorizationDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(CRI04_EVIDENCE_PATH);
  });

  it("requires execution trees and pack documents with honesty language", () => {
    assertCri04ExecutionTreesPresent(REPO);
    for (const rel of CRI04_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain("CRI_04_AUTHORIZED");
      expect(body).toMatch(/ADVANCED_NOT_COMPLETE|not.*complete/i);
      expect(body).toMatch(/EXTERNAL_HOLD/);
      expect(body).toContain("OWNER_UNKNOWN");
      expect(body).toMatch(/NOT APPROVED|not self-approve|Independent Reviewer/i);
      expect(body).toMatch(/hybrid.*(≠|!=|not).*assurance|labeling ≠|composition/i);
    }
  });
});

describe("CRI-04 hybrid assurance analysis", () => {
  it("does not treat hybrid labeling as composition-safe (concat + classical fallback)", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-04-"));
    const store = createCriStore(dir);
    const analysis = analyzeHybridAssurance(store, {
      constructions: HYBRID_DEMO_CONSTRUCTIONS.filter(
        (c) => c.id === "hybrid-concat-rsa-mlkem",
      ),
      seed: "concat-only",
    });

    expect(analysis.hybridFallacyDetected).toBe(true);
    expect(analysis.metrics.concatOnlyCount).toBe(1);
    expect(analysis.metrics.classicalFallbackCount).toBe(1);
    const c = analysis.constructions[0];
    expect(c.combiner).toBe("CONCAT_ONLY");
    expect(c.compositionRisk).toMatch(/CRITICAL|HIGH/);
    expect(c.hybridFallacySignals).toEqual(
      expect.arrayContaining(["concat-combiner-as-hybrid-assurance"]),
    );
    expect(c.claimExceedsReached).toBe(true);
    expect(analysis.reachedAssuranceCeiling).toBe("PROTOCOL");
    expect(analysis.a1CryptographicCustodyComplete).toBe(false);
    expect(analysis.nonClaims).toContain("not_hybrid_label_as_security_assurance");
  });

  it("scores X25519+ML-KEM HKDF as cross-foundation without certification claim", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-04-hkdf-"));
    const store = createCriStore(dir);
    const analysis = analyzeHybridAssurance(store, {
      constructions: HYBRID_DEMO_CONSTRUCTIONS.filter(
        (c) => c.id === "hybrid-x25519-mlkem-hkdf",
      ),
      seed: "hkdf",
    });
    const c = analysis.constructions[0];
    expect(c.crossFoundationClassicalPq).toBe(true);
    expect(c.combiner).toBe("HKDF_DOMAIN_SEPARATED");
    expect(c.distinctFoundationClasses).toEqual(
      expect.arrayContaining(["EC_DL", "LATTICE"]),
    );
    expect(c.reachedAssuranceLevels).toEqual(["UNIT", "PROTOCOL"]);
    expect(c.claimExceedsReached).toBe(false);
    expect(analysis.gaps.some((g) => /third-party certification/i.test(g))).toBe(
      true,
    );
    expect(analysis.nonClaims).toContain("not_hybrid_assurance_complete");
  });

  it("preserves CRI-03 independence fallacy for dual-lattice labeled hybrid", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-04-lattice-"));
    const store = createCriStore(dir);
    const analysis = analyzeHybridAssurance(store, {
      constructions: HYBRID_DEMO_CONSTRUCTIONS.filter(
        (c) => c.id === "hybrid-dual-lattice-labeled",
      ),
      seed: "dual-lattice",
    });

    expect(analysis.independenceFallacyPreservedFromCri03).toBe(true);
    const c = analysis.constructions[0];
    expect(c.independenceFallacyAmongPq).toBe(true);
    expect(c.crossFoundationClassicalPq).toBe(false);
    expect(c.compositionRisk).toMatch(/CRITICAL|HIGH/);
    expect(c.hybridFallacySignals).toEqual(
      expect.arrayContaining([
        "same-foundation-pq-pair-labeled-hybrid",
        "name-diversity-as-mathematical-independence",
      ]),
    );
  });

  it("demo suite surfaces hybrid fallacy and persists history when requested", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-04-demo-"));
    const store = createCriStore(dir);
    const analysis = analyzeHybridAssurance(store, {
      persist: true,
      seed: "demo-suite",
    });
    expect(analysis.metrics.constructionCount).toBe(3);
    expect(analysis.hybridFallacyDetected).toBe(true);
    expect(analysis.metrics.maxCompositionRisk).toMatch(/CRITICAL|HIGH/);
    expect(
      store.get().history.some((h) => h.kind === "HYBRID_ASSURANCE_ANALYZED"),
    ).toBe(true);
  });

  it("flags overclaimed assurance above PROTOCOL ceiling", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-04-claim-"));
    const store = createCriStore(dir);
    const analysis = analyzeHybridAssurance(store, {
      constructions: [
        {
          id: "overclaim",
          name: "Overclaimed hybrid",
          components: [
            {
              role: "CLASSICAL",
              label: "X25519",
              foundationClassCode: "EC_DL",
              quantumVulnerable: true,
            },
            {
              role: "POST_QUANTUM",
              label: "ML-KEM",
              foundationClassCode: "LATTICE",
              quantumVulnerable: false,
            },
          ],
          combiner: "HKDF_DOMAIN_SEPARATED",
          downgradeResistance: "RESISTANT_DECLARED",
          transcriptBinding: "TRANSCRIPT_BOUND",
          authenticationBinding: "TRANSCRIPT_BOUND",
          failureMode: "ABORT_BOTH",
          claimedAssuranceLevel: "THIRD_PARTY_CERTIFICATION",
        },
      ],
      seed: "overclaim",
    });
    expect(analysis.constructions[0].claimExceedsReached).toBe(true);
    expect(analysis.constructions[0].hybridFallacySignals.some((s) =>
      /THIRD_PARTY_CERTIFICATION/.test(s),
    )).toBe(true);
    expect(analysis.reachedAssuranceCeiling).toBe("PROTOCOL");
  });
});
