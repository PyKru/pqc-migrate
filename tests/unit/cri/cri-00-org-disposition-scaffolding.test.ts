/**
 * CRI-00 org disposition scaffolding — verified handoff + org must-fill honesty.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CRI_00_ENGINEERING_DISPOSITION_STATUS,
  CRI_00_FINDING_IDS,
  CRI_00_RESIDUAL_DISPOSITION_STATUS,
  CRI_00_TRACKING_STATUS,
  cri00ResidualDispositionDigest,
} from "../../../cri/cri-00-residual-disposition";
import {
  CRI_00_HANDOFF_LIFECYCLE_HIGHEST_EVIDENCED,
  CRI_00_HANDOFF_SUBMISSION_STATUS,
  CRI_00_ORG_AUTHORITY_ACK_FILL_FIELDS,
  CRI_00_ORG_AUTHORITY_DECISION_FILL_FIELDS,
  CRI_00_ORG_AUTHORITY_OWNER_FILL_FIELDS,
  CRI_00_ORG_AUTHORITY_TRANSMISSION_FILL_FIELDS,
  CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS,
  CRI_00_ORG_DISP_NON_CLAIMS,
  CRI_00_ORG_DISP_PACK_DOCUMENTS,
  assertCri00OrgDispositionScaffoldingEvidenceConsistent,
  buildCri00OrgDispositionScaffoldingEvidence,
  cri00OrgDispositionScaffoldingDigest,
} from "../../../cri/cri-00-org-disposition-scaffolding";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("CRI-00 org disposition scaffolding lock", () => {
  it("keeps disposition incomplete and never invents owners or ACCEPTED_RISK", () => {
    const evidence = buildCri00OrgDispositionScaffoldingEvidence();
    expect(evidence.scaffoldingStatus).toBe(
      "CRI_00_ORG_DISPOSITION_SCAFFOLDING_COMPLETE",
    );
    expect(evidence.scaffoldingStatus).toBe(
      CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS,
    );
    expect(evidence.residualDispositionStatus).toBe(
      CRI_00_RESIDUAL_DISPOSITION_STATUS,
    );
    expect(evidence.residualDispositionStatus).toBe(
      "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE",
    );
    expect(evidence.engineeringHonestyStatus).toBe(
      CRI_00_ENGINEERING_DISPOSITION_STATUS,
    );
    expect(evidence.trackingStatus).toBe(CRI_00_TRACKING_STATUS);
    expect(evidence.acceptedRiskCount).toBe(0);
    expect(evidence.ownerVerifiedCount).toBe(0);
    expect(evidence.nonClaims).toEqual([...CRI_00_ORG_DISP_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_owners_invented");
    expect(evidence.nonClaims).toContain("not_accepted_risk");
    expect(evidence.nonClaims).toContain("not_self_approved");
  });

  it("wires verified handoff fields to evidenced states only", () => {
    const { verifiedHandoff } = buildCri00OrgDispositionScaffoldingEvidence();
    expect(verifiedHandoff.packageAuthored).toBe(true);
    expect(verifiedHandoff.submissionStatus).toBe(
      CRI_00_HANDOFF_SUBMISSION_STATUS,
    );
    expect(verifiedHandoff.submissionStatus).toBe("SUBMISSION_UNVERIFIED");
    expect(verifiedHandoff.lifecycleHighestEvidenced).toBe(
      CRI_00_HANDOFF_LIFECYCLE_HIGHEST_EVIDENCED,
    );
    expect(verifiedHandoff.lifecycleHighestEvidenced).toBe("PACKAGE_AUTHORED");
    expect(verifiedHandoff.submittedEvidenced).toBe(false);
    expect(verifiedHandoff.deliveredEvidenced).toBe(false);
    expect(verifiedHandoff.humanAcknowledgedEvidenced).toBe(false);
    expect(verifiedHandoff.ownerAssignedEvidenced).toBe(false);
    expect(verifiedHandoff.decisionReceivedEvidenced).toBe(false);
    expect(verifiedHandoff.acknowledgmentsRecorded).toBe(0);
    expect(verifiedHandoff.ownerAssignmentsRecorded).toBe(0);
    expect(verifiedHandoff.decisionsReceivedCount).toBe(0);
    expect(verifiedHandoff.trackerAppointmentRouteOnly).toBe(true);
    expect(verifiedHandoff.silenceIsNotAcceptedRisk).toBe(true);
  });

  it("documents org-authority must-fill schema with empty placeholders", () => {
    const { orgAuthorityMustFill } =
      buildCri00OrgDispositionScaffoldingEvidence();
    expect(orgAuthorityMustFill.findings).toEqual([...CRI_00_FINDING_IDS]);
    expect(orgAuthorityMustFill.perFindingDecisionFields).toEqual([
      ...CRI_00_ORG_AUTHORITY_DECISION_FILL_FIELDS,
    ]);
    expect(orgAuthorityMustFill.ownerAssignmentFields).toEqual([
      ...CRI_00_ORG_AUTHORITY_OWNER_FILL_FIELDS,
    ]);
    expect(orgAuthorityMustFill.acknowledgmentFields).toEqual([
      ...CRI_00_ORG_AUTHORITY_ACK_FILL_FIELDS,
    ]);
    expect(orgAuthorityMustFill.transmissionFields).toEqual([
      ...CRI_00_ORG_AUTHORITY_TRANSMISSION_FILL_FIELDS,
    ]);
    for (const id of CRI_00_FINDING_IDS) {
      const row = orgAuthorityMustFill.openFindingPlaceholders[id];
      expect(row.status).toBe("OPEN_AWAITING_ORG_AUTHORITY");
      expect(row.ownerState).toBe("OWNER_UNKNOWN");
      expect(row.decisionStatus).toBe("PENDING_AUTHORITY");
      expect(row.exactDecision).toBeNull();
      expect(row.acceptedRisk).toBe(false);
      expect(row.filledByEngineering).toBe(false);
    }
  });

  it("pins engineering honesty digest without rewriting it", () => {
    const evidence = buildCri00OrgDispositionScaffoldingEvidence();
    expect(evidence.pinnedEngineeringHonesty.evidencePath).toBe(
      "docs/evidence/cri/cri-00-residual-disposition.json",
    );
    expect(evidence.pinnedEngineeringHonesty.digest).toBe(
      cri00ResidualDispositionDigest(),
    );
    expect(evidence.pinnedEngineeringHonesty.digest).toMatch(/^[a-f0-9]{64}$/);
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertCri00OrgDispositionScaffoldingEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(cri00OrgDispositionScaffoldingDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
  });

  it("pack documents exist and preserve incomplete disposition + scaffolding", () => {
    for (const rel of CRI_00_ORG_DISP_PACK_DOCUMENTS) {
      const full = path.join(REPO, rel);
      expect(existsSync(full), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain("CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE");
    }
    const scaffolding = readRepo(
      "docs/cvr-01/cri-00/org-disposition-scaffolding.md",
    );
    expect(scaffolding).toContain(CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS);
    expect(scaffolding).toContain("NOT APPROVED");
    expect(scaffolding).toContain("SUBMISSION_UNVERIFIED");
    expect(scaffolding).toContain("OWNER_UNKNOWN");
    expect(scaffolding).toMatch(/must fill|org authority must/i);
    expect(scaffolding).toContain("Never invent owners or `ACCEPTED_RISK`");
  });

  it("does not invent ACCEPTED_RISK or named owners in scaffolding evidence", () => {
    const raw = readRepo(
      "docs/evidence/cri/cri-00-org-disposition-scaffolding.json",
    );
    const json = JSON.parse(raw) as {
      acceptedRiskCount: number;
      ownerVerifiedCount: number;
      verifiedHandoff: { decisionsReceivedCount: number };
      orgAuthorityMustFill: {
        openFindingPlaceholders: Record<string, { ownerState: string }>;
      };
    };
    expect(json.acceptedRiskCount).toBe(0);
    expect(json.ownerVerifiedCount).toBe(0);
    expect(json.verifiedHandoff.decisionsReceivedCount).toBe(0);
    expect(raw).not.toMatch(/"ACCEPTED_RISK"/);
    for (const id of CRI_00_FINDING_IDS) {
      expect(json.orgAuthorityMustFill.openFindingPlaceholders[id].ownerState).toBe(
        "OWNER_UNKNOWN",
      );
    }
  });
});
