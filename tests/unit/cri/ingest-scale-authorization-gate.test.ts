/**
 * Continuous ingest / scale validation authorization gate — post-grant lock.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
  INGEST_SCALE_ENFORCEMENT_ACTION,
  INGEST_SCALE_EVIDENCE_PATH,
  INGEST_SCALE_GATE_RESOLUTION_STATUS,
  INGEST_SCALE_NON_CLAIMS,
  INGEST_SCALE_PACK_DOCUMENTS,
  INGEST_SCALE_PRODUCT_BASELINE,
  INGEST_SCALE_TRACK_STATE,
  INGEST_SCALE_TRACKS,
  SCALE_VALIDATION_AUTHORIZED_FORBIDDEN,
  assertIngestScaleEvidenceConsistent,
  assertIngestScaleExecutionTreesPresent,
  buildIngestScaleGateEvidence,
  ingestScaleGateDigest,
  parseIngestScaleApprovalCheckboxes,
} from "../../../cri/ingest-scale-authorization-gate";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("INGEST-SCALE authorization gate (product authorized)", () => {
  it("keeps both tracks IMPLEMENTATION_AUTHORIZED and enforcement PERMITTED", () => {
    const evidence = buildIngestScaleGateEvidence();
    expect(evidence.gateResolutionStatus).toBe(
      "INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE",
    );
    expect(evidence.gateResolutionStatus).toBe(
      INGEST_SCALE_GATE_RESOLUTION_STATUS,
    );
    expect(evidence.enforcementAction).toBe("IMPLEMENTATION_PERMITTED");
    expect(evidence.enforcementAction).toBe(INGEST_SCALE_ENFORCEMENT_ACTION);
    for (const track of INGEST_SCALE_TRACKS) {
      expect(evidence.tracks[track].state).toBe("IMPLEMENTATION_AUTHORIZED");
      expect(evidence.tracks[track].state).toBe(INGEST_SCALE_TRACK_STATE);
      expect(evidence.tracks[track].approvalEvidence).toMatch(/APPROVED/);
      expect(evidence.tracks[track].implementationArtifactsCreated).toBe(true);
      expect(evidence.tracks[track].executionTreeAbsent).toBe(false);
    }
    expect(evidence.productBaselinePreserved).toBe(INGEST_SCALE_PRODUCT_BASELINE);
    expect(evidence.nonClaims).toEqual([...INGEST_SCALE_NON_CLAIMS]);
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.nonClaims).toContain("not_continuous_ingestion_ready");
    expect(evidence.nonClaims).toContain("not_production_scale_established");
    expect(evidence.nonClaims).not.toContain("not_scale_validation_authorized");
    expect(evidence.nonClaims).not.toContain("not_continuous_ingestion_authorized");
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertIngestScaleEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(ingestScaleGateDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
    expect(onDisk.evidencePath).toBe(INGEST_SCALE_EVIDENCE_PATH);
  });

  it("pack documents exist and carry gate-resolution + IMPLEMENTATION_AUTHORIZED", () => {
    for (const rel of INGEST_SCALE_PACK_DOCUMENTS) {
      const full = path.join(REPO, rel);
      expect(existsSync(full), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain("IMPLEMENTATION_AUTHORIZED");
    }
    const resolution = readRepo("docs/ops-auth/gate-resolution.md");
    expect(resolution).toContain(INGEST_SCALE_GATE_RESOLUTION_STATUS);
    expect(resolution).toContain("NOT APPROVED");
  });

  it("keeps Request A/B APPROVED checkboxes checked", () => {
    const controls = readRepo("docs/ops-auth/authorization-request.md");
    const parsed = parseIngestScaleApprovalCheckboxes(controls);
    expect(parsed.scaleValidationApproved).toBe(true);
    expect(parsed.continuousIngestApproved).toBe(true);
    expect(controls).toContain(INGEST_SCALE_GATE_RESOLUTION_STATUS);
  });

  it("requires SCALE / INGEST execution trees while IMPLEMENTATION_AUTHORIZED", () => {
    assertIngestScaleExecutionTreesPresent(REPO);
    expect(existsSync(path.join(REPO, "docs/ops-scale"))).toBe(true);
    expect(existsSync(path.join(REPO, "docs/ops-ingest"))).toBe(true);
  });

  it("pack-local gate status JSON agrees with IMPLEMENTATION_AUTHORIZED", () => {
    const raw = JSON.parse(
      readRepo("docs/ops-auth/authorization-gate-status.json"),
    ) as {
      gateResolutionStatus: string;
      enforcementAction: string;
      tracks: Record<
        string,
        { state: string; implementationArtifactsCreated: boolean }
      >;
    };
    expect(raw.gateResolutionStatus).toBe(INGEST_SCALE_GATE_RESOLUTION_STATUS);
    expect(raw.enforcementAction).toBe(INGEST_SCALE_ENFORCEMENT_ACTION);
    expect(raw.tracks["SCALE-VALIDATION"].state).toBe(INGEST_SCALE_TRACK_STATE);
    expect(raw.tracks["CONTINUOUS-INGEST"].state).toBe(INGEST_SCALE_TRACK_STATE);
    expect(raw.tracks["SCALE-VALIDATION"].implementationArtifactsCreated).toBe(
      true,
    );
    expect(raw.tracks["CONTINUOUS-INGEST"].implementationArtifactsCreated).toBe(
      true,
    );
  });

  it("preserves ASSURANCE-BOUNDARY non-certification language", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
    expect(boundary.length).toBeGreaterThan(100);
  });

  it("forbids positive readiness claims in gate pack", () => {
    for (const rel of INGEST_SCALE_PACK_DOCUMENTS) {
      const body = readRepo(rel);
      // Prohibition / negation mentions of forbidden tokens are allowed.
      // Positive status cells / readiness prose are not.
      expect(body).not.toMatch(
        /\|\s*\*{0,2}`?CONTINUOUS_INGESTION_READY`?\*{0,2}\s*\|/,
      );
      expect(body).not.toMatch(
        /\|\s*\*{0,2}`?SCALE_VALIDATION_AUTHORIZED`?\*{0,2}\s*\|/,
      );
      expect(body).not.toMatch(/continuous ingestion is ready/i);
      expect(body).not.toMatch(/\bis enterprise ready\b/i);
      expect(body).not.toContain("PHASE_3_AUTHORIZED");
      expect(body).not.toContain("BENCH_03_AUTHORIZED");
    }
    const shared = readRepo("docs/ops-auth/shared-constraints.md");
    expect(shared).toContain(CONTINUOUS_INGESTION_READY_FORBIDDEN);
    expect(shared).toContain(SCALE_VALIDATION_AUTHORIZED_FORBIDDEN);
    expect(shared).toMatch(/Forbidden positive status tokens/i);
    expect(INGEST_SCALE_NON_CLAIMS).toContain("not_continuous_ingestion_ready");
  });

  it("separates BENCH-03 from product SCALE-VALIDATION", () => {
    const readme = readRepo("docs/ops-auth/README.md");
    const proposal = readRepo("docs/ops-auth/scale-validation-boundary-proposal.md");
    expect(readme).toMatch(/BENCH-03/);
    expect(readme).toMatch(/distinct/i);
    expect(proposal).toMatch(/does \*\*not\*\* approve the other/i);
  });
});
