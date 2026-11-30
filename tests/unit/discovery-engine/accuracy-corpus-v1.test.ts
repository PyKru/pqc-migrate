import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runDiscovery } from "../../../discovery";

const CORPUS = path.resolve("tests/fixtures/discovery-accuracy/v1");

interface Label {
  id: string;
  path: string;
  expect: {
    detectionCategory?: string;
    observationKind?: string;
    algorithm?: string;
    algorithmContains?: string;
    maxPriority?: number;
    minPriority?: number;
    optional?: boolean;
  };
}

describe("discovery accuracy corpus v1", () => {
  it("evaluates labeled fixtures with explicit denominators", async () => {
    const labels = JSON.parse(
      readFileSync(path.join(CORPUS, "labels.json"), "utf8"),
    ) as { corpusVersion: string; fixtures: Label[] };
    expect(labels.corpusVersion).toBe("v1");

    const inv = await runDiscovery({
      filesystemRoots: [CORPUS],
      includeCollectors: ["source-code", "dependencies"],
    });

    let tp = 0;
    let fp = 0;
    let fn = 0;
    const details: string[] = [];

    for (const fix of labels.fixtures) {
      const abs = path.join(CORPUS, fix.path);
      const hits = inv.assets.filter(
        (a) => a.sourceLocation === abs || a.sourceLocation?.endsWith(fix.path),
      );
      const match = hits.find((a) => {
        if (fix.expect.algorithm && a.algorithm !== fix.expect.algorithm)
          return false;
        if (
          fix.expect.algorithmContains &&
          !String(a.algorithm).includes(fix.expect.algorithmContains)
        )
          return false;
        if (
          fix.expect.detectionCategory &&
          a.detectionCategory !== fix.expect.detectionCategory
        )
          return false;
        if (
          fix.expect.observationKind &&
          a.observationKind !== fix.expect.observationKind
        )
          return false;
        if (
          fix.expect.maxPriority !== undefined &&
          a.migrationPriority > fix.expect.maxPriority
        )
          return false;
        if (
          fix.expect.minPriority !== undefined &&
          a.migrationPriority < fix.expect.minPriority
        )
          return false;
        return true;
      });

      if (match) {
        tp += 1;
        details.push(`TP ${fix.id}`);
      } else if (fix.expect.optional) {
        details.push(`SKIP optional ${fix.id}`);
      } else if (hits.length > 0 && fix.expect.maxPriority !== undefined) {
        // found something but wrong class → FP against label intent
        fp += 1;
        fn += 1;
        details.push(
          `MISMATCH ${fix.id} got ${hits.map((h) => `${h.detectionCategory}/${h.migrationPriority}`).join(",")}`,
        );
      } else {
        fn += 1;
        details.push(`FN ${fix.id}`);
      }
    }

    const precisionDenom = tp + fp;
    const recallDenom = tp + fn;
    const precision = precisionDenom ? tp / precisionDenom : 0;
    const recall = recallDenom ? tp / recallDenom : 0;

    // Soft floor for this tiny synthetic corpus — document limitations in docs
    expect(tp).toBeGreaterThanOrEqual(3);
    expect(precision).toBeGreaterThanOrEqual(0.6);
    expect(recall).toBeGreaterThanOrEqual(0.6);
    // Keep metrics visible in assertion message
    expect({
      corpusVersion: "v1",
      fixtureCount: labels.fixtures.length,
      tp,
      fp,
      fn,
      precision,
      recall,
      details,
    }).toMatchObject({ corpusVersion: "v1" });
  });
});
