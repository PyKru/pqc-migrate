/**
 * Authoritative CycloneDX 1.6 JSON Schema validation (ADV-DISC-008).
 * Uses pinned official schemas under ./schemas/ — offline, CI-safe.
 * Distinct from structural validateCbomDocument (local subset).
 * Not BENCH-04 workloads.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import Ajv, { type ErrorObject, type ValidateFunction } from "ajv";
import addFormats from "ajv-formats";
import type { CbomValidationIssue, CbomValidationResult } from "./types";
import { validateCbomDocument } from "./validate";

export const CBOM_OFFICIAL_SCHEMA_ID =
  "http://cyclonedx.org/schema/bom-1.6.schema.json" as const;

export const CBOM_SCHEMA_FILES = {
  bom: "bom-1.6.schema.json",
  spdx: "spdx.schema.json",
  jsf: "jsf-0.82.schema.json",
  pin: "PINNED.json",
} as const;

let cachedValidate: ValidateFunction | null = null;
let cachedSchemaDir: string | null = null;

export function cbomSchemaDirectory(baseDir = __dirname): string {
  return path.join(baseDir, "schemas");
}

export interface CbomSchemaPinMeta {
  source: string;
  specVersion: string;
  files: string[];
  license: string;
  note: string;
}

export function readCbomSchemaPin(
  schemaDir = cbomSchemaDirectory(),
): CbomSchemaPinMeta {
  const raw = readFileSync(path.join(schemaDir, CBOM_SCHEMA_FILES.pin), "utf8");
  return JSON.parse(raw) as CbomSchemaPinMeta;
}

function loadJson(filePath: string): object {
  return JSON.parse(readFileSync(filePath, "utf8")) as object;
}

/**
 * Compile (and cache) the official CycloneDX 1.6 BOM JSON Schema.
 * CycloneDX 1.6 declares JSON Schema draft-07.
 */
export function getOfficialCbomSchemaValidator(
  schemaDir = cbomSchemaDirectory(),
): ValidateFunction {
  if (cachedValidate && cachedSchemaDir === schemaDir) {
    return cachedValidate;
  }
  const bom = loadJson(path.join(schemaDir, CBOM_SCHEMA_FILES.bom));
  const spdx = loadJson(path.join(schemaDir, CBOM_SCHEMA_FILES.spdx));
  const jsf = loadJson(path.join(schemaDir, CBOM_SCHEMA_FILES.jsf));

  // allErrors must stay false: Ajv allocates unbounded error objects when true
  // (Semgrep javascript.ajv.security.audit.ajv-allerrors-true). First schema
  // error + structural subset issues remain enough for fail-closed CI/CLI.
  const ajv = new Ajv({
    allErrors: false,
    strict: false,
    validateFormats: true,
    // CycloneDX schema references formats (iri-reference, idn-email) beyond
    // ajv-formats defaults; ignore unknown formats instead of stderr spam.
    logger: false,
  });
  addFormats(ajv);
  ajv.addSchema(spdx);
  ajv.addSchema(jsf);
  cachedValidate = ajv.compile(bom);
  cachedSchemaDir = schemaDir;
  return cachedValidate;
}

function ajvErrorsToIssues(
  errors: ErrorObject[] | null | undefined,
): CbomValidationIssue[] {
  if (!errors || errors.length === 0) return [];
  return errors.map((e) => {
    const pathExpr = e.instancePath || e.schemaPath || "$";
    const detail =
      e.message ??
      (e.params ? JSON.stringify(e.params) : "schema validation failed");
    return {
      path: pathExpr.startsWith("/") ? pathExpr : `/${pathExpr}`,
      severity: "error" as const,
      message: detail,
    };
  });
}

export interface OfficialCbomValidationResult extends CbomValidationResult {
  /** True when official JSON Schema compiled and ran. */
  authoritative: true;
  schemaId: typeof CBOM_OFFICIAL_SCHEMA_ID;
  /** Structural subset result (always run first for actionable paths). */
  structural: CbomValidationResult;
}

/**
 * Validate a document against the pinned CycloneDX 1.6 official JSON Schema.
 * Also runs the local structural subset checker for clearer early errors.
 */
export function validateCbomAgainstOfficialSchema(
  input: unknown,
  options?: { schemaDir?: string; skipStructural?: boolean },
): OfficialCbomValidationResult {
  const structural = options?.skipStructural
    ? {
        ok: true,
        specVersion:
          input &&
          typeof input === "object" &&
          !Array.isArray(input) &&
          typeof (input as { specVersion?: unknown }).specVersion === "string"
            ? ((input as { specVersion: string }).specVersion as string)
            : null,
        issues: [] as CbomValidationIssue[],
      }
    : validateCbomDocument(input);

  const schemaDir = options?.schemaDir ?? cbomSchemaDirectory();
  let officialOk = false;
  let officialIssues: CbomValidationIssue[] = [];
  try {
    const validate = getOfficialCbomSchemaValidator(schemaDir);
    officialOk = Boolean(validate(input));
    officialIssues = ajvErrorsToIssues(validate.errors);
  } catch (e) {
    officialOk = false;
    officialIssues = [
      {
        path: "$",
        severity: "error",
        message: `Failed to load/compile official CycloneDX schema: ${
          e instanceof Error ? e.message : String(e)
        }`,
      },
    ];
  }

  const issues = [...structural.issues, ...officialIssues];
  const ok =
    structural.ok && officialOk && !issues.some((i) => i.severity === "error");
  return {
    ok,
    specVersion: structural.specVersion,
    issues,
    authoritative: true,
    schemaId: CBOM_OFFICIAL_SCHEMA_ID,
    structural,
  };
}

/** Test helper: clear compiled schema cache. */
export function resetOfficialCbomSchemaCache(): void {
  cachedValidate = null;
  cachedSchemaDir = null;
}
