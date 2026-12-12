/**
 * CRI-ENTERPRISE-TRANSFORM-02 W8 — reassess YES-feed ranking parity.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
  buildReassessEvidenceEnvelope,
  reassessDiscoveryInventory,
  runDiscovery,
  validateReassessEvidenceEnvelope,
} from "../../../discovery";

const LAB = path.resolve("examples/discovery-lab");

describe("CRI-ENTERPRISE-TRANSFORM-02 reassess YES ranking feed parity", () => {
  it("applies ranking feed through reassess when authorize token is YES", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["certificates", "ssh", "source-code"],
    });
    const storeRoot = mkdtempSync(path.join(tmpdir(), "reassess-yes-"));
    const result = reassessDiscoveryInventory(inventory, {
      rootPath: LAB,
      riskPosture: "baseline",
      includeRi: true,
      repoRoot: path.resolve("."),
      storeRoot,
      authorizeRiskAnnotationFeed: AUTHORIZE_RI_RISK_ANNOTATION_FEED,
      scannedAt: "2026-12-12T00:00:00.000Z",
    });

    expect(result.continuousIngestionReady).toBe(false);
    expect(result.riBinding).not.toBeNull();
    expect(result.riBinding?.riskFeedAuthorized).toBe(true);
    expect(result.riBinding?.rankingFeedApplied).toBe(true);
    expect((result.riBinding?.rankingDeltas?.length ?? 0) > 0).toBe(true);

    const envelope = buildReassessEvidenceEnvelope(result);
    expect(envelope.includeRi).toBe(true);
    expect(envelope.claimsExit5Met).toBe(false);
    expect(envelope.claimsExit6Met).toBe(false);
    expect(validateReassessEvidenceEnvelope(envelope).ok).toBe(true);
  });
});
