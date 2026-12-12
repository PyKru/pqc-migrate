#!/usr/bin/env tsx
/**
 * ADV-DISC-008 / CRI-CBOM-017 — Authoritative CycloneDX JSON Schema validation harness.
 * Offline against pinned schemas (1.6 + 1.7.2). Not BENCH-04 tip honesty land.
 *
 * Exit 0 on pass; non-zero on failure.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { exportCbom } from "../core/interop/cbom/export";
import { CBOM_SCHEMA_PIN_1_7 } from "../core/interop/cbom/types";
import {
  CBOM_OFFICIAL_SCHEMA_ID_1_6,
  CBOM_OFFICIAL_SCHEMA_ID_1_7,
  CBOM_SCHEMA_FILES,
  cbomSchemaDirectory,
  readCbomSchemaPin,
  validateCbomAgainstOfficialSchema,
} from "../core/interop/cbom/schema-validate";
import { discoveryInventoryToCbom } from "../discovery/cbom-bridge";
import { runDiscovery } from "../discovery";
import { discoverCryptoEstate } from "../migration/discovery";
import { inventoryCertificates } from "../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../infrastructure/tls/assess";
import { assessSshConfigs } from "../infrastructure/ssh/assess";

interface StepResult {
  id: string;
  ok: boolean;
  detail: string;
}

async function main(): Promise<void> {
  const steps: StepResult[] = [];
  const schemaDir = cbomSchemaDirectory();

  // 1) Pin metadata present
  try {
    const pin = readCbomSchemaPin(schemaDir);
    const ok =
      pin.specVersion === "1.7" &&
      pin.schemaPin === CBOM_SCHEMA_PIN_1_7 &&
      pin.files.includes(CBOM_SCHEMA_FILES.bom16) &&
      pin.files.includes(CBOM_SCHEMA_FILES.bom17) &&
      pin.files.includes(CBOM_SCHEMA_FILES.cryptoDefs) &&
      pin.files.includes(CBOM_SCHEMA_FILES.spdx) &&
      pin.files.includes(CBOM_SCHEMA_FILES.jsf);
    steps.push({
      id: "pinned-schema-meta",
      ok,
      detail: ok
        ? `spec=${pin.specVersion}; pin=${pin.schemaPin}; source=${pin.source}`
        : `unexpected pin meta: ${JSON.stringify(pin)}`,
    });
  } catch (e) {
    steps.push({
      id: "pinned-schema-meta",
      ok: false,
      detail: e instanceof Error ? e.message : String(e),
    });
  }

  // 2) sample-estate interop export (default 1.7)
  try {
    const estate = path.resolve("examples/sample-estate");
    const discovery = await discoverCryptoEstate(estate);
    const certificates = await inventoryCertificates(estate);
    const tls = await assessTlsConfigs(estate);
    const ssh = await assessSshConfigs(estate);
    const { document } = exportCbom({
      discovery,
      certificates,
      tls,
      ssh,
      rootName: "sample-estate",
      gitCommit: "cbom-schema-validate",
    });
    const result = validateCbomAgainstOfficialSchema(document, { schemaDir });
    steps.push({
      id: "sample-estate-export-schema-1.7",
      ok: result.ok && document.specVersion === "1.7",
      detail: result.ok
        ? `components=${document.components.length}; schema=${result.schemaId}; pin=${result.schemaPin}`
        : result.issues
            .filter((i) => i.severity === "error")
            .slice(0, 8)
            .map((i) => `${i.path}: ${i.message}`)
            .join(" | "),
    });
  } catch (e) {
    steps.push({
      id: "sample-estate-export-schema-1.7",
      ok: false,
      detail: e instanceof Error ? e.message : String(e),
    });
  }

  // 2b) sample-estate 1.6 export still schema-valid
  try {
    const estate = path.resolve("examples/sample-estate");
    const discovery = await discoverCryptoEstate(estate);
    const certificates = await inventoryCertificates(estate);
    const { document } = exportCbom({
      discovery,
      certificates,
      rootName: "sample-estate",
      specVersion: "1.6",
    });
    const result = validateCbomAgainstOfficialSchema(document, { schemaDir });
    steps.push({
      id: "sample-estate-export-schema-1.6",
      ok: result.ok && result.schemaId === CBOM_OFFICIAL_SCHEMA_ID_1_6,
      detail: result.ok
        ? `components=${document.components.length}; schema=${result.schemaId}`
        : result.issues
            .filter((i) => i.severity === "error")
            .slice(0, 8)
            .map((i) => `${i.path}: ${i.message}`)
            .join(" | "),
    });
  } catch (e) {
    steps.push({
      id: "sample-estate-export-schema-1.6",
      ok: false,
      detail: e instanceof Error ? e.message : String(e),
    });
  }

  // 3) discovery-lab inventory → CBOM
  try {
    const lab = path.resolve("examples/discovery-lab");
    const inv = await runDiscovery({ filesystemRoots: [lab] });
    const document = discoveryInventoryToCbom(inv);
    const result = validateCbomAgainstOfficialSchema(document, { schemaDir });
    steps.push({
      id: "discovery-lab-cbom-schema",
      ok: result.ok,
      detail: result.ok
        ? `components=${document.components.length}; schema=${result.schemaId}`
        : result.issues
            .filter((i) => i.severity === "error")
            .slice(0, 8)
            .map((i) => `${i.path}: ${i.message}`)
            .join(" | "),
    });
  } catch (e) {
    steps.push({
      id: "discovery-lab-cbom-schema",
      ok: false,
      detail: e instanceof Error ? e.message : String(e),
    });
  }

  // 4) Negative: malformed document must fail closed
  {
    const bad = validateCbomAgainstOfficialSchema(
      {
        bomFormat: "CycloneDX",
        specVersion: "1.6",
        components: [{ type: "library", name: "x" }],
      },
      { schemaDir },
    );
    steps.push({
      id: "negative-malformed-fails",
      ok: bad.ok === false,
      detail: bad.ok
        ? "expected failure, got ok=true"
        : `issues=${bad.issues.length}`,
    });
  }

  // 5) Negative: unsupported 1.8 fails closed
  {
    const bad = validateCbomAgainstOfficialSchema(
      {
        bomFormat: "CycloneDX",
        specVersion: "1.8",
        serialNumber: "urn:uuid:aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeee0008",
        version: 1,
        metadata: { timestamp: "2026-01-01T00:00:00Z" },
        components: [],
      },
      { schemaDir },
    );
    steps.push({
      id: "negative-1.8-unsupported",
      ok: bad.ok === false,
      detail: bad.ok
        ? "expected failure for specVersion 1.8"
        : `issues=${bad.issues.length}`,
    });
  }

  const allOk = steps.every((s) => s.ok);
  const report = {
    task: "DISC-ADV-008-SCHEMA",
    schemaIds: [CBOM_OFFICIAL_SCHEMA_ID_1_6, CBOM_OFFICIAL_SCHEMA_ID_1_7],
    schemaPin17: CBOM_SCHEMA_PIN_1_7,
    schemaDir,
    ok: allOk,
    steps,
    generatedAt: new Date().toISOString(),
    note: "Authoritative CycloneDX JSON Schema CI harness (1.6 + 1.7.2) — not BENCH-04 tip honesty",
  };

  const outDir = path.resolve("docs/evidence/cbom-schema");
  mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, "latest-schema-validate.json");
  writeFileSync(outFile, JSON.stringify(report, null, 2) + "\n");

  console.log(JSON.stringify(report, null, 2));
  if (!allOk) {
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
