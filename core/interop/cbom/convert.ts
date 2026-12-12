/**
 * CycloneDX CBOM specVersion conversion with explicit loss detection.
 * 1.7 → 1.6 is lossy when 1.7-only fields cannot be represented; never silent.
 * CBOM-EX-019: locks explicit losses for algorithmProperties.implementationPlatform /
 * classicalSecurityLevel / nistQuantumSecurityLevel; preserves executionEnvironment +
 * cryptoFunctions (present in both schema pins).
 * CBOM-EX-021: locks explicit losses for certificateProperties.certificateState,
 * non-migratable relatedCryptographicAssets types, and protocolProperties.cipherSuites;
 * migratable related (signatureAlgorithm / subjectPublicKey) project to 1.6 refs.
 * CBOM-EX-023: locks explicit losses for algorithmFamily drop, ellipticCurve→curve
 * projection, and key-wrap→other primitive remap on 1.7→1.6.
 * CBOM-EX-026: locks explicit losses for 1.7-only protocolProperties.type remap
 * and non-protocolCrypto relatedCryptographicAssets projected into cryptoRefArray.
 * CBOM-EX-028: locks explicit losses for relatedCryptoMaterialProperties
 * non-algorithm relatedCryptographicAssets dropped on 1.7→1.6; algorithm
 * related projects to algorithmRef.
 * CBOM-EX-030: locks explicit losses for 1.6→1.7 unmappable deprecated
 * algorithmProperties.curve (dropped; never silent); mappable curve projects
 * to ellipticCurve without inventing a loss.
 * CBOM-EX-033: locks 1.6→1.7 deprecated-ref migrations (sig/spk/algoRef/
 * cryptoRefArray/extension) as lossless when present; unknown specVersion
 * records explicit loss; same-version convert stays non-lossy when clean.
 */

import {
  CBOM_SPEC_VERSION_1_6,
  CBOM_SPEC_VERSION_1_7,
  type CbomComponent,
  type CbomConversionLoss,
  type CbomConversionResult,
  type CbomDocument,
  type CbomRelatedCryptographicAsset,
  type CbomSpecVersion,
} from "./types";
import {
  RELATED_TYPE_ALGORITHM,
  RELATED_TYPE_PROTOCOL_CRYPTO,
  RELATED_TYPE_SIGNATURE_ALGORITHM,
  RELATED_TYPE_SUBJECT_PUBLIC_KEY,
  mapCbomEllipticCurve,
  primitiveForSpecVersion,
  protocolTypeForSpecVersion,
} from "./schema-map";

export const CBOM_SCHEMA_URL_1_6 =
  "http://cyclonedx.org/schema/bom-1.6.schema.json" as const;
export const CBOM_SCHEMA_URL_1_7 =
  "http://cyclonedx.org/schema/bom-1.7.schema.json" as const;

export function cbomSchemaUrlForSpecVersion(
  specVersion: CbomSpecVersion,
): string {
  return specVersion === CBOM_SPEC_VERSION_1_7
    ? CBOM_SCHEMA_URL_1_7
    : CBOM_SCHEMA_URL_1_6;
}

function normalizeSpecVersion(raw: string | undefined | null): string | null {
  if (!raw) return null;
  if (raw === "1.6" || raw === "1.6.0") return CBOM_SPEC_VERSION_1_6;
  if (raw === "1.7" || raw === "1.7.0" || raw === "1.7.2") {
    return CBOM_SPEC_VERSION_1_7;
  }
  return raw;
}

function pushLoss(
  losses: CbomConversionLoss[],
  path: string,
  field: string,
  reason: string,
): void {
  losses.push({ path, field, reason });
}

function relatedByType(
  assets: CbomRelatedCryptographicAsset[] | undefined,
  type: string,
): string | undefined {
  return assets?.find((a) => a.type === type && a.ref)?.ref;
}

function ensureRelated(
  assets: CbomRelatedCryptographicAsset[] | undefined,
  type: string,
  ref: string,
): CbomRelatedCryptographicAsset[] {
  const list = [...(assets ?? [])];
  if (!list.some((a) => a.type === type && a.ref === ref)) {
    list.push({ type, ref });
  }
  return list;
}

function convertComponentTo17(
  component: CbomComponent,
  path: string,
  losses: CbomConversionLoss[],
): CbomComponent {
  const crypto = component.cryptoProperties;
  if (!crypto) return { ...component };

  const next = { ...crypto };

  if (next.algorithmProperties) {
    const ap = { ...next.algorithmProperties };
    const prim = primitiveForSpecVersion(ap.primitive, "1.7");
    if (prim) ap.primitive = prim;
    if (ap.curve && !ap.ellipticCurve) {
      const mapped = mapCbomEllipticCurve(ap.curve);
      if (mapped) {
        ap.ellipticCurve = mapped;
      } else {
        pushLoss(
          losses,
          `${path}.cryptoProperties.algorithmProperties.curve`,
          "curve",
          `Could not map deprecated curve "${ap.curve}" to ellipticCurve registry; dropped on 1.7 emit`,
        );
      }
    }
    delete ap.curve;
    next.algorithmProperties = ap;
  }

  if (next.certificateProperties) {
    const cp = { ...next.certificateProperties };
    let related = [...(cp.relatedCryptographicAssets ?? [])];
    if (cp.signatureAlgorithmRef) {
      related = ensureRelated(
        related,
        RELATED_TYPE_SIGNATURE_ALGORITHM,
        cp.signatureAlgorithmRef,
      );
      delete cp.signatureAlgorithmRef;
    }
    if (cp.subjectPublicKeyRef) {
      related = ensureRelated(
        related,
        RELATED_TYPE_SUBJECT_PUBLIC_KEY,
        cp.subjectPublicKeyRef,
      );
      delete cp.subjectPublicKeyRef;
    }
    if (cp.certificateExtension && !cp.certificateFileExtension) {
      cp.certificateFileExtension = cp.certificateExtension;
    }
    if (cp.certificateExtension) {
      delete cp.certificateExtension;
    }
    if (related.length > 0) cp.relatedCryptographicAssets = related;
    else delete cp.relatedCryptographicAssets;
    next.certificateProperties = cp;
  }

  if (next.relatedCryptoMaterialProperties) {
    const rp = { ...next.relatedCryptoMaterialProperties };
    let related = [...(rp.relatedCryptographicAssets ?? [])];
    if (rp.algorithmRef) {
      related = ensureRelated(related, RELATED_TYPE_ALGORITHM, rp.algorithmRef);
      delete rp.algorithmRef;
    }
    if (related.length > 0) rp.relatedCryptographicAssets = related;
    else delete rp.relatedCryptographicAssets;
    next.relatedCryptoMaterialProperties = rp;
  }

  if (next.protocolProperties) {
    const pp = { ...next.protocolProperties };
    pp.type = protocolTypeForSpecVersion(pp.type, "1.7");
    let related = [...(pp.relatedCryptographicAssets ?? [])];
    for (const ref of pp.cryptoRefArray ?? []) {
      related = ensureRelated(related, RELATED_TYPE_PROTOCOL_CRYPTO, ref);
    }
    if (pp.cryptoRefArray?.length) {
      delete pp.cryptoRefArray;
    }
    if (related.length > 0) pp.relatedCryptographicAssets = related;
    else delete pp.relatedCryptographicAssets;
    next.protocolProperties = pp;
  }

  return { ...component, cryptoProperties: next };
}

function convertComponentTo16(
  component: CbomComponent,
  path: string,
  losses: CbomConversionLoss[],
): CbomComponent {
  const crypto = component.cryptoProperties;
  if (!crypto) return { ...component };

  const next = { ...crypto };

  if (next.algorithmProperties) {
    const ap = { ...next.algorithmProperties };
    if (ap.primitive === "key-wrap") {
      pushLoss(
        losses,
        `${path}.cryptoProperties.algorithmProperties.primitive`,
        "primitive",
        '1.7 primitive "key-wrap" mapped to "other" for 1.6',
      );
    }
    ap.primitive = primitiveForSpecVersion(ap.primitive, "1.6");
    if (ap.algorithmFamily) {
      pushLoss(
        losses,
        `${path}.cryptoProperties.algorithmProperties.algorithmFamily`,
        "algorithmFamily",
        `1.7 algorithmFamily "${ap.algorithmFamily}" has no 1.6 field; dropped`,
      );
      delete ap.algorithmFamily;
    }
    if (ap.ellipticCurve) {
      // Best-effort: keep free-text curve for 1.6 deprecated field
      if (!ap.curve) ap.curve = ap.ellipticCurve;
      pushLoss(
        losses,
        `${path}.cryptoProperties.algorithmProperties.ellipticCurve`,
        "ellipticCurve",
        `1.7 ellipticCurve "${ap.ellipticCurve}" projected to deprecated curve for 1.6`,
      );
      delete ap.ellipticCurve;
    }
    if (ap.implementationPlatform) {
      pushLoss(
        losses,
        `${path}.cryptoProperties.algorithmProperties.implementationPlatform`,
        "implementationPlatform",
        "Dropped on 1.6 conversion (not required for CRI subset)",
      );
      delete ap.implementationPlatform;
    }
    if (ap.classicalSecurityLevel !== undefined) {
      pushLoss(
        losses,
        `${path}.cryptoProperties.algorithmProperties.classicalSecurityLevel`,
        "classicalSecurityLevel",
        "Dropped on 1.6 conversion",
      );
      delete ap.classicalSecurityLevel;
    }
    if (ap.nistQuantumSecurityLevel !== undefined) {
      pushLoss(
        losses,
        `${path}.cryptoProperties.algorithmProperties.nistQuantumSecurityLevel`,
        "nistQuantumSecurityLevel",
        "Dropped on 1.6 conversion",
      );
      delete ap.nistQuantumSecurityLevel;
    }
    next.algorithmProperties = ap;
  }

  if (next.certificateProperties) {
    const cp = { ...next.certificateProperties };
    const related = cp.relatedCryptographicAssets ?? [];
    const sig = relatedByType(related, RELATED_TYPE_SIGNATURE_ALGORITHM);
    const spk = relatedByType(related, RELATED_TYPE_SUBJECT_PUBLIC_KEY);
    if (sig && !cp.signatureAlgorithmRef) cp.signatureAlgorithmRef = sig;
    if (spk && !cp.subjectPublicKeyRef) cp.subjectPublicKeyRef = spk;
    for (const rel of related) {
      if (
        rel.type !== RELATED_TYPE_SIGNATURE_ALGORITHM &&
        rel.type !== RELATED_TYPE_SUBJECT_PUBLIC_KEY
      ) {
        pushLoss(
          losses,
          `${path}.cryptoProperties.certificateProperties.relatedCryptographicAssets`,
          "relatedCryptographicAssets",
          `1.7 related asset type "${rel.type ?? "?"}" ref="${rel.ref ?? "?"}" not representable as 1.6 cert refs; dropped`,
        );
      }
    }
    delete cp.relatedCryptographicAssets;
    if (cp.certificateFileExtension) {
      if (!cp.certificateExtension) {
        cp.certificateExtension = cp.certificateFileExtension;
      }
      delete cp.certificateFileExtension;
    }
    if (cp.certificateState?.length) {
      pushLoss(
        losses,
        `${path}.cryptoProperties.certificateProperties.certificateState`,
        "certificateState",
        "1.7 certificate lifecycle state dropped on 1.6 conversion",
      );
      delete cp.certificateState;
    }
    if (cp.serialNumber) {
      // serialNumber exists in both; keep
    }
    next.certificateProperties = cp;
  }

  if (next.relatedCryptoMaterialProperties) {
    const rp = { ...next.relatedCryptoMaterialProperties };
    const related = rp.relatedCryptographicAssets ?? [];
    const alg = relatedByType(related, RELATED_TYPE_ALGORITHM);
    if (alg && !rp.algorithmRef) rp.algorithmRef = alg;
    for (const rel of related) {
      if (rel.type !== RELATED_TYPE_ALGORITHM) {
        pushLoss(
          losses,
          `${path}.cryptoProperties.relatedCryptoMaterialProperties.relatedCryptographicAssets`,
          "relatedCryptographicAssets",
          `1.7 related asset type "${rel.type ?? "?"}" dropped on 1.6 conversion`,
        );
      }
    }
    delete rp.relatedCryptographicAssets;
    next.relatedCryptoMaterialProperties = rp;
  }

  if (next.protocolProperties) {
    const pp = { ...next.protocolProperties };
    const beforeType = pp.type;
    pp.type = protocolTypeForSpecVersion(pp.type, "1.6");
    if (beforeType && beforeType !== pp.type) {
      pushLoss(
        losses,
        `${path}.cryptoProperties.protocolProperties.type`,
        "type",
        `1.7 protocol type "${beforeType}" mapped to "${pp.type}" for 1.6`,
      );
    }
    const related = pp.relatedCryptographicAssets ?? [];
    if (related.length > 0) {
      pp.cryptoRefArray = related
        .map((r) => r.ref)
        .filter((r): r is string => Boolean(r));
      for (const rel of related) {
        if (rel.type && rel.type !== RELATED_TYPE_PROTOCOL_CRYPTO) {
          pushLoss(
            losses,
            `${path}.cryptoProperties.protocolProperties.relatedCryptographicAssets`,
            "relatedCryptographicAssets",
            `1.7 related type "${rel.type}" projected into cryptoRefArray without type on 1.6`,
          );
        }
      }
    }
    delete pp.relatedCryptographicAssets;
    if (pp.cipherSuites?.length) {
      pushLoss(
        losses,
        `${path}.cryptoProperties.protocolProperties.cipherSuites`,
        "cipherSuites",
        "1.7 protocol cipherSuites dropped on 1.6 conversion",
      );
      delete pp.cipherSuites;
    }
    next.protocolProperties = pp;
  }

  return { ...component, cryptoProperties: next };
}

/**
 * Convert a CBOM document between CycloneDX 1.6 and 1.7 wire shapes.
 * Preserves bom-refs. Sets lossy=true when any field cannot round-trip cleanly.
 */
export function convertCbomSpecVersion(
  input: CbomDocument,
  toSpecVersion: CbomSpecVersion,
): CbomConversionResult {
  const from =
    normalizeSpecVersion(input.specVersion) ?? String(input.specVersion);
  const losses: CbomConversionLoss[] = [];

  if (from !== CBOM_SPEC_VERSION_1_6 && from !== CBOM_SPEC_VERSION_1_7) {
    pushLoss(
      losses,
      "specVersion",
      "specVersion",
      `Unknown source specVersion "${input.specVersion}" — conversion best-effort`,
    );
  }

  if (from === toSpecVersion) {
    return {
      document: {
        ...input,
        $schema: cbomSchemaUrlForSpecVersion(toSpecVersion),
        specVersion: toSpecVersion,
      },
      fromSpecVersion: from,
      toSpecVersion,
      lossy: false,
      losses: [],
    };
  }

  const components =
    toSpecVersion === CBOM_SPEC_VERSION_1_7
      ? input.components.map((c, i) =>
          convertComponentTo17(c, `components[${i}]`, losses),
        )
      : input.components.map((c, i) =>
          convertComponentTo16(c, `components[${i}]`, losses),
        );

  const document: CbomDocument = {
    ...input,
    $schema: cbomSchemaUrlForSpecVersion(toSpecVersion),
    specVersion: toSpecVersion,
    components,
  };

  return {
    document,
    fromSpecVersion: from,
    toSpecVersion,
    lossy: losses.length > 0,
    losses,
  };
}

export function isCbomSpecVersionSupported(specVersion: string): boolean {
  const n = normalizeSpecVersion(specVersion);
  return n === CBOM_SPEC_VERSION_1_6 || n === CBOM_SPEC_VERSION_1_7;
}

export function normalizeCbomSpecVersion(
  specVersion: string,
): CbomSpecVersion | null {
  const n = normalizeSpecVersion(specVersion);
  if (n === CBOM_SPEC_VERSION_1_6 || n === CBOM_SPEC_VERSION_1_7) return n;
  return null;
}
