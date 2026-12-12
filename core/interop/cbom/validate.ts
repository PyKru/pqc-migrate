import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_6,
  CBOM_SPEC_VERSION_1_7,
  type CbomDocument,
  type CbomValidationIssue,
  type CbomValidationResult,
} from "./types";
import { isCbomSpecVersionSupported, normalizeCbomSpecVersion } from "./convert";

const CRYPTO_ASSET_TYPES = new Set([
  "algorithm",
  "certificate",
  "protocol",
  "related-crypto-material",
]);

function err(path: string, message: string): CbomValidationIssue {
  return { path, severity: "error", message };
}

function warn(path: string, message: string): CbomValidationIssue {
  return { path, severity: "warning", message };
}

function isSupportedSpecVersion(specVersion: string): boolean {
  return isCbomSpecVersionSupported(specVersion);
}

/**
 * Structural CycloneDX CBOM validator for the cryptographic-asset subset.
 * Accepts CycloneDX 1.6 and 1.7 (schema pin 1.7.2 for authoritative 1.7 checks).
 * Does not claim full JSON-Schema suite coverage; rejects malformed / unsupported
 * documents safely with actionable paths.
 *
 * For authoritative upstream schema validation use
 * `validateCbomAgainstOfficialSchema` (ADV-DISC-008; pinned schemas in ./schemas).
 */
export function validateCbomDocument(input: unknown): CbomValidationResult {
  const issues: CbomValidationIssue[] = [];
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return {
      ok: false,
      specVersion: null,
      issues: [err("$", "Document must be a JSON object")],
    };
  }
  const doc = input as Record<string, unknown>;

  if (doc.bomFormat !== CBOM_BOM_FORMAT) {
    issues.push(
      err(
        "bomFormat",
        `Expected "${CBOM_BOM_FORMAT}", got ${JSON.stringify(doc.bomFormat)}`,
      ),
    );
  }

  const specVersionRaw =
    typeof doc.specVersion === "string" ? doc.specVersion : null;
  const specVersion = specVersionRaw
    ? normalizeCbomSpecVersion(specVersionRaw) ?? specVersionRaw
    : null;
  if (!specVersionRaw) {
    issues.push(err("specVersion", "Missing specVersion"));
  } else if (!isSupportedSpecVersion(specVersionRaw)) {
    issues.push(
      err(
        "specVersion",
        `Unsupported specVersion "${specVersionRaw}"; PQC Migrate supports CycloneDX ${CBOM_SPEC_VERSION_1_6} and ${CBOM_SPEC_VERSION_1_7}`,
      ),
    );
  }

  if (
    typeof doc.serialNumber !== "string" ||
    !doc.serialNumber.startsWith("urn:uuid:")
  ) {
    issues.push(
      err(
        "serialNumber",
        'serialNumber must be a string starting with "urn:uuid:"',
      ),
    );
  }

  if (
    typeof doc.version !== "number" ||
    !Number.isInteger(doc.version) ||
    doc.version < 1
  ) {
    issues.push(err("version", "version must be a positive integer"));
  }

  if (
    !doc.metadata ||
    typeof doc.metadata !== "object" ||
    Array.isArray(doc.metadata)
  ) {
    issues.push(err("metadata", "metadata object is required"));
  } else {
    const meta = doc.metadata as Record<string, unknown>;
    if (typeof meta.timestamp !== "string" || !meta.timestamp) {
      issues.push(
        err(
          "metadata.timestamp",
          "metadata.timestamp is required (ISO-8601)",
        ),
      );
    }
  }

  if (!Array.isArray(doc.components)) {
    issues.push(err("components", "components must be an array"));
  } else {
    doc.components.forEach((comp, i) => {
      const p = `components[${i}]`;
      if (!comp || typeof comp !== "object" || Array.isArray(comp)) {
        issues.push(err(p, "component must be an object"));
        return;
      }
      const c = comp as Record<string, unknown>;
      if (typeof c.type !== "string" || !c.type) {
        issues.push(err(`${p}.type`, "component.type is required"));
      }
      if (typeof c["bom-ref"] !== "string" || !c["bom-ref"]) {
        issues.push(err(`${p}.bom-ref`, "component.bom-ref is required"));
      }
      if (typeof c.name !== "string" || !c.name) {
        issues.push(err(`${p}.name`, "component.name is required"));
      }
      if (c.type === "cryptographic-asset") {
        const crypto = c.cryptoProperties;
        if (!crypto || typeof crypto !== "object" || Array.isArray(crypto)) {
          issues.push(
            err(
              `${p}.cryptoProperties`,
              "cryptographic-asset requires cryptoProperties",
            ),
          );
        } else {
          const cp = crypto as Record<string, unknown>;
          if (typeof cp.assetType !== "string") {
            issues.push(
              err(
                `${p}.cryptoProperties.assetType`,
                "assetType is required",
              ),
            );
          } else if (
            cp.assetType !== "unknown" &&
            !CRYPTO_ASSET_TYPES.has(cp.assetType)
          ) {
            issues.push(
              warn(
                `${p}.cryptoProperties.assetType`,
                `Unrecognized assetType "${cp.assetType}" — recorded as unsupported on ingest`,
              ),
            );
          }

          // Soft-check relatedCryptographicAssets shape when present
          const checkRelated = (
            container: Record<string, unknown>,
            field: string,
          ) => {
            const related = container[field];
            if (related === undefined) return;
            if (!Array.isArray(related)) {
              issues.push(
                err(
                  `${p}.cryptoProperties.${field}`,
                  "relatedCryptographicAssets must be an array when present",
                ),
              );
              return;
            }
            related.forEach((item, j) => {
              if (!item || typeof item !== "object" || Array.isArray(item)) {
                issues.push(
                  err(
                    `${p}.cryptoProperties.${field}[${j}]`,
                    "relatedCryptographicAsset must be an object",
                  ),
                );
                return;
              }
              const rel = item as Record<string, unknown>;
              if (rel.ref !== undefined && typeof rel.ref !== "string") {
                issues.push(
                  err(
                    `${p}.cryptoProperties.${field}[${j}].ref`,
                    "ref must be a string bom-ref when present",
                  ),
                );
              }
            });
          };

          for (const nest of [
            "certificateProperties",
            "protocolProperties",
            "relatedCryptoMaterialProperties",
          ] as const) {
            const nested = cp[nest];
            if (
              nested &&
              typeof nested === "object" &&
              !Array.isArray(nested)
            ) {
              checkRelated(
                nested as Record<string, unknown>,
                "relatedCryptographicAssets",
              );
            }
          }
        }
      }
    });
  }

  if (doc.dependencies !== undefined) {
    if (!Array.isArray(doc.dependencies)) {
      issues.push(
        err("dependencies", "dependencies must be an array when present"),
      );
    } else {
      doc.dependencies.forEach((d, i) => {
        if (
          !d ||
          typeof d !== "object" ||
          typeof (d as { ref?: unknown }).ref !== "string"
        ) {
          issues.push(
            err(`dependencies[${i}]`, "each dependency requires string ref"),
          );
        }
      });
    }
  }

  const ok = !issues.some((x) => x.severity === "error");
  return { ok, specVersion, issues };
}

export function assertCbomDocument(
  input: unknown,
): asserts input is CbomDocument {
  const result = validateCbomDocument(input);
  if (!result.ok) {
    const detail = result.issues
      .filter((i) => i.severity === "error")
      .map((i) => `${i.path}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid CBOM: ${detail}`);
  }
}
