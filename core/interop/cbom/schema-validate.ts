/**
 * Authoritative CycloneDX JSON Schema validation (ADV-DISC-008).
 * Uses pinned official schemas under ./schemas/ — offline, CI-safe.
 * Supports CycloneDX 1.6 and 1.7 (schema pin 1.7.2).
 * Distinct from structural validateCbomDocument (local subset).
 * Not BENCH-04 workloads.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import Ajv, { type ErrorObject, type ValidateFunction } from "ajv";
import addFormats from "ajv-formats";
import {
  CBOM_SCHEMA_PIN_1_7,
  CBOM_SPEC_VERSION_1_6,
  CBOM_SPEC_VERSION_1_7,
  type CbomSpecVersion,
  type CbomValidationIssue,
  type CbomValidationResult,
} from "./types";
import { normalizeCbomSpecVersion } from "./convert";
import { validateCbomDocument } from "./validate";

export const CBOM_OFFICIAL_SCHEMA_ID_1_6 =
  "http://cyclonedx.org/schema/bom-1.6.schema.json" as const;
export const CBOM_OFFICIAL_SCHEMA_ID_1_7 =
  "http://cyclonedx.org/schema/bom-1.7.schema.json" as const;

/** Default schema id follows current default export (1.7). */
export const CBOM_OFFICIAL_SCHEMA_ID = CBOM_OFFICIAL_SCHEMA_ID_1_7;

export const CBOM_SCHEMA_FILES = {
  bom16: "bom-1.6.schema.json",
  bom17: "bom-1.7.schema.json",
  cryptoDefs: "cryptography-defs.schema.json",
  spdx: "spdx.schema.json",
  jsf: "jsf-0.82.schema.json",
  xsd16: "bom-1.6.xsd",
  xsd17: "bom-1.7.xsd",
  pin: "PINNED.json",
  /** @deprecated use bom16 — retained for ADV-008 callers */
  bom: "bom-1.7.schema.json",
} as const;

const validatorCache = new Map<string, ValidateFunction>();

export function cbomSchemaDirectory(baseDir = __dirname): string {
  return path.join(baseDir, "schemas");
}

export interface CbomSchemaPinMeta {
  source: string;
  specVersion: string;
  schemaPin?: string;
  files: string[];
  license: string;
  note: string;
  supportedSpecVersions?: string[];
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

function compileSchema(
  schemaDir: string,
  bomFile: string,
  extraSchemas: string[] = [],
): ValidateFunction {
  const cacheKey = `${schemaDir}::${bomFile}::${extraSchemas.join(",")}`;
  const cached = validatorCache.get(cacheKey);
  if (cached) return cached;

  const bom = loadJson(path.join(schemaDir, bomFile));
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
  for (const extra of extraSchemas) {
    ajv.addSchema(loadJson(path.join(schemaDir, extra)));
  }
  const compiled = ajv.compile(bom);
  validatorCache.set(cacheKey, compiled);
  return compiled;
}

/**
 * Compile (and cache) the official CycloneDX BOM JSON Schema for a spec version.
 */
export function getOfficialCbomSchemaValidator(
  schemaDir = cbomSchemaDirectory(),
  specVersion: CbomSpecVersion = CBOM_SPEC_VERSION_1_7,
): ValidateFunction {
  if (specVersion === CBOM_SPEC_VERSION_1_6) {
    return compileSchema(schemaDir, CBOM_SCHEMA_FILES.bom16);
  }
  return compileSchema(schemaDir, CBOM_SCHEMA_FILES.bom17, [
    CBOM_SCHEMA_FILES.cryptoDefs,
  ]);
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
  schemaId: typeof CBOM_OFFICIAL_SCHEMA_ID_1_6 | typeof CBOM_OFFICIAL_SCHEMA_ID_1_7;
  schemaPin?: string;
  /** Structural subset result (always run first for actionable paths). */
  structural: CbomValidationResult;
}

function resolveSpecVersionForSchema(
  input: unknown,
  structural: CbomValidationResult,
  override?: CbomSpecVersion,
): CbomSpecVersion | null {
  if (override) return override;
  if (structural.specVersion) {
    return normalizeCbomSpecVersion(structural.specVersion);
  }
  if (input && typeof input === "object" && !Array.isArray(input)) {
    const raw = (input as { specVersion?: unknown }).specVersion;
    if (typeof raw === "string") return normalizeCbomSpecVersion(raw);
  }
  return null;
}

/**
 * Validate a document against the pinned official CycloneDX JSON Schema
 * matching its specVersion (1.6 or 1.7 / pin 1.7.2).
 * Also runs the local structural subset checker for clearer early errors.
 */
export function validateCbomAgainstOfficialSchema(
  input: unknown,
  options?: {
    schemaDir?: string;
    skipStructural?: boolean;
    specVersion?: CbomSpecVersion;
  },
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
  const resolved = resolveSpecVersionForSchema(
    input,
    structural,
    options?.specVersion,
  );

  let officialOk = false;
  let officialIssues: CbomValidationIssue[] = [];
  let schemaId:
    | typeof CBOM_OFFICIAL_SCHEMA_ID_1_6
    | typeof CBOM_OFFICIAL_SCHEMA_ID_1_7 = CBOM_OFFICIAL_SCHEMA_ID_1_7;
  let schemaPin: string | undefined;

  if (!resolved) {
    officialOk = false;
    officialIssues = [
      {
        path: "specVersion",
        severity: "error",
        message:
          "Cannot select official schema — unsupported or missing specVersion",
      },
    ];
  } else {
    schemaId =
      resolved === CBOM_SPEC_VERSION_1_6
        ? CBOM_OFFICIAL_SCHEMA_ID_1_6
        : CBOM_OFFICIAL_SCHEMA_ID_1_7;
    schemaPin =
      resolved === CBOM_SPEC_VERSION_1_7 ? CBOM_SCHEMA_PIN_1_7 : "1.6";
    try {
      const validate = getOfficialCbomSchemaValidator(schemaDir, resolved);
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
  }

  const issues = [...structural.issues, ...officialIssues];
  const ok =
    structural.ok && officialOk && !issues.some((i) => i.severity === "error");
  return {
    ok,
    specVersion: structural.specVersion,
    issues,
    authoritative: true,
    schemaId,
    schemaPin,
    structural,
  };
}

/** Test helper: clear compiled schema cache. */
export function resetOfficialCbomSchemaCache(): void {
  validatorCache.clear();
}
