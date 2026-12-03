/**
 * CRI-HEALTH-01 — regression locks for Semgrep root-cause remediations.
 * Does not blanket-suppress rules; asserts the fixed shapes stay fixed.
 */
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  resetOfficialCbomSchemaCache,
  validateCbomAgainstOfficialSchema,
} from "../../../core/interop/cbom/schema-validate";
import { fileExportsSymbol } from "../../../scripts/cri-module-boundaries";

describe("CRI-HEALTH-01 Semgrep remediations", () => {
  it("keeps Ajv allErrors disabled in official CBOM schema validator", () => {
    const src = fs.readFileSync(
      path.join(process.cwd(), "core/interop/cbom/schema-validate.ts"),
      "utf8",
    );
    expect(src).toMatch(/allErrors:\s*false/);
    expect(src).not.toMatch(/allErrors:\s*true/);
  });

  it("still fail-closes malformed documents with allErrors:false", () => {
    resetOfficialCbomSchemaCache();
    const bad = validateCbomAgainstOfficialSchema({
      bomFormat: "SPDX",
      specVersion: "1.6",
    });
    expect(bad.ok).toBe(false);
    expect(bad.structural.ok).toBe(false);
  });

  it("detects shared-domain exports without non-literal RegExp construction", () => {
    const script = fs.readFileSync(
      path.join(process.cwd(), "scripts/cri-module-boundaries.ts"),
      "utf8",
    );
    expect(script).not.toMatch(/new RegExp\([\s\S]*\$\{symbol\}/);

    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cri-health-sot-"));
    const file = path.join(dir, "sample.ts");
    fs.writeFileSync(
      file,
      [
        "export const provenanceImpliesCertification = () => false;",
        "export type TrustClass = 'locally_reproducible';",
        "export { fileExportsSymbol as helper };",
      ].join("\n"),
      "utf8",
    );
    expect(fileExportsSymbol(file, "provenanceImpliesCertification")).toBe(true);
    expect(fileExportsSymbol(file, "TrustClass")).toBe(true);
    expect(fileExportsSymbol(file, "helper")).toBe(true);
    expect(fileExportsSymbol(file, "missing")).toBe(false);
    expect(fileExportsSymbol(file, "prov.*")).toBe(false);
    fs.rmSync(dir, { recursive: true, force: true });
  });
});
