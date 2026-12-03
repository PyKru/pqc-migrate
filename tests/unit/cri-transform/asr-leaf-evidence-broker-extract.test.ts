import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER,
  CRI_TRANSFORM_ASSURANCE_LEAF_EVIDENCE_BROKER_SLICE,
  signBrokerRequest,
  verifyBrokerRequest,
  EvidenceBrokerClient,
  sha256Hex,
} from "../../../capabilities/assurance";
import {
  signBrokerRequest as FromCvr,
  verifyBrokerRequest as VerifyFromCvr,
  EvidenceBrokerClient as ClientFromCvr,
  sha256Hex as ShaFromCvr,
} from "../../../cvr/evidence-broker";
import {
  signBrokerRequest as FromAuth,
  verifyBrokerRequest as VerifyFromAuth,
} from "../../../cvr/evidence-broker/auth";
import {
  signBrokerRequest as FromLeaf,
  verifyBrokerRequest as VerifyFromLeaf,
  EvidenceBrokerClient as ClientFromLeaf,
  sha256Hex as ShaFromLeaf,
} from "../../../capabilities/assurance/evidence-broker";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_EVIDENCE_BROKER_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_EVIDENCE_BROKER_SLICE, () => {
  it("records a reversible Assurance evidence-broker directory extract with compat barrel metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_EVIDENCE_BROKER_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.moduleId).toBe(
      "evidence-broker",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.fromPath).toBe(
      "cvr/evidence-broker/",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.toPath).toBe(
      "capabilities/assurance/evidence-broker/",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.status).toBe(
      "LEAF_EXTRACT",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.movesPerformed).toBe(
      true,
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.directoryExtract).toBe(
      true,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.reversible).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.weakensEvidenceIsolation,
    ).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.weakensIdentityAuth).toBe(
      false,
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.rewritesAssuranceVerdicts,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.reopensCri00ExternalHold,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.inventsAcceptedRiskOwners,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin compat barrel", () => {
    const leafDir = path.join(
      process.cwd(),
      "capabilities/assurance/evidence-broker",
    );
    const oldDir = path.join(process.cwd(), "cvr/evidence-broker");
    for (const name of [
      "index.ts",
      "auth.ts",
      "client.ts",
      "server.ts",
      "store.ts",
      "types.ts",
    ]) {
      expect(fs.existsSync(path.join(leafDir, name))).toBe(true);
      expect(fs.existsSync(path.join(oldDir, name))).toBe(true);
    }
    const leafAuth = fs.readFileSync(path.join(leafDir, "auth.ts"), "utf8");
    const oldAuth = fs.readFileSync(path.join(oldDir, "auth.ts"), "utf8");
    const oldIndex = fs.readFileSync(path.join(oldDir, "index.ts"), "utf8");
    expect(leafAuth).toMatch(/export function signBrokerRequest/);
    expect(leafAuth).toMatch(/export function verifyBrokerRequest/);
    expect(oldAuth).not.toMatch(/export function signBrokerRequest/);
    expect(oldAuth).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/evidence-broker\/auth["']/,
    );
    expect(oldAuth).toMatch(/Compatibility re-export/);
    expect(oldIndex).toMatch(/Compatibility re-export/);
    expect(oldIndex).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/evidence-broker["']/,
    );
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(signBrokerRequest).toBe(FromCvr);
    expect(signBrokerRequest).toBe(FromAuth);
    expect(signBrokerRequest).toBe(FromLeaf);
    expect(verifyBrokerRequest).toBe(VerifyFromCvr);
    expect(verifyBrokerRequest).toBe(VerifyFromAuth);
    expect(verifyBrokerRequest).toBe(VerifyFromLeaf);
    expect(EvidenceBrokerClient).toBe(ClientFromCvr);
    expect(EvidenceBrokerClient).toBe(ClientFromLeaf);
    expect(sha256Hex).toBe(ShaFromCvr);
    expect(sha256Hex).toBe(ShaFromLeaf);

    const mac = signBrokerRequest("token", "body", "1");
    expect(typeof mac).toBe("string");
    expect(mac).toMatch(/^[a-f0-9]{64}$/);
    expect(sha256Hex(Buffer.from("x"))).toMatch(/^[a-f0-9]{64}$/);
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B71 tip was 525; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(525);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(31);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
