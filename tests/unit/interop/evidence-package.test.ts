import { describe, expect, it } from "vitest";
import path from "node:path";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import {
  buildEvidencePackage,
  verifyEvidencePackage,
} from "../../../core/evidence/package";

const estate = path.resolve(__dirname, "../../../examples/sample-estate");

describe("evidence package", () => {
  it("builds a verifiable package without secrets", async () => {
    const outDir = mkdtempSync(path.join(tmpdir(), "pqc-evidence-"));
    try {
      const result = await buildEvidencePackage({
        estatePath: estate,
        outDir,
      });
      expect(result.manifest.packageVersion).toBe("0.1.0");
      expect(result.manifest.claims.privateKeysIncluded).toBe(false);
      expect(result.manifest.files.length).toBeGreaterThan(5);
      expect(result.summaryMarkdown).toContain("PQC Migrate evidence summary");

      const verified = verifyEvidencePackage(outDir);
      expect(verified.ok).toBe(true);

      const cbom = JSON.parse(
        readFileSync(path.join(outDir, "cbom.json"), "utf8"),
      );
      expect(["1.6", "1.7"]).toContain(cbom.specVersion);
      const text = readFileSync(path.join(outDir, "inventory-snapshot.json"), "utf8");
      expect(text).not.toMatch(/BEGIN .*PRIVATE KEY/);
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  }, 60_000);
});
