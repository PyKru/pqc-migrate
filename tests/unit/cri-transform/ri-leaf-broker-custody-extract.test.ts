import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY,
  CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE,
  issueBrokerCustodyReceipt,
  verifyBrokerCustodyReceipt,
  extractBrokerEvidenceId,
  extractBrokerCustodyReceiptParts,
  sourceHasLiveBrokerVerifiedCustody,
  CriDomainError,
} from "../../../capabilities/ri";
import {
  issueBrokerCustodyReceipt as fromCri,
  verifyBrokerCustodyReceipt as verifyFromCri,
  extractBrokerEvidenceId as extractIdFromCri,
  sourceHasLiveBrokerVerifiedCustody as liveFromCri,
} from "../../../cri/broker-custody-receipt";
import {
  issueBrokerCustodyReceipt as fromLeaf,
  verifyBrokerCustodyReceipt as verifyFromLeaf,
} from "../../../capabilities/ri/broker-custody-receipt";
import {
  CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

const TOKEN = "broker-token-xxxxxxxx";

describe(CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE, () => {
  it("records a reversible broker-custody leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY.moduleId).toBe(
      "broker-custody-receipt",
    );
    expect(CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY.fromPath).toBe(
      "cri/broker-custody-receipt.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY.toPath).toBe(
      "capabilities/ri/broker-custody-receipt.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY.movesPerformed).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY.reversible).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY.expandsCri0102AssuranceClaims).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/broker-custody-receipt.ts",
    );
    const oldPath = path.join(process.cwd(), "cri/broker-custody-receipt.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function issueBrokerCustodyReceipt/);
    expect(leafSrc).toMatch(/from ["']\.\/errors["']/);
    expect(oldSrc).not.toMatch(/export function issueBrokerCustodyReceipt/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/broker-custody-receipt["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same function identity and custody crypto", () => {
    expect(issueBrokerCustodyReceipt).toBe(fromCri);
    expect(issueBrokerCustodyReceipt).toBe(fromLeaf);
    expect(verifyBrokerCustodyReceipt).toBe(verifyFromCri);
    expect(verifyBrokerCustodyReceipt).toBe(verifyFromLeaf);
    expect(extractBrokerEvidenceId).toBe(extractIdFromCri);
    expect(sourceHasLiveBrokerVerifiedCustody).toBe(liveFromCri);

    const evidenceId = `evd-${"a".repeat(32)}`;
    const digest = "b".repeat(64);
    const issuedAt = "2026-12-02T00:00:00.000Z";
    const mac = issueBrokerCustodyReceipt(TOKEN, evidenceId, digest, issuedAt);
    expect(mac).toHaveLength(64);
    expect(
      verifyBrokerCustodyReceipt(TOKEN, {
        evidenceId,
        digest,
        issuedAt,
        receiptMac: mac,
      }),
    ).toBe(true);
    expect(() =>
      issueBrokerCustodyReceipt(TOKEN, "bad-id", digest, issuedAt),
    ).toThrow(CriDomainError);

    const source = {
      provenance: {
        retrievalMethod: "evidence-broker-custody",
        notes: [
          `brokerEvidenceId=${evidenceId}`,
          `brokerCustodyDigest=${digest}`,
          `brokerCustodyIssuedAt=${issuedAt}`,
          `brokerCustodyReceipt=v1:${mac}`,
        ],
      },
    };
    expect(extractBrokerCustodyReceiptParts(source)?.receiptMac).toBe(mac);
    expect(sourceHasLiveBrokerVerifiedCustody(source, TOKEN)).toBe(true);
    expect(sourceHasLiveBrokerVerifiedCustody(source, undefined)).toBe(false);
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B21 tip was 429; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(429);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(4);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
