import { describe, expect, it } from "vitest";
import path from "node:path";
import {
  invokePqcscanAuthorized,
  parsePqcscanJson,
  parsePqcscanJsonFile,
  pqcscanFindingsToDependencies,
} from "../../../core/interop/adapters/pqcscan";
import { discoverOqsCapabilities } from "../../../core/interop/adapters/oqs";

const fixture = path.resolve(
  __dirname,
  "../../fixtures/pqcscan/sample-tls.json",
);

describe("external adapters", () => {
  it("parses pqcscan JSON without invoking network scans", () => {
    const parsed = parsePqcscanJsonFile(fixture);
    expect(parsed.ok).toBe(true);
    expect(parsed.sourceTool).toBe("pqcscan");
    expect(parsed.sourceToolVersion).toBe("0.8.0");
    expect(parsed.findings.length).toBe(2);
    expect(parsed.findings[0]?.pqcAlgorithms).toContain("X25519MLKEM768");
    expect(parsed.findings[1]?.supportsPqc).toBe(false);
    expect(
      parsed.findings[1]?.unsupportedNotes.some((n) =>
        n.includes("extra_vendor_field"),
      ),
    ).toBe(true);

    const deps = pqcscanFindingsToDependencies(parsed.findings);
    expect(deps[0]?.provider).toBe("pqcscan");
    expect(deps[0]?.readOnly).toBe(true);
    expect(deps[0]?.id.startsWith("pqcscan:")).toBe(true);
  });

  it("fails safely on missing/malformed pqcscan input", () => {
    const missing = parsePqcscanJsonFile("/tmp/does-not-exist-pqcscan.json");
    expect(missing.ok).toBe(false);
    expect(missing.errors[0]).toMatch(/not found/i);

    const badRoot = parsePqcscanJson("string-root");
    expect(badRoot.ok).toBe(false);

    const emptyShape = parsePqcscanJson({ foo: 1 });
    expect(emptyShape.ok).toBe(false);
  });

  it("refuses unauthorized pqcscan invoke and missing binary", () => {
    const refused = invokePqcscanAuthorized({
      binaryPath: "/usr/bin/true",
      args: ["tls-scan"],
      authorize: false,
    });
    expect(refused.ok).toBe(false);
    expect(refused.error).toMatch(/authorize/i);

    const missing = invokePqcscanAuthorized({
      binaryPath: "/tmp/no-such-pqcscan-binary",
      args: [],
      authorize: true,
    });
    expect(missing.ok).toBe(false);
    expect(missing.error).toMatch(/not available/i);
  });

  it("detects OQS capability without claiming FIPS or altering defaults", () => {
    const report = discoverOqsCapabilities();
    expect(report.claims.fipsCertified).toBe(false);
    expect(report.claims.fips1403ModuleValidated).toBe(false);
    expect(report.claims.oqsIsExecutionBackend).toBe(false);
    expect(report.claims.productionRecommendedByOqsUpstream).toBe(false);
    expect(report.activeExecutionBackendId).toBe("noble-post-quantum");
    expect(report.dispatchUnaffectedByThisProbe).toBe(true);
    expect(["absent", "detected", "verified", "simulated"]).toContain(
      report.claims.status,
    );
    expect(
      report.algorithmCatalog.nistStandardized.some(
        (a) => a.id === "ML-KEM-768",
      ),
    ).toBe(true);
    expect(
      report.algorithmCatalog.experimental.some(
        (a) => a.class === "experimental",
      ),
    ).toBe(true);
    expect(report.notes.some((n) => /BOUNDARY/i.test(n))).toBe(true);
  });
});
