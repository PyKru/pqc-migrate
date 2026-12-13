/**
 * Minimal CycloneDX CBOM XML serialize / parse for the cryptographic-asset subset.
 * Covers JSON↔XML round-trip for CRI-emitted fields; not a full CycloneDX XML suite.
 * Official XSD pins: schemas/bom-1.6.xsd · schemas/bom-1.7.xsd (1.7.2 protocol
 * relatedCryptographicAssets alignment).
 * CBOM-EX-009: parse oid, certificate serialNumber/certificateState/certificateExtension,
 * and component version (serialize already emitted these).
 * CBOM-EX-011: serialize+parse relatedCryptoMaterialProperties (type/id/state/
 * algorithmRef/relatedCryptographicAssets) — never private/secret key material.
 * CBOM-EX-013: serialize+parse algorithmProperties implementationPlatform,
 * classicalSecurityLevel, nistQuantumSecurityLevel.
 * CBOM-EX-017: lock serialize+parse algorithmProperties executionEnvironment +
 * cryptoFunctions (no invent when absent).
 * CBOM-EX-022: lock serialize+parse certificate subjectName/issuerName/
 * notValidBefore/notValidAfter/certificateFormat/certificateFileExtension
 * (no invent when absent).
 * CBOM-EX-024: lock serialize+parse algorithmProperties primitive /
 * algorithmFamily / ellipticCurve / deprecated curve (no invent when absent).
 * CBOM-EX-027: lock serialize+parse certificate signatureAlgorithmRef /
 * subjectPublicKeyRef (no invent when absent).
 * CBOM-EX-034: lock serialize+parse protocolProperties type / version /
 * relatedCryptographicAssets (no invent when absent).
 * CBOM-EX-038: lock serialize+parse component externalReferences
 * (type/url/comment) — never invent when absent; preserves ingest
 * evidenceReference fallback from externalReferences[0].url after XML RT.
 * CBOM-EX-040: lock serialize+parse metadata.tools.components
 * (type/name/version) — never invent when absent; preserves ingest
 * toolMeta provenance after XML RT.
 * CBOM-EX-041: lock serialize+parse metadata.component
 * (type/name/version) — never invent when absent; strip tools first
 * so nested tool components are not mistaken for root metadata.component.
 * CBOM-EX-042: lock serialize+parse metadata.properties
 * (name/value) — never invent when absent; strip tools+component first
 * so nested property tags cannot contaminate root metadata.properties
 * (evidence integrity for pqcmigrate:private-keys-included etc.).
 * CBOM-EX-046: lock serialize+parse component group / purl / licenses
 * (SPDX id|name subset) — never invent when absent; strip licenses before
 * name/group/purl so nested license name/id are not mistaken for identity.
 * CBOM-EX-047: lock serialize+parse component supplier (name/url subset).
 * CBOM-EX-048: lock serialize+parse license expression under licenses.
 * CBOM-EX-050: whitespace-only omit hygiene for group/purl on emit.
 * TRANSFORM-05 WP-CBOM-CPE: lock serialize+parse component cpe / swid subset
 * (never invent CPE from algorithm names; omit when absent).
 */

import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION_1_6,
  CBOM_SPEC_VERSION_1_7,
  type CbomCipherSuite,
  type CbomComponent,
  type CbomDocument,
  type CbomLicenseChoice,
  type CbomOrganizationalEntity,
  type CbomProperty,
  type CbomSwidTag,
  type CbomRelatedCryptographicAsset,
  type CbomSpecVersion,
  type CbomValidationIssue,
  type CbomValidationResult,
} from "./types";
import { normalizeCbomSpecVersion } from "./convert";
import { validateCbomDocument } from "./validate";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function el(
  name: string,
  attrs: Record<string, string | undefined>,
  body?: string,
): string {
  const attrText = Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => ` ${k}="${esc(v!)}"`)
    .join("");
  if (body === undefined || body === "") {
    return `<${name}${attrText}/>`;
  }
  return `<${name}${attrText}>${body}</${name}>`;
}

function propsXml(properties: CbomProperty[] | undefined): string {
  if (!properties?.length) return "";
  return properties
    .map((p) =>
      el("property", { name: p.name }, esc(p.value)),
    )
    .join("");
}

function relatedXml(
  assets: CbomRelatedCryptographicAsset[] | undefined,
): string {
  if (!assets?.length) return "";
  const inner = assets
    .map((a) => {
      const parts: string[] = [];
      if (a.type) parts.push(el("type", {}, esc(a.type)));
      if (a.ref) parts.push(el("ref", {}, esc(a.ref)));
      return el("relatedCryptographicAsset", {}, parts.join(""));
    })
    .join("");
  return el("relatedCryptographicAssets", {}, inner);
}

/**
 * CBOM-EX-045 — hashes on externalReferences (alg + content). Never invent.
 */
function hashesXml(
  hashes: NonNullable<
    NonNullable<CbomComponent["externalReferences"]>[number]["hashes"]
  > | undefined,
): string {
  if (!hashes?.length) return "";
  const inner = hashes
    .map((h) => el("hash", { alg: h.alg }, esc(h.content)))
    .join("");
  return el("hashes", {}, inner);
}

/**
 * CBOM-EX-046/048 — licenses (SPDX id and/or name and/or expression).
 * Never invent. Skip empty/whitespace choices; omit whole block if none.
 */
function licensesXml(
  licenses: CbomLicenseChoice[] | undefined,
): string {
  if (!licenses?.length) return "";
  const inner = licenses
    .map((lic) => {
      // CBOM-EX-048: expression is a sibling choice under <licenses>, not
      // nested inside <license>.
      const expression = lic.expression?.trim();
      if (expression) {
        return el("expression", {}, esc(expression));
      }
      const parts: string[] = [];
      const id = lic.id?.trim();
      const name = lic.name?.trim();
      if (id) parts.push(el("id", {}, esc(id)));
      if (name) parts.push(el("name", {}, esc(name)));
      if (!parts.length) return "";
      return el("license", {}, parts.join(""));
    })
    .filter((block) => block.length > 0)
    .join("");
  if (!inner) return "";
  return el("licenses", {}, inner);
}

/**
 * CBOM-EX-047 — supplier organizationalEntity subset (name + optional url).
 * Never invent. Omit whitespace-only name/url.
 */
function supplierXml(
  supplier: CbomOrganizationalEntity | undefined,
): string {
  if (!supplier) return "";
  const parts: string[] = [];
  const name = supplier.name?.trim();
  const url = supplier.url?.trim();
  if (name) parts.push(el("name", {}, esc(name)));
  if (url) parts.push(el("url", {}, esc(url)));
  if (!parts.length) return "";
  return el("supplier", {}, parts.join(""));
}

/**
 * CBOM-EX-038 — CycloneDX externalReferences (reference@type + url + optional comment).
 * CBOM-EX-045 — optional hashes/properties on references (never invent when absent).
 */
function externalReferencesXml(
  refs: NonNullable<CbomComponent["externalReferences"]> | undefined,
): string {
  if (!refs?.length) return "";
  const inner = refs
    .map((r) => {
      const parts: string[] = [el("url", {}, esc(r.url))];
      if (r.comment) parts.push(el("comment", {}, esc(r.comment)));
      if (r.hashes?.length) parts.push(hashesXml(r.hashes));
      if (r.properties?.length) {
        parts.push(el("properties", {}, propsXml(r.properties)));
      }
      return el("reference", { type: r.type }, parts.join(""));
    })
    .join("");
  return el("externalReferences", {}, inner);
}

function algorithmPropsXml(
  ap: NonNullable<
    NonNullable<CbomComponent["cryptoProperties"]>["algorithmProperties"]
  >,
): string {
  const parts: string[] = [];
  if (ap.primitive) parts.push(el("primitive", {}, esc(ap.primitive)));
  if (ap.algorithmFamily) {
    parts.push(el("algorithmFamily", {}, esc(ap.algorithmFamily)));
  }
  if (ap.parameterSetIdentifier) {
    parts.push(
      el("parameterSetIdentifier", {}, esc(ap.parameterSetIdentifier)),
    );
  }
  if (ap.curve) parts.push(el("curve", {}, esc(ap.curve)));
  if (ap.ellipticCurve) {
    parts.push(el("ellipticCurve", {}, esc(ap.ellipticCurve)));
  }
  if (ap.executionEnvironment) {
    parts.push(el("executionEnvironment", {}, esc(ap.executionEnvironment)));
  }
  // CBOM-EX-013: platform + security levels (typed; sparsely populated on discovery).
  if (ap.implementationPlatform) {
    parts.push(
      el("implementationPlatform", {}, esc(ap.implementationPlatform)),
    );
  }
  if (ap.classicalSecurityLevel !== undefined) {
    parts.push(
      el("classicalSecurityLevel", {}, String(ap.classicalSecurityLevel)),
    );
  }
  if (ap.nistQuantumSecurityLevel !== undefined) {
    parts.push(
      el(
        "nistQuantumSecurityLevel",
        {},
        String(ap.nistQuantumSecurityLevel),
      ),
    );
  }
  if (ap.cryptoFunctions?.length) {
    parts.push(
      el(
        "cryptoFunctions",
        {},
        ap.cryptoFunctions.map((f) => el("cryptoFunction", {}, esc(f))).join(""),
      ),
    );
  }
  return el("algorithmProperties", {}, parts.join(""));
}

function certificatePropsXml(
  cp: NonNullable<
    NonNullable<CbomComponent["cryptoProperties"]>["certificateProperties"]
  >,
): string {
  const parts: string[] = [];
  if (cp.serialNumber) parts.push(el("serialNumber", {}, esc(cp.serialNumber)));
  if (cp.subjectName) parts.push(el("subjectName", {}, esc(cp.subjectName)));
  if (cp.issuerName) parts.push(el("issuerName", {}, esc(cp.issuerName)));
  if (cp.notValidBefore) {
    parts.push(el("notValidBefore", {}, esc(cp.notValidBefore)));
  }
  if (cp.notValidAfter) {
    parts.push(el("notValidAfter", {}, esc(cp.notValidAfter)));
  }
  if (cp.signatureAlgorithmRef) {
    parts.push(el("signatureAlgorithmRef", {}, esc(cp.signatureAlgorithmRef)));
  }
  if (cp.subjectPublicKeyRef) {
    parts.push(el("subjectPublicKeyRef", {}, esc(cp.subjectPublicKeyRef)));
  }
  if (cp.certificateFormat) {
    parts.push(el("certificateFormat", {}, esc(cp.certificateFormat)));
  }
  if (cp.certificateFileExtension) {
    parts.push(
      el("certificateFileExtension", {}, esc(cp.certificateFileExtension)),
    );
  }
  if (cp.certificateExtension) {
    parts.push(el("certificateExtension", {}, esc(cp.certificateExtension)));
  }
  if (cp.certificateState?.length) {
    const states = cp.certificateState
      .map((s) => {
        const sp: string[] = [];
        if (s.state) sp.push(el("state", {}, esc(s.state)));
        if (s.name) sp.push(el("name", {}, esc(s.name)));
        if (s.description) sp.push(el("description", {}, esc(s.description)));
        if (s.reason) sp.push(el("reason", {}, esc(s.reason)));
        return el("certificateState", {}, sp.join(""));
      })
      .join("");
    // CycloneDX uses repeating certificateState under certificateProperties
    parts.push(states);
  }
  parts.push(relatedXml(cp.relatedCryptographicAssets));
  return el("certificateProperties", {}, parts.join(""));
}

function relatedCryptoMaterialPropsXml(
  rp: NonNullable<
    NonNullable<
      CbomComponent["cryptoProperties"]
    >["relatedCryptoMaterialProperties"]
  >,
): string {
  // CBOM-EX-011: subset fields already typed in CbomRelatedCryptoMaterialProperties.
  // Never emit private/secret key bytes — metadata refs only.
  const parts: string[] = [];
  if (rp.type) parts.push(el("type", {}, esc(rp.type)));
  if (rp.id) parts.push(el("id", {}, esc(rp.id)));
  if (rp.state) parts.push(el("state", {}, esc(rp.state)));
  if (rp.algorithmRef) parts.push(el("algorithmRef", {}, esc(rp.algorithmRef)));
  parts.push(relatedXml(rp.relatedCryptographicAssets));
  return el("relatedCryptoMaterialProperties", {}, parts.join(""));
}

function protocolPropsXml(
  pp: NonNullable<
    NonNullable<CbomComponent["cryptoProperties"]>["protocolProperties"]
  >,
): string {
  const parts: string[] = [];
  if (pp.type) parts.push(el("type", {}, esc(pp.type)));
  if (pp.version) parts.push(el("version", {}, esc(pp.version)));
  if (pp.cipherSuites?.length) {
    // CBOM-EX-007: serialize name / algorithms / identifiers (parse must round-trip).
    const suites = pp.cipherSuites
      .map((cs) => {
        const csp: string[] = [];
        if (cs.name) csp.push(el("name", {}, esc(cs.name)));
        if (cs.algorithms?.length) {
          csp.push(
            el(
              "algorithms",
              {},
              cs.algorithms.map((a) => el("algorithm", {}, esc(a))).join(""),
            ),
          );
        }
        if (cs.identifiers?.length) {
          csp.push(
            el(
              "identifiers",
              {},
              cs.identifiers
                .map((i) => el("identifier", {}, esc(i)))
                .join(""),
            ),
          );
        }
        return el("cipherSuite", {}, csp.join(""));
      })
      .join("");
    parts.push(el("cipherSuites", {}, suites));
  }
  if (pp.cryptoRefArray?.length) {
    parts.push(
      el(
        "cryptoRefArray",
        {},
        pp.cryptoRefArray.map((r) => el("ref", {}, esc(r))).join(""),
      ),
    );
  }
  // 1.7.2 XML: protocolProperties/relatedCryptographicAssets/relatedCryptographicAsset
  parts.push(relatedXml(pp.relatedCryptographicAssets));
  return el("protocolProperties", {}, parts.join(""));
}

function componentXml(component: CbomComponent): string {
  const parts: string[] = [];
  // CBOM-EX-047: emit supplier only when present — never invent.
  const supplierBlock = supplierXml(component.supplier);
  if (supplierBlock) parts.push(supplierBlock);
  // CBOM-EX-046/050: emit group only when non-whitespace — never invent.
  const groupTrimmed = component.group?.trim();
  if (groupTrimmed) {
    parts.push(el("group", {}, esc(groupTrimmed)));
  }
  parts.push(el("name", {}, esc(component.name)));
  if (component.version) parts.push(el("version", {}, esc(component.version)));
  // CBOM-EX-037: emit description only when present — never invent.
  if (component.description) {
    parts.push(el("description", {}, esc(component.description)));
  }
  // CBOM-EX-046/048: emit licenses only when present — never invent empty array.
  const licensesBlock = licensesXml(component.licenses);
  if (licensesBlock) parts.push(licensesBlock);
  // CBOM-EX-046/050: emit purl only when non-whitespace — never invent.
  const purlTrimmed = component.purl?.trim();
  if (purlTrimmed) {
    parts.push(el("purl", {}, esc(purlTrimmed)));
  }
  // TRANSFORM-05 WP-CBOM-CPE: emit cpe/swid only when present — never invent.
  const cpeTrimmed = component.cpe?.trim();
  if (cpeTrimmed) {
    parts.push(el("cpe", {}, esc(cpeTrimmed)));
  }
  const swidBlock = swidXml(component.swid);
  if (swidBlock) parts.push(swidBlock);
  if (component.cryptoProperties) {
    const cp = component.cryptoProperties;
    const cryptoParts: string[] = [
      el("assetType", {}, esc(cp.assetType)),
    ];
    if (cp.algorithmProperties) {
      cryptoParts.push(algorithmPropsXml(cp.algorithmProperties));
    }
    if (cp.certificateProperties) {
      cryptoParts.push(certificatePropsXml(cp.certificateProperties));
    }
    if (cp.protocolProperties) {
      cryptoParts.push(protocolPropsXml(cp.protocolProperties));
    }
    if (cp.relatedCryptoMaterialProperties) {
      cryptoParts.push(
        relatedCryptoMaterialPropsXml(cp.relatedCryptoMaterialProperties),
      );
    }
    if (cp.oid) cryptoParts.push(el("oid", {}, esc(cp.oid)));
    parts.push(el("cryptoProperties", {}, cryptoParts.join("")));
  }
  if (component.properties?.length) {
    parts.push(el("properties", {}, propsXml(component.properties)));
  }
  // CBOM-EX-038: emit externalReferences only when present — never invent.
  if (component.externalReferences?.length) {
    parts.push(externalReferencesXml(component.externalReferences));
  }
  return el(
    "component",
    { type: component.type, "bom-ref": component["bom-ref"] },
    parts.join(""),
  );
}

/**
 * Serialize a CBOM document to CycloneDX XML (cryptographic subset).
 */
export function serializeCbomToXml(document: CbomDocument): string {
  const spec =
    normalizeCbomSpecVersion(document.specVersion) ??
    (document.specVersion as string);
  const metaParts: string[] = [];
  if (document.metadata.timestamp) {
    metaParts.push(el("timestamp", {}, esc(document.metadata.timestamp)));
  }
  if (document.metadata.tools?.components?.length) {
    const tools = document.metadata.tools.components
      .map((t) => {
        const tp: string[] = [el("name", {}, esc(t.name))];
        if (t.version) tp.push(el("version", {}, esc(t.version)));
        return el("component", { type: t.type }, tp.join(""));
      })
      .join("");
    metaParts.push(
      el("tools", {}, el("components", {}, tools)),
    );
  }
  if (document.metadata.component) {
    const mc = document.metadata.component;
    const mp: string[] = [el("name", {}, esc(mc.name))];
    if (mc.version) mp.push(el("version", {}, esc(mc.version)));
    metaParts.push(el("component", { type: mc.type }, mp.join("")));
  }
  if (document.metadata.properties?.length) {
    metaParts.push(el("properties", {}, propsXml(document.metadata.properties)));
  }

  const components = document.components.map(componentXml).join("");
  const dependencies = (document.dependencies ?? [])
    .map((d) => {
      const deps = (d.dependsOn ?? [])
        .map((ref) => el("dependency", { ref }, ""))
        .join("");
      return el("dependency", { ref: d.ref }, deps);
    })
    .join("");

  const body = [
    el("metadata", {}, metaParts.join("")),
    el("components", {}, components),
    dependencies ? el("dependencies", {}, dependencies) : "",
  ].join("");

  const ns =
    spec === CBOM_SPEC_VERSION_1_6
      ? "http://cyclonedx.org/schema/bom/1.6"
      : "http://cyclonedx.org/schema/bom/1.7";

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    el(
      "bom",
      {
        xmlns: ns,
        version: String(document.version),
        serialNumber: document.serialNumber,
      },
      body,
    )
  );
}

/**
 * Very small XML tag extractor for CBOM round-trip tests (not a general XML parser).
 * Uses indexOf scanning (not `new RegExp(tag/name)`) to avoid Semgrep
 * detect-non-literal-regexp on controlled CBOM element names.
 */
const XML_NAME_OK = /^[A-Za-z_][\w.-]*$/;

function openTagEnd(xml: string, tag: string, start: number): number {
  const afterName = start + 1 + tag.length;
  const ch = xml[afterName];
  if (ch !== ">" && ch !== "/" && ch !== " " && ch !== "\t" && ch !== "\n" && ch !== "\r") {
    return -1;
  }
  return xml.indexOf(">", afterName);
}

function textContent(xml: string, tag: string): string | undefined {
  if (!XML_NAME_OK.test(tag)) return undefined;
  const openPrefix = `<${tag}`;
  const close = `</${tag}>`;
  let pos = 0;
  while (pos < xml.length) {
    const start = xml.indexOf(openPrefix, pos);
    if (start < 0) return undefined;
    const gt = openTagEnd(xml, tag, start);
    if (gt < 0) {
      pos = start + openPrefix.length;
      continue;
    }
    if (xml[gt - 1] === "/") {
      pos = gt + 1;
      continue;
    }
    const end = xml.indexOf(close, gt + 1);
    if (end < 0) return undefined;
    return decodeXml(xml.slice(gt + 1, end).trim());
  }
  return undefined;
}

function decodeXml(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function attr(xml: string, name: string): string | undefined {
  if (!XML_NAME_OK.test(name)) return undefined;
  const needle = `${name}="`;
  const start = xml.indexOf(needle);
  if (start < 0) return undefined;
  const valueStart = start + needle.length;
  const valueEnd = xml.indexOf('"', valueStart);
  if (valueEnd < 0) return undefined;
  return decodeXml(xml.slice(valueStart, valueEnd));
}

function allBlocks(xml: string, tag: string): string[] {
  if (!XML_NAME_OK.test(tag)) return [];
  const openPrefix = `<${tag}`;
  const close = `</${tag}>`;
  const out: string[] = [];
  let pos = 0;
  while (pos < xml.length) {
    const start = xml.indexOf(openPrefix, pos);
    if (start < 0) break;
    const gt = openTagEnd(xml, tag, start);
    if (gt < 0) {
      pos = start + openPrefix.length;
      continue;
    }
    if (xml[gt - 1] === "/") {
      out.push(xml.slice(start, gt + 1));
      pos = gt + 1;
      continue;
    }
    const end = xml.indexOf(close, gt + 1);
    if (end < 0) break;
    out.push(xml.slice(start, end + close.length));
    pos = end + close.length;
  }
  return out;
}

function parseProperties(xml: string): CbomProperty[] {
  const blocks = allBlocks(xml, "property");
  return blocks
    .map((b) => {
      const name = attr(b, "name");
      const value = b.replace(/<property[^>]*>/, "").replace(/<\/property>/, "");
      if (!name) return null;
      return { name, value: decodeXml(value.trim()) };
    })
    .filter((p): p is CbomProperty => Boolean(p));
}

function parseRelated(xml: string): CbomRelatedCryptographicAsset[] {
  const container = textContent(xml, "relatedCryptographicAssets");
  if (!container) return [];
  return allBlocks(`<x>${container}</x>`, "relatedCryptographicAsset").map(
    (b) => ({
      type: textContent(b, "type"),
      ref: textContent(b, "ref"),
    }),
  );
}

function stripOuterTag(block: string, tag: string): string {
  if (!XML_NAME_OK.test(tag)) return block;
  const gt = openTagEnd(block, tag, 0);
  if (gt < 0) return block;
  const close = `</${tag}>`;
  const end = block.endsWith(close)
    ? block.length - close.length
    : block.length;
  return block.slice(gt + 1, end).trim();
}

function parseSimpleTagList(
  xml: string,
  containerTag: string,
  itemTag: string,
): string[] | undefined {
  const container = textContent(xml, containerTag);
  if (!container) return undefined;
  const values = allBlocks(`<x>${container}</x>`, itemTag).map((b) =>
    decodeXml(stripOuterTag(b, itemTag)),
  );
  return values.length > 0 ? values : undefined;
}

/**
 * CBOM-EX-009 — restore repeating certificateState dropped by prior subset parse.
 */
function parseCertificateStates(
  certXml: string,
):
  | NonNullable<
      NonNullable<
        NonNullable<CbomComponent["cryptoProperties"]>["certificateProperties"]
      >["certificateState"]
    >
  | undefined {
  const blocks = allBlocks(`<c>${certXml}</c>`, "certificateState");
  if (blocks.length === 0) return undefined;
  return blocks.map((b) => {
    const state = textContent(`<s>${b}</s>`, "state");
    const name = textContent(`<s>${b}</s>`, "name");
    const description = textContent(`<s>${b}</s>`, "description");
    const reason = textContent(`<s>${b}</s>`, "reason");
    return {
      ...(state ? { state } : {}),
      ...(name ? { name } : {}),
      ...(description ? { description } : {}),
      ...(reason ? { reason } : {}),
    };
  });
}

/**
 * CBOM-EX-007 — restore protocol cipherSuites dropped by prior subset parse.
 */
function parseCipherSuites(protoXml: string): CbomCipherSuite[] | undefined {
  const container = textContent(`<p>${protoXml}</p>`, "cipherSuites");
  if (!container) return undefined;
  const suites = allBlocks(`<x>${container}</x>`, "cipherSuite").map((b) => {
    const name = textContent(b, "name");
    const algorithms = parseSimpleTagList(b, "algorithms", "algorithm");
    const identifiers = parseSimpleTagList(b, "identifiers", "identifier");
    const suite: CbomCipherSuite = {
      ...(name ? { name } : {}),
      ...(algorithms ? { algorithms } : {}),
      ...(identifiers ? { identifiers } : {}),
    };
    return suite;
  });
  return suites.length > 0 ? suites : undefined;
}

function parseCryptoRefArray(protoXml: string): string[] | undefined {
  return parseSimpleTagList(`<p>${protoXml}</p>`, "cryptoRefArray", "ref");
}

/**
 * CBOM-EX-041 — restore root metadata.component dropped by prior subset parse.
 * Strips tools first so nested tools/components/component are not matched.
 * Requires type + name; version optional. Never invent when absent.
 */
function parseMetadataRootComponent(
  metadataXml: string,
): NonNullable<CbomDocument["metadata"]["component"]> | undefined {
  const withoutTools = metadataXml.replace(
    /<tools\b[\s\S]*?<\/tools>/,
    "",
  );
  const blocks = allBlocks(`<m>${withoutTools}</m>`, "component");
  if (blocks.length === 0) return undefined;
  const b = blocks[0]!;
  const type = attr(b, "type");
  const name = textContent(b, "name");
  if (!type || !name) return undefined;
  const version = textContent(b, "version");
  return {
    type,
    name,
    ...(version ? { version } : {}),
  };
}

/**
 * CBOM-EX-042 — restore metadata.properties with scoped parse.
 * Prior subset scanned every <property> under metadata (latent contamination
 * if tools/component ever nested properties). Strip tools + root component
 * first, then read only the top-level <properties> container. Never invent.
 */
function parseMetadataProperties(
  metadataXml: string,
): CbomProperty[] | undefined {
  const withoutTools = metadataXml.replace(
    /<tools\b[\s\S]*?<\/tools>/,
    "",
  );
  const withoutComponent = withoutTools.replace(
    /<component\b[\s\S]*?<\/component>/,
    "",
  );
  const propsSection = textContent(`<m>${withoutComponent}</m>`, "properties");
  if (!propsSection) return undefined;
  const props = parseProperties(propsSection);
  return props.length > 0 ? props : undefined;
}

/**
 * CBOM-EX-040 — restore metadata.tools.components dropped by prior subset parse.
 * Scoped under tools/components only (never confuses metadata.component).
 * Requires type + name; version optional. Never invent empty tools.
 */
function parseMetadataTools(
  metadataXml: string,
): NonNullable<CbomDocument["metadata"]["tools"]> | undefined {
  const toolsSection = textContent(`<m>${metadataXml}</m>`, "tools");
  if (!toolsSection) return undefined;
  const componentsInner = textContent(`<t>${toolsSection}</t>`, "components");
  if (!componentsInner) return undefined;
  const components = allBlocks(`<c>${componentsInner}</c>`, "component")
    .map((b) => {
      const type = attr(b, "type");
      const name = textContent(b, "name");
      if (!type || !name) return null;
      const version = textContent(b, "version");
      return {
        type,
        name,
        ...(version ? { version } : {}),
      };
    })
    .filter(
      (c): c is { type: string; name: string; version?: string } => c !== null,
    );
  return components.length > 0 ? { components } : undefined;
}

/**
 * CBOM-EX-045 — restore hashes inside a reference block. Never invent.
 */
function parseHashes(
  referenceXml: string,
): NonNullable<
  NonNullable<CbomComponent["externalReferences"]>[number]["hashes"]
> | undefined {
  const container = textContent(referenceXml, "hashes");
  if (!container) return undefined;
  const hashes = allBlocks(`<h>${container}</h>`, "hash")
    .map((b) => {
      const alg = attr(b, "alg");
      const content = b
        .replace(/<hash\b[^>]*>/, "")
        .replace(/<\/hash>/, "");
      if (!alg || !content.trim()) return null;
      return { alg, content: decodeXml(content.trim()) };
    })
    .filter(
      (h): h is { alg: string; content: string } => h !== null,
    );
  return hashes.length > 0 ? hashes : undefined;
}

/**
 * CBOM-EX-046/048 — restore component licenses (id/name and/or expression).
 * Never invent [].
 */
function parseLicenses(
  componentXml: string,
): CbomLicenseChoice[] | undefined {
  const container = textContent(componentXml, "licenses");
  if (!container) return undefined;
  const wrapped = `<l>${container}</l>`;
  const fromLicense = allBlocks(wrapped, "license")
    .map((b) => {
      const id = textContent(b, "id");
      const name = textContent(b, "name");
      if (!id && !name) return null;
      return {
        ...(id ? { id } : {}),
        ...(name ? { name } : {}),
      };
    })
    .filter((lic): lic is CbomLicenseChoice => lic !== null);
  // CBOM-EX-048: expression siblings under licenses.
  const fromExpression: CbomLicenseChoice[] = [];
  for (const b of allBlocks(wrapped, "expression")) {
    const expression = b
      .replace(/<expression\b[^>]*>/, "")
      .replace(/<\/expression>/, "")
      .trim();
    if (!expression) continue;
    fromExpression.push({ expression: decodeXml(expression) });
  }
  const licenses = [...fromLicense, ...fromExpression];
  return licenses.length > 0 ? licenses : undefined;
}

/**
 * TRANSFORM-05 WP-CBOM-CPE — SWID tag subset emit (tagId+name required).
 * Never invent empty tags.
 */
function swidXml(swid: CbomSwidTag | undefined): string {
  if (!swid) return "";
  const tagId = swid.tagId?.trim();
  const name = swid.name?.trim();
  if (!tagId || !name) return "";
  const attrs: Record<string, string> = { tagId, name };
  const version = swid.version?.trim();
  if (version) attrs.version = version;
  return el("swid", attrs, "");
}

/**
 * TRANSFORM-05 WP-CBOM-CPE — restore cpe string. Never invent.
 */
function parseCpe(componentXml: string): string | undefined {
  const cpe = textContent(componentXml, "cpe")?.trim();
  return cpe || undefined;
}

/**
 * TRANSFORM-05 WP-CBOM-CPE — restore swid tagId+name (+ optional version).
 */
function parseSwid(componentXml: string): CbomSwidTag | undefined {
  const match = componentXml.match(/<swid\b[^>]*\/?>/);
  if (!match) return undefined;
  const tag = match[0]!;
  const tagId = attr(tag, "tagId")?.trim();
  const name = attr(tag, "name")?.trim();
  const version = attr(tag, "version")?.trim();
  if (!tagId || !name) return undefined;
  return version
    ? { tagId, name, version }
    : { tagId, name };
}

/**
 * CBOM-EX-047 — restore component supplier (name + optional url). Never invent.
 */
function parseSupplier(
  componentXml: string,
): CbomOrganizationalEntity | undefined {
  const container = textContent(componentXml, "supplier");
  if (!container) return undefined;
  const wrapped = `<s>${container}</s>`;
  const name = textContent(wrapped, "name");
  const url = textContent(wrapped, "url");
  if (!name && !url) return undefined;
  return {
    ...(name ? { name } : {}),
    ...(url ? { url } : {}),
  };
}

/**
 * CBOM-EX-038 — restore component externalReferences dropped by prior subset.
 * Requires reference@type + url; comment optional.
 * CBOM-EX-045 — optional hashes/properties. Never invent empty arrays.
 */
function parseExternalReferences(
  componentXml: string,
): NonNullable<CbomComponent["externalReferences"]> | undefined {
  const container = textContent(componentXml, "externalReferences");
  if (!container) return undefined;
  const refs = allBlocks(`<x>${container}</x>`, "reference")
    .map((b) => {
      const type = attr(b, "type");
      const url = textContent(b, "url");
      if (!type || !url) return null;
      const comment = textContent(b, "comment");
      const hashes = parseHashes(b);
      const propsSection = textContent(b, "properties");
      const properties = propsSection
        ? parseProperties(propsSection)
        : undefined;
      return {
        type,
        url,
        ...(comment ? { comment } : {}),
        ...(hashes ? { hashes } : {}),
        ...(properties && properties.length > 0 ? { properties } : {}),
      };
    })
    .filter(
      (
        r,
      ): r is {
        type: string;
        url: string;
        comment?: string;
        hashes?: { alg: string; content: string }[];
        properties?: { name: string; value: string }[];
      } => r !== null,
    );
  return refs.length > 0 ? refs : undefined;
}

/**
 * Parse a CBOM XML document produced by serializeCbomToXml (subset parser).
 */
export function parseCbomFromXml(xml: string): CbomDocument {
  const bomOpen = xml.match(/<bom\b[^>]*>/);
  if (!bomOpen) {
    throw new Error("Invalid CBOM XML: missing <bom> root");
  }
  const xmlns = attr(bomOpen[0]!, "xmlns") ?? "";
  const specVersion: CbomSpecVersion = xmlns.includes("/1.6")
    ? CBOM_SPEC_VERSION_1_6
    : CBOM_SPEC_VERSION_1_7;
  const serialNumber = attr(bomOpen[0]!, "serialNumber");
  const versionRaw = attr(bomOpen[0]!, "version");
  if (!serialNumber) {
    throw new Error("Invalid CBOM XML: missing serialNumber");
  }

  const metadataBlock = textContent(xml, "metadata") ?? "";
  const timestamp = textContent(`<m>${metadataBlock}</m>`, "timestamp") ?? "";
  // CBOM-EX-042: scoped metadata.properties (strip tools+component first).
  const metaProps = parseMetadataProperties(metadataBlock);

  // Strip metadata so nested tools/components is not mistaken for BOM components.
  const withoutMetadata = xml.replace(
    /<metadata\b[^>]*>[\s\S]*?<\/metadata>/,
    "",
  );

  const componentBlocks = (() => {
    const componentsSection = textContent(withoutMetadata, "components") ?? "";
    return allBlocks(`<c>${componentsSection}</c>`, "component");
  })();

  const components: CbomComponent[] = componentBlocks.map((block) => {
    const type = attr(block, "type") ?? "cryptographic-asset";
    const bomRef = attr(block, "bom-ref") ?? "";
    // CBOM-EX-046/047: strip licenses + supplier (+ crypto) before identity
    // fields so nested <name> tags are not mistaken for component name/group.
    const withoutLicensesOrCrypto = block
      .replace(/<licenses\b[\s\S]*?<\/licenses>/, "")
      .replace(/<supplier\b[\s\S]*?<\/supplier>/, "")
      .replace(/<cryptoProperties\b[\s\S]*?<\/cryptoProperties>/, "");
    const name = textContent(withoutLicensesOrCrypto, "name") ?? "";
    const description = textContent(withoutLicensesOrCrypto, "description");
    const group = textContent(withoutLicensesOrCrypto, "group");
    const purl = textContent(withoutLicensesOrCrypto, "purl");
    const licenses = parseLicenses(block);
    const supplier = parseSupplier(block);
    const cpe = parseCpe(withoutLicensesOrCrypto);
    const swid = parseSwid(withoutLicensesOrCrypto);
    const cryptoBlock = textContent(block, "cryptoProperties");
    let cryptoProperties: CbomComponent["cryptoProperties"];
    if (cryptoBlock) {
      const assetType = (textContent(`<c>${cryptoBlock}</c>`, "assetType") ??
        "unknown") as NonNullable<
        CbomComponent["cryptoProperties"]
      >["assetType"];
      cryptoProperties = { assetType };
      const ap = textContent(`<c>${cryptoBlock}</c>`, "algorithmProperties");
      if (ap) {
        const fnBlock = textContent(`<a>${ap}</a>`, "cryptoFunctions");
        // CBOM-EX-013: restore implementationPlatform + security levels.
        const classicalRaw = textContent(
          `<a>${ap}</a>`,
          "classicalSecurityLevel",
        );
        const nistRaw = textContent(`<a>${ap}</a>`, "nistQuantumSecurityLevel");
        const classicalSecurityLevel =
          classicalRaw !== undefined && classicalRaw !== ""
            ? Number(classicalRaw)
            : undefined;
        const nistQuantumSecurityLevel =
          nistRaw !== undefined && nistRaw !== "" ? Number(nistRaw) : undefined;
        cryptoProperties.algorithmProperties = {
          primitive: textContent(`<a>${ap}</a>`, "primitive"),
          algorithmFamily: textContent(`<a>${ap}</a>`, "algorithmFamily"),
          parameterSetIdentifier: textContent(
            `<a>${ap}</a>`,
            "parameterSetIdentifier",
          ),
          curve: textContent(`<a>${ap}</a>`, "curve"),
          ellipticCurve: textContent(`<a>${ap}</a>`, "ellipticCurve"),
          executionEnvironment: textContent(
            `<a>${ap}</a>`,
            "executionEnvironment",
          ),
          implementationPlatform: textContent(
            `<a>${ap}</a>`,
            "implementationPlatform",
          ),
          ...(classicalSecurityLevel !== undefined &&
          Number.isFinite(classicalSecurityLevel)
            ? { classicalSecurityLevel }
            : {}),
          ...(nistQuantumSecurityLevel !== undefined &&
          Number.isFinite(nistQuantumSecurityLevel)
            ? { nistQuantumSecurityLevel }
            : {}),
          cryptoFunctions: fnBlock
            ? allBlocks(`<f>${fnBlock}</f>`, "cryptoFunction").map((f) =>
                decodeXml(
                  f
                    .replace(/<cryptoFunction[^>]*>/, "")
                    .replace(/<\/cryptoFunction>/, "")
                    .trim(),
                ),
              )
            : undefined,
        };
      }
      const cert = textContent(`<c>${cryptoBlock}</c>`, "certificateProperties");
      if (cert) {
        // CBOM-EX-009: restore serialNumber / certificateExtension / certificateState
        // that serialize already emitted but prior subset parse dropped.
        const certificateState = parseCertificateStates(cert);
        cryptoProperties.certificateProperties = {
          serialNumber: textContent(`<c>${cert}</c>`, "serialNumber"),
          subjectName: textContent(`<c>${cert}</c>`, "subjectName"),
          issuerName: textContent(`<c>${cert}</c>`, "issuerName"),
          notValidBefore: textContent(`<c>${cert}</c>`, "notValidBefore"),
          notValidAfter: textContent(`<c>${cert}</c>`, "notValidAfter"),
          signatureAlgorithmRef: textContent(
            `<c>${cert}</c>`,
            "signatureAlgorithmRef",
          ),
          subjectPublicKeyRef: textContent(
            `<c>${cert}</c>`,
            "subjectPublicKeyRef",
          ),
          certificateFormat: textContent(`<c>${cert}</c>`, "certificateFormat"),
          certificateFileExtension: textContent(
            `<c>${cert}</c>`,
            "certificateFileExtension",
          ),
          certificateExtension: textContent(
            `<c>${cert}</c>`,
            "certificateExtension",
          ),
          ...(certificateState ? { certificateState } : {}),
          relatedCryptographicAssets: parseRelated(cert),
        };
      }
      const proto = textContent(`<c>${cryptoBlock}</c>`, "protocolProperties");
      if (proto) {
        const cipherSuites = parseCipherSuites(proto);
        const cryptoRefArray = parseCryptoRefArray(proto);
        const relatedCryptographicAssets = parseRelated(proto);
        cryptoProperties.protocolProperties = {
          type: textContent(`<p>${proto}</p>`, "type"),
          version: textContent(`<p>${proto}</p>`, "version"),
          ...(cipherSuites ? { cipherSuites } : {}),
          ...(cryptoRefArray ? { cryptoRefArray } : {}),
          ...(relatedCryptographicAssets.length > 0
            ? { relatedCryptographicAssets }
            : {}),
        };
      }
      // CBOM-EX-011: relatedCryptoMaterialProperties (metadata only; no key bytes).
      const material = textContent(
        `<c>${cryptoBlock}</c>`,
        "relatedCryptoMaterialProperties",
      );
      if (material) {
        const relatedCryptographicAssets = parseRelated(material);
        cryptoProperties.relatedCryptoMaterialProperties = {
          type: textContent(`<m>${material}</m>`, "type"),
          id: textContent(`<m>${material}</m>`, "id"),
          state: textContent(`<m>${material}</m>`, "state"),
          algorithmRef: textContent(`<m>${material}</m>`, "algorithmRef"),
          ...(relatedCryptographicAssets.length > 0
            ? { relatedCryptographicAssets }
            : {}),
        };
      }
      // CBOM-EX-009: oid is serialized under cryptoProperties but was dropped on parse.
      const oid = textContent(`<c>${cryptoBlock}</c>`, "oid");
      if (oid) cryptoProperties.oid = oid;
    }
    const propsSection = textContent(block, "properties");
    // CBOM-EX-009 / EX-046: component version only — strip nested crypto +
    // licenses so protocol/license nested tags are not mistaken for version.
    const version = textContent(withoutLicensesOrCrypto, "version");
    // CBOM-EX-038: restore externalReferences only when wire present — never invent.
    const externalReferences = parseExternalReferences(block);
    return {
      type,
      "bom-ref": bomRef,
      name,
      ...(version ? { version } : {}),
      // CBOM-EX-037: restore description only when wire present — never invent.
      ...(description ? { description } : {}),
      // CBOM-EX-046/047: restore group/purl/licenses/supplier only when wire present.
      ...(group ? { group } : {}),
      ...(purl ? { purl } : {}),
      ...(licenses ? { licenses } : {}),
      ...(supplier ? { supplier } : {}),
      ...(cpe ? { cpe } : {}),
      ...(swid ? { swid } : {}),
      cryptoProperties,
      properties: propsSection ? parseProperties(propsSection) : undefined,
      ...(externalReferences ? { externalReferences } : {}),
    };
  });

  const depsSection = textContent(withoutMetadata, "dependencies");
  const dependencies = depsSection
    ? allBlocks(`<d>${depsSection}</d>`, "dependency")
        .filter((d) => {
          // Keep only top-level dependency elements (those that declare ref= on the opening tag
          // and are not nested inside another dependency's children-only list).
          // Heuristic: opening tag has ref attribute.
          return /^<dependency\b[^>]*\bref=/.test(d);
        })
        .map((d) => {
          const ref = attr(d, "ref") ?? "";
          const inner = d.replace(/^<dependency\b[^>]*>/, "").replace(/<\/dependency>$/, "");
          const dependsOn = allBlocks(`<x>${inner}</x>`, "dependency")
            .map((n) => attr(n, "ref"))
            .filter((r): r is string => Boolean(r));
          return dependsOn.length > 0 ? { ref, dependsOn } : { ref };
        })
    : undefined;

  // CBOM-EX-040: restore metadata.tools only when wire present — never invent.
  const tools = parseMetadataTools(metadataBlock);
  // CBOM-EX-041: restore metadata.component only when wire present — never invent.
  const metadataComponent = parseMetadataRootComponent(metadataBlock);
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion,
    serialNumber,
    version: versionRaw ? Number(versionRaw) || 1 : 1,
    metadata: {
      timestamp,
      ...(tools ? { tools } : {}),
      ...(metadataComponent ? { component: metadataComponent } : {}),
      ...(metaProps ? { properties: metaProps } : {}),
    },
    components,
    dependencies,
  };
}

export interface CbomXmlValidationResult extends CbomValidationResult {
  format: "xml";
  /** True when XML parsed and structural JSON-equivalent validation passed. */
  parsed: boolean;
}

/**
 * Validate CBOM XML by parse → structural validateCbomDocument.
 * Does not run full XSD (see validateCbomXmlAgainstXsd / CycloneDX CLI).
 */
export function validateCbomXmlDocument(xml: unknown): CbomXmlValidationResult {
  if (typeof xml !== "string" || !xml.trim()) {
    return {
      ok: false,
      parsed: false,
      format: "xml",
      specVersion: null,
      issues: [
        {
          path: "$",
          severity: "error",
          message: "XML document must be a non-empty string",
        },
      ],
    };
  }
  try {
    const doc = parseCbomFromXml(xml);
    const structural = validateCbomDocument(doc);
    return {
      ...structural,
      parsed: true,
      format: "xml",
    };
  } catch (e) {
    return {
      ok: false,
      parsed: false,
      format: "xml",
      specVersion: null,
      issues: [
        {
          path: "$",
          severity: "error",
          message: e instanceof Error ? e.message : String(e),
        },
      ],
    };
  }
}

export function cbomXmlSchemaPath(
  specVersion: CbomSpecVersion,
  schemaDir: string,
): string {
  const file =
    specVersion === CBOM_SPEC_VERSION_1_6 ? "bom-1.6.xsd" : "bom-1.7.xsd";
  return `${schemaDir.replace(/\/$/, "")}/${file}`;
}

/**
 * Attempt XSD validation via `xmllint` when available.
 * Returns ok=null when the tool is not installed (caller must not claim XSD pass).
 */
export function tryXmllintCbomXml(options: {
  xmlPath: string;
  xsdPath: string;
}): { available: boolean; ok: boolean | null; detail: string } {
  try {
    // Lazy require so unit tests without child_process mocks still import cleanly
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { spawnSync } = require("node:child_process") as typeof import("node:child_process");
    const which = spawnSync("which", ["xmllint"], { encoding: "utf8" });
    if (which.status !== 0) {
      return {
        available: false,
        ok: null,
        detail: "xmllint not installed — XSD validation NE",
      };
    }
    const result = spawnSync(
      "xmllint",
      ["--noout", "--schema", options.xsdPath, options.xmlPath],
      { encoding: "utf8" },
    );
    if (result.status === 0) {
      return { available: true, ok: true, detail: "xmllint schema ok" };
    }
    return {
      available: true,
      ok: false,
      detail: (result.stderr || result.stdout || "xmllint failed").trim(),
    };
  } catch (e) {
    return {
      available: false,
      ok: null,
      detail: e instanceof Error ? e.message : String(e),
    };
  }
}

export function xmlRoundTripCbomRefs(document: CbomDocument): {
  ok: boolean;
  missing: string[];
  extra: string[];
  issues: CbomValidationIssue[];
} {
  const xml = serializeCbomToXml(document);
  const parsed = parseCbomFromXml(xml);
  const original = new Set(
    document.components
      .filter((c) => c.type === "cryptographic-asset")
      .map((c) => c["bom-ref"]),
  );
  const got = new Set(
    parsed.components
      .filter((c) => c.type === "cryptographic-asset")
      .map((c) => c["bom-ref"]),
  );
  const missing = [...original].filter((r) => !got.has(r));
  const extra = [...got].filter((r) => !original.has(r));
  const validation = validateCbomDocument(parsed);
  return {
    ok: missing.length === 0 && extra.length === 0 && validation.ok,
    missing,
    extra,
    issues: validation.issues,
  };
}
