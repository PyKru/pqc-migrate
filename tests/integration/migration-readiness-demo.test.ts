import { describe, expect, it } from "vitest";
import path from "node:path";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import {
  demoEstateExists,
  runMigrationReadinessDemo,
} from "../../migration/readiness";

describe("operational PQC migration readiness demo", () => {
  it("estate fixtures exist", () => {
    expect(demoEstateExists(process.cwd())).toBe(true);
  });

  it("proves inventory → hybrid → lifecycle → protocol → recovery without silent downgrade", async () => {
    const out = mkdtempSync(path.join(tmpdir(), "mig-ready-"));
    const { report } = await runMigrationReadinessDemo({
      repoRoot: process.cwd(),
      estatePath: path.join(process.cwd(), "examples/migration-demo-app"),
      outDir: out,
    });

    expect(report.packageVersion).toBe("0.1.0");
    expect(report.ok).toBe(true);
    expect(report.summary.silentDowngradePrevented).toBe(true);
    expect(report.summary.classicalCompatible).toBe(true);
    expect(report.summary.hybridOperational).toBe(true);
    expect(report.summary.pqOperational).toBe(true);
    expect(report.summary.rollbackVerified).toBe(true);
    expect(report.summary.failed).toBe(0);

    expect(report.areas["migration-inventory"].status).toBe("pass");
    expect(report.areas["hybrid-transition"].status).toBe("pass");
    expect(report.areas["key-lifecycle"].status).toBe("pass");
    expect(report.areas["protocol-interoperability"].status).toBe("pass");
    expect(report.areas["failure-recovery"].status).toBe("pass");

    expect(report.architecture).toHaveLength(4);
    expect(report.architecture[0]?.id).toBe("legacy-application");
    expect(report.architecture[3]?.id).toBe("migration-evidence");

    // MIG-ASSURE-READINESS-BIND: durable assurance under demo outDir
    expect(report.summary.assuranceEvidenceVerified).toBe(true);
    expect(report.assuranceBinding).not.toBeNull();
    expect(report.assuranceBinding!.verifyOutcome).toBe("verification_true");
    expect(report.assuranceBinding!.storePath.startsWith(out)).toBe(true);
    expect(
      report.areas["failure-recovery"].steps.some(
        (s) => s.id === "assure-bound-operation-evidence" && s.status === "pass",
      ),
    ).toBe(true);
  }, 180_000);
});
