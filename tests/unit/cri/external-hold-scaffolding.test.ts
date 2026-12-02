/**
 * EXTERNAL_HOLD / FORBIDDEN honesty scaffolding — residual ranks 6–9, 11.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  EXTERNAL_HOLD_ENGINEERING_SLICE,
  EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS,
  EXTERNAL_HOLD_NON_CLAIMS,
  EXTERNAL_HOLD_PACK_DOCUMENTS,
  EXTERNAL_HOLD_RESIDUALS,
  EXTERNAL_HOLD_SCAFFOLDING_STATUS,
  EXTERNAL_HOLD_SELF_CHECK,
  assertExternalHoldPackDocumentsPresent,
  assertExternalHoldScaffoldingEvidenceConsistent,
  buildExternalHoldScaffoldingEvidence,
  externalHoldScaffoldingDigest,
} from "../../../cri/external-hold-scaffolding";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("EXTERNAL_HOLD honesty scaffolding lock", () => {
  it("locks scaffolding complete without resolving holds or inventing owners", () => {
    const evidence = buildExternalHoldScaffoldingEvidence();
    expect(evidence.engineeringSlice).toBe(EXTERNAL_HOLD_ENGINEERING_SLICE);
    expect(evidence.scaffoldingStatus).toBe(
      EXTERNAL_HOLD_SCAFFOLDING_STATUS,
    );
    expect(evidence.scaffoldingStatus).toBe(
      "EXTERNAL_HOLD_HONESTY_SCAFFOLDING_COMPLETE",
    );
    expect(evidence.selfCheck).toBe(EXTERNAL_HOLD_SELF_CHECK);
    expect(evidence.selfCheck).toBe("NOT APPROVED");
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.ownerVerifiedCount).toBe(0);
    expect(evidence.holdoutSealed).toBe(false);
    expect(evidence.a1CryptographicCustodyComplete).toBe(false);
    expect(evidence.hybridAssuranceComplete).toBe(false);
    expect(evidence.cryptographicAgilityComplete).toBe(false);
    expect(evidence.autoProductionCertReplaceEnabled).toBe(false);
    expect(evidence.nonClaims).toEqual([...EXTERNAL_HOLD_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_cri_00_owners_invented");
    expect(evidence.nonClaims).toContain("not_accepted_risk_recorded");
    expect(evidence.nonClaims).toContain("not_bench_02_holdout_sealed");
    expect(evidence.nonClaims).toContain("not_a1_cryptographic_custody_complete");
    expect(evidence.nonClaims).toContain("not_hybrid_assurance_complete");
    expect(evidence.nonClaims).toContain("not_cryptographic_agility_complete");
    expect(evidence.nonClaims).toContain("not_auto_production_cert_replace");
    expect(evidence.nonClaims).toContain("not_self_approved");
  });

  it("covers residual ranks 6–9 and 11 with EXTERNAL_HOLD or FORBIDDEN", () => {
    const ranks = EXTERNAL_HOLD_RESIDUALS.map((r) => r.backlogRank);
    expect(ranks).toEqual([6, 7, 8, 9, 11]);
    expect(EXTERNAL_HOLD_RESIDUALS).toHaveLength(5);

    const byId = Object.fromEntries(
      EXTERNAL_HOLD_RESIDUALS.map((r) => [r.id, r]),
    );

    expect(byId["CRI-00-ORG-DISP"].holdClass).toBe("EXTERNAL_HOLD");
    expect(byId["CRI-00-ORG-DISP"].lockedTokens).toContain("EXTERNAL_HOLD");
    expect(byId["CRI-00-ORG-DISP"].lockedTokens).toContain("OWNER_UNKNOWN");
    expect(byId["CRI-00-ORG-DISP"].lockedTokens).toContain("ACCEPTED_RISK=0");
    expect(byId["CRI-00-ORG-DISP"].tipStatus).toBe(
      "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE",
    );

    expect(byId["BENCH-02-HOLDOUT-SEAL"].holdClass).toBe("EXTERNAL_HOLD");
    expect(byId["BENCH-02-HOLDOUT-SEAL"].lockedTokens).toContain("NOT_SEALED");
    expect(byId["BENCH-02-HOLDOUT-SEAL"].tipStatus).toBe(
      "BENCHMARK_REMEDIATION_REQUIRED",
    );

    expect(byId["N-CRCR7-A1-CUSTODY-COMPLETE"].holdClass).toBe("EXTERNAL_HOLD");
    expect(byId["N-CRCR7-A1-CUSTODY-COMPLETE"].lockedTokens).toContain(
      "ADVANCED_NOT_COMPLETE",
    );
    expect(byId["N-CRCR7-A1-CUSTODY-COMPLETE"].tipStatus).toContain(
      "ADVANCED_NOT_COMPLETE",
    );

    expect(byId["HYBRID-AGILITY-COMPLETE"].holdClass).toBe("EXTERNAL_HOLD");
    expect(byId["HYBRID-AGILITY-COMPLETE"].workerMustNot).toContain(
      "claim_hybrid_assurance_complete",
    );
    expect(byId["HYBRID-AGILITY-COMPLETE"].workerMustNot).toContain(
      "claim_cryptographic_agility_complete",
    );

    expect(byId["AUTO-PRODUCTION-CERT-REPLACE"].holdClass).toBe("FORBIDDEN");
    expect(byId["AUTO-PRODUCTION-CERT-REPLACE"].lockedTokens).toContain(
      "FORBIDDEN",
    );
    expect(byId["AUTO-PRODUCTION-CERT-REPLACE"].tipStatus).toBe(
      "OPERATOR_AUTHORIZED_ONLY_NEVER_AUTO",
    );
  });

  it("pins forbidden claim tokens that must never be tip status claims", () => {
    expect(EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS).toContain(
      "CRI_00_RESIDUAL_DISPOSITION_COMPLETE",
    );
    expect(EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS).toContain(
      "HOLDOUT_SEALED_BY_WORKER",
    );
    expect(EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS).toContain(
      "A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE",
    );
    expect(EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS).toContain(
      "HYBRID_ASSURANCE_COMPLETE",
    );
    expect(EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS).toContain(
      "CRYPTOGRAPHIC_AGILITY_COMPLETE",
    );
    expect(EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS).toContain(
      "AUTO_PRODUCTION_CERT_REPLACE_ENABLED",
    );

    const packBodies = EXTERNAL_HOLD_PACK_DOCUMENTS.map(readRepo).join("\n");
    for (const token of EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS) {
      // Pack may name the token as forbidden; must not claim it enabled/true.
      expect(packBodies).not.toMatch(
        new RegExp(`${token}\\s*[:=]\\s*true`, "i"),
      );
    }
    expect(packBodies).not.toMatch(
      /\|\s*`?(CRI_00_RESIDUAL_DISPOSITION_COMPLETE|A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE|HYBRID_ASSURANCE_COMPLETE|CRYPTOGRAPHIC_AGILITY_COMPLETE)`?\s*\|\s*\*\*?(Yes|Complete|true)/i,
    );
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertExternalHoldScaffoldingEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(externalHoldScaffoldingDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(
      "docs/evidence/cri/external-hold-scaffolding.json",
    );
  });

  it("requires pack documents with EXTERNAL_HOLD / FORBIDDEN honesty language", () => {
    assertExternalHoldPackDocumentsPresent(REPO);
    for (const rel of EXTERNAL_HOLD_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain("EXTERNAL_HOLD_HONESTY_SCAFFOLDING_COMPLETE");
      expect(body).toContain("EXTERNAL_HOLD");
      expect(body).toContain("FORBIDDEN");
      expect(body).toContain("OWNER_UNKNOWN");
      expect(body).toMatch(/ACCEPTED_RISK/);
      expect(body).toContain("NOT_SEALED");
      expect(body).toMatch(/ADVANCED_NOT_COMPLETE/);
      expect(body).toMatch(/hybrid|agility/i);
      expect(body).toMatch(/auto.?replace|auto production|cert\/key replace/i);
      expect(body).toMatch(/NOT APPROVED|not self-approve|Independent Reviewer/i);
      expect(body).not.toMatch(/ACCEPTED_RISK\s*=\s*[1-9]/);
      expect(body).not.toMatch(
        /(?<!not\s)(?<!≠\s)A1 cryptographic custody (is |remains )?complete\b/i,
      );
      expect(body).toMatch(/≠.*complete|not.*complete|ADVANCED_NOT_COMPLETE/i);
    }
  });

  it("master roadmap cites external-hold scaffolding without resolving holds", () => {
    const roadmap = readRepo(
      "docs/roadmap/pqc-migration-platform-master-roadmap.md",
    );
    expect(roadmap).toMatch(/EXTERNAL_HOLD_HONESTY_SCAFFOLDING_COMPLETE|external-holds/);
    expect(roadmap).toMatch(/EXTERNAL_HOLD/);
    expect(roadmap).toMatch(/OWNER_UNKNOWN|ACCEPTED_RISK/);
    expect(roadmap).toMatch(/NOT_SEALED|ADVANCED_NOT_COMPLETE/);
    expect(roadmap).not.toMatch(/ACCEPTED_RISK\s*=\s*[1-9]/);
  });

  it("docs README indexes external-holds pack", () => {
    const readme = readRepo("docs/README.md");
    expect(readme).toMatch(/external-holds/);
    expect(readme).toMatch(/EXTERNAL_HOLD|FORBIDDEN/);
  });
});
