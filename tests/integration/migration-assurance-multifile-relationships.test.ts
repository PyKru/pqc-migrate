/**
 * CRI-MIGRATION-02 — multi-file relationship evidence + lifecycle honesty.
 * Lab fixtures only (examples/migration-demo-app). No production migration.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  approvalImpliesVerified,
  assuranceCompleteImpliesCvrResolved,
  createLabMultifileRelationship,
  discoveredImpliesVerified,
  DISTINCT_LIFECYCLE_MACHINES,
  labSubjectBinding,
  MultifileRelationshipError,
  planImpliesExecution,
  recommendationImpliesApproval,
  runAssuranceMigration,
  subjectBindingFingerprint,
  verifyAssuranceStore,
  verifyMultifileRelationship,
  writeMultifileRelationship,
  normalizeSubjectBinding,
} from "../../migration/assurance";
import {
  planningImpliesExecution,
  pqmFacadeAuthorizesProductionMigration,
} from "../../capabilities/pqc_migration/boundary";

const DEMO = path.resolve("examples/migration-demo-app");

function tmpRoot(): string {
  return mkdtempSync(path.join(tmpdir(), "pqc-mf-rel-"));
}

function demoMembers() {
  return [
    {
      memberId: "cert",
      absolutePath: path.join(DEMO, "keys/api.crt"),
      relativePath: "keys/api.crt",
      role: "certificate",
    },
    {
      memberId: "tls",
      absolutePath: path.join(DEMO, "tls/nginx.conf"),
      relativePath: "tls/nginx.conf",
      role: "tls-config",
    },
    {
      memberId: "app",
      absolutePath: path.join(DEMO, "apps/payment-api.properties"),
      relativePath: "apps/payment-api.properties",
      role: "application-config",
    },
  ];
}

function memberBytes() {
  const map = new Map<string, Buffer>();
  for (const m of demoMembers()) {
    map.set(m.memberId, readFileSync(m.absolutePath));
  }
  return map;
}

describe("CRI-MIGRATION-02 multifile relationship assurance", () => {
  it("keeps lifecycle honesty locks hard-false", () => {
    expect(recommendationImpliesApproval()).toBe(false);
    expect(planImpliesExecution()).toBe(false);
    expect(approvalImpliesVerified()).toBe(false);
    expect(discoveredImpliesVerified()).toBe(false);
    expect(assuranceCompleteImpliesCvrResolved()).toBe(false);
    expect(planningImpliesExecution()).toBe(false);
    expect(pqmFacadeAuthorizesProductionMigration()).toBe(false);
    expect(DISTINCT_LIFECYCLE_MACHINES.cvrCase).toMatch(/CvrCaseState/);
    expect(DISTINCT_LIFECYCLE_MACHINES.assuranceStages).toMatch(
      /AssuranceStage/,
    );
  });

  it("records cross-file digests from lab fixtures and verifies complete set", () => {
    const binding = labSubjectBinding("mf-co-migrate");
    const rel = createLabMultifileRelationship({
      relationshipId: "rel-demo-co-migrate",
      relationKind: "co-migrates",
      members: demoMembers(),
      subjectBinding: binding,
      evidenceRefs: ["lab:migration-demo-app"],
      createdAt: "2026-12-03T00:00:00.000Z",
    });
    expect(rel.synthetic).toBe(true);
    expect(rel.members).toHaveLength(3);
    expect(rel.recommendationImpliesApproval).toBe(false);
    expect(rel.approvalImpliesVerified).toBe(false);
    expect(rel.completeRelationshipImpliesProductionCutover).toBe(false);
    expect(rel.subjectBindingFingerprint).toBe(
      subjectBindingFingerprint(normalizeSubjectBinding(binding)),
    );

    const ok = verifyMultifileRelationship({
      evidence: rel,
      memberBytesById: memberBytes(),
      expectedSubjectBindingFingerprint: rel.subjectBindingFingerprint,
    });
    expect(ok.ok).toBe(true);
  });

  it("adversarial: incomplete member set fails closed", () => {
    const binding = labSubjectBinding("mf-incomplete");
    const rel = createLabMultifileRelationship({
      relationshipId: "rel-incomplete",
      relationKind: "co-migrates",
      members: demoMembers(),
      subjectBinding: binding,
      createdAt: "2026-12-03T00:00:00.000Z",
    });
    const partial = memberBytes();
    partial.delete("tls");
    const bad = verifyMultifileRelationship({
      evidence: rel,
      memberBytesById: partial,
    });
    expect(bad.ok).toBe(false);
    expect(bad.detail).toMatch(/incomplete|no bytes for tls/i);
  });

  it("adversarial: rewritten digest fails closed", () => {
    const binding = labSubjectBinding("mf-digest");
    const rel = createLabMultifileRelationship({
      relationshipId: "rel-digest",
      relationKind: "protects",
      members: demoMembers(),
      subjectBinding: binding,
      createdAt: "2026-12-03T00:00:00.000Z",
    });
    const tampered = memberBytes();
    tampered.set("cert", Buffer.from("forged-cert-bytes"));
    const bad = verifyMultifileRelationship({
      evidence: rel,
      memberBytesById: tampered,
    });
    expect(bad.ok).toBe(false);
    expect(bad.detail).toMatch(/digest mismatch/i);
  });

  it("adversarial: non-synthetic subject binding refused at create", () => {
    expect(() =>
      createLabMultifileRelationship({
        relationshipId: "rel-prod-claim",
        relationKind: "co-migrates",
        members: demoMembers(),
        subjectBinding: {
          assessmentId: "a",
          assetId: "b",
          findingId: "c",
          boundAt: "2026-01-01T00:00:00.000Z",
          // synthetic omitted — not lab
        },
      }),
    ).toThrow(MultifileRelationshipError);
  });

  it("adversarial: relationship / recommendation does not imply approval or verified", () => {
    // Presence of a complete lab relationship must not flip honesty helpers.
    const binding = labSubjectBinding("mf-no-approve");
    const rel = createLabMultifileRelationship({
      relationshipId: "rel-no-approve",
      relationKind: "depends-on",
      members: demoMembers(),
      subjectBinding: binding,
      createdAt: "2026-12-03T00:00:00.000Z",
    });
    expect(verifyMultifileRelationship({
      evidence: rel,
      memberBytesById: memberBytes(),
    }).ok).toBe(true);
    expect(recommendationImpliesApproval()).toBe(false);
    expect(approvalImpliesVerified()).toBe(false);
    expect(rel.approvalImpliesVerified).toBe(false);
  });

  it("wires relationship into assurance store verify (happy + require)", () => {
    const binding = labSubjectBinding("mf-store-wire");
    const root = tmpRoot();
    const run = runAssuranceMigration({
      root,
      operationId: "op-mf-001",
      plaintext: "lab-multifile-payload",
      subjectBinding: binding,
    });
    expect(run.status).toBe("completed");

    const rel = createLabMultifileRelationship({
      relationshipId: "rel-store-wire",
      relationKind: "co-migrates",
      members: demoMembers(),
      subjectBinding: binding,
      evidenceRefs: [`store:${run.storePath}`],
      createdAt: "2026-12-03T00:00:00.000Z",
    });
    writeMultifileRelationship(run.storePath, rel);

    const ok = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-mf-001",
      expectedAssessmentId: binding.assessmentId,
      expectedAssetId: binding.assetId,
      requireMultifileRelationship: true,
      multifileMemberBytesById: memberBytes(),
    });
    expect(ok.outcome).toBe("verification_true");
    expect(
      ok.checks.some(
        (c) => c.id === "multifile-relationship" && c.ok === true,
      ),
    ).toBe(true);
  });

  it("adversarial: relationship present without member bytes fails verify", () => {
    const binding = labSubjectBinding("mf-store-nobytes");
    const run = runAssuranceMigration({
      root: tmpRoot(),
      operationId: "op-mf-nobytes",
      plaintext: "x",
      subjectBinding: binding,
    });
    const rel = createLabMultifileRelationship({
      relationshipId: "rel-nobytes",
      relationKind: "co-migrates",
      members: demoMembers(),
      subjectBinding: binding,
      createdAt: "2026-12-03T00:00:00.000Z",
    });
    writeMultifileRelationship(run.storePath, rel);

    const bad = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-mf-nobytes",
      requireMultifileRelationship: true,
      // intentionally omit multifileMemberBytesById
    });
    expect(bad.ok).toBe(false);
    expect(bad.detail).toMatch(/incomplete multifile relationship/i);
  });

  it("adversarial: forged honesty flag on disk fails closed", () => {
    const binding = labSubjectBinding("mf-forge-flag");
    const rel = createLabMultifileRelationship({
      relationshipId: "rel-forge",
      relationKind: "co-migrates",
      members: demoMembers(),
      subjectBinding: binding,
      createdAt: "2026-12-03T00:00:00.000Z",
    });
    const dir = tmpRoot();
    const forged = {
      ...rel,
      approvalImpliesVerified: true as unknown as false,
    };
    writeFileSync(
      path.join(dir, "forged.json"),
      JSON.stringify(forged),
      "utf8",
    );
    // parse via verifyMultifileRelationship honesty assert path
    expect(() =>
      verifyMultifileRelationship({
        evidence: forged as typeof rel,
        memberBytesById: memberBytes(),
      }),
    ).not.toThrow();
    const report = verifyMultifileRelationship({
      evidence: forged as typeof rel,
      memberBytesById: memberBytes(),
    });
    expect(report.ok).toBe(false);
    expect(report.detail).toMatch(/honesty/i);
  });
});
