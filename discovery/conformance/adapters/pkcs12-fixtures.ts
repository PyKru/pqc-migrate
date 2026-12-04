/**
 * Local-only PKCS#12 fixture builders for conformance + adversarial canaries.
 * Empty or ephemeral secrets only (S4). Never commits production keys.
 */

import { spawnSync } from "node:child_process";
import { createHash, generateKeyPairSync, X509Certificate, type KeyObject } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import * as asn1js from "asn1js";
import * as pkijs from "pkijs";
import { writeBytes } from "./fixtures";

export const CANARY_P12_PASSWORD_DO_NOT_EMIT =
  "CANARY_P12_PASSWORD_DO_NOT_EMIT";
export const CANARY_P12_KEY_DER_DO_NOT_EMIT =
  "CANARY_P12_KEY_DER_DO_NOT_EMIT";

/** Opaque synthetic marker bytes (UTF-8 of the label) — not a production key. */
const KEY_CANARY_RAW = Buffer.from(CANARY_P12_KEY_DER_DO_NOT_EMIT, "utf8");
export const P12_KEY_CANARY_B64 = KEY_CANARY_RAW.toString("base64");
export const P12_KEY_CANARY_HEX = KEY_CANARY_RAW.toString("hex");

function runOpenSsl(args: string[]): void {
  const r = spawnSync("openssl", args, { encoding: "utf8" });
  if (r.status !== 0) {
    throw new Error(
      `openssl ${args[0]} failed: ${(r.stderr || r.stdout || "").slice(0, 400)}`,
    );
  }
}

function withTempDir<T>(fn: (dir: string) => T): T {
  const dir = mkdtempSync(path.join(tmpdir(), "cri-p12-fix-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function emptyPasswordAb(): ArrayBuffer {
  return new Uint8Array(0).buffer.slice(0);
}

const PFX_MAC_PARAMS = {
  get password() {
    return emptyPasswordAb();
  },
  iterations: 1,
  pbkdf2HashAlgorithm: "SHA-256",
  hmacHashAlgorithm: "SHA-256",
  pbkdf2KeyLength: 32,
};

/** Self-signed leaf + key (ephemeral) for fixture construction. */
export function mintEphemeralLeaf(): {
  certPem: string;
  keyPem: string;
  certDer: Buffer;
} {
  return withTempDir((dir) => {
    const keyPath = path.join(dir, "key.pem");
    const certPath = path.join(dir, "cert.pem");
    runOpenSsl([
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-keyout",
      keyPath,
      "-out",
      certPath,
      "-days",
      "2",
      "-nodes",
      "-subj",
      "/CN=pkcs12-canary.lab/O=PQC-Migrate/C=US",
    ]);
    const certPem = readFileSync(certPath, "utf8");
    const keyPem = readFileSync(keyPath, "utf8");
    const certDer = new X509Certificate(certPem).raw;
    return { certPem, keyPem, certDer };
  });
}

export function buildEmptyPasswordCertOnlyP12(certPem: string): Buffer {
  return withTempDir((dir) => {
    const certPath = path.join(dir, "cert.pem");
    const outPath = path.join(dir, "out.p12");
    writeFileSync(certPath, certPem);
    runOpenSsl([
      "pkcs12",
      "-export",
      "-nokeys",
      "-in",
      certPath,
      "-out",
      outPath,
      "-passout",
      "pass:",
    ]);
    return readFileSync(outPath);
  });
}

export function buildEmptyPasswordCertAndKeyP12(
  certPem: string,
  keyPem: string,
): Buffer {
  return withTempDir((dir) => {
    const certPath = path.join(dir, "cert.pem");
    const keyPath = path.join(dir, "key.pem");
    const outPath = path.join(dir, "out.p12");
    writeFileSync(certPath, certPem);
    writeFileSync(keyPath, keyPem);
    runOpenSsl([
      "pkcs12",
      "-export",
      "-inkey",
      keyPath,
      "-in",
      certPath,
      "-out",
      outPath,
      "-passout",
      "pass:",
    ]);
    return readFileSync(outPath);
  });
}

export function buildEmptyPasswordKeyOnlyP12(
  certPem: string,
  keyPem: string,
): Buffer {
  return withTempDir((dir) => {
    const certPath = path.join(dir, "cert.pem");
    const keyPath = path.join(dir, "key.pem");
    const outPath = path.join(dir, "out.p12");
    writeFileSync(certPath, certPem);
    writeFileSync(keyPath, keyPem);
    runOpenSsl([
      "pkcs12",
      "-export",
      "-inkey",
      keyPath,
      "-in",
      certPath,
      "-nocerts",
      "-out",
      outPath,
      "-passout",
      "pass:",
    ]);
    return readFileSync(outPath);
  });
}

export function buildPasswordRequiredP12(
  certPem: string,
  keyPem: string,
  password: string,
): Buffer {
  return withTempDir((dir) => {
    const certPath = path.join(dir, "cert.pem");
    const keyPath = path.join(dir, "key.pem");
    const outPath = path.join(dir, "out.p12");
    writeFileSync(certPath, certPem);
    writeFileSync(keyPath, keyPem);
    runOpenSsl([
      "pkcs12",
      "-export",
      "-inkey",
      keyPath,
      "-in",
      certPath,
      "-out",
      outPath,
      "-passout",
      `pass:${password}`,
    ]);
    return readFileSync(outPath);
  });
}

function certBagSchema(certDer: Buffer): asn1js.Sequence {
  const certBag = new pkijs.CertBag({
    certId: pkijs.id_CertBag_X509Certificate,
    certValue: new asn1js.OctetString({ valueHex: new Uint8Array(certDer) }),
  });
  return new pkijs.SafeBag({
    bagId: "1.2.840.113549.1.12.10.1.3",
    bagValue: certBag,
  }).toSchema();
}

function unknownBagSchema(): asn1js.Sequence {
  // SafeBag SEQUENCE { bagId OID, bagValue [0] EXPLICIT ANY }
  return new asn1js.Sequence({
    value: [
      new asn1js.ObjectIdentifier({ value: "1.2.840.113549.1.12.10.1.99" }),
      new asn1js.Constructed({
        idBlock: { tagClass: 3, tagNumber: 0 },
        value: [
          new asn1js.OctetString({ valueHex: new Uint8Array([0xde, 0xad]) }),
        ],
      }),
    ],
  });
}

async function pfxFromSafeContentsAsn(
  safeContentsAsn: asn1js.Sequence,
): Promise<Buffer> {
  const safeBer = safeContentsAsn.toBER(false);
  const contentInfo = new pkijs.ContentInfo({
    contentType: pkijs.id_ContentType_Data,
    content: new asn1js.OctetString({ valueHex: new Uint8Array(safeBer) }),
  });
  // Feed ContentInfo directly so unknown bag OIDs never pass SafeBagValueFactory.
  const authSafe = new pkijs.AuthenticatedSafe({
    safeContents: [contentInfo],
  });
  const pfx = new pkijs.PFX({
    parsedValue: {
      integrityMode: 0,
      authenticatedSafe: authSafe,
    },
  });
  await pfx.makeInternalValues({
    password: emptyPasswordAb(),
    iterations: 1,
    pbkdf2HashAlgorithm: "SHA-256",
    hmacHashAlgorithm: "SHA-256",
    pbkdf2KeyLength: 32,
  });
  return Buffer.from(pfx.toSchema().toBER(false));
}

/**
 * AC-P12-09: certBag + unrecognized SafeBag OID (whole-container refuse).
 * Built as plaintext AuthSafe Data so OID-first walk sees both bags.
 */
export async function buildUnknownBagMixedP12(
  certDer: Buffer,
): Promise<Buffer> {
  const safeContentsAsn = new asn1js.Sequence({
    value: [certBagSchema(certDer), unknownBagSchema()],
  });
  return pfxFromSafeContentsAsn(safeContentsAsn);
}

/** Nested safeContentsBag depth bomb (AC-P12-08). */
export async function buildNestingBombP12(
  certDer: Buffer,
  depth: number,
): Promise<Buffer> {
  let inner: pkijs.SafeContents = new pkijs.SafeContents({
    safeBags: [
      new pkijs.SafeBag({
        bagId: "1.2.840.113549.1.12.10.1.3",
        bagValue: new pkijs.CertBag({
          certId: pkijs.id_CertBag_X509Certificate,
          certValue: new asn1js.OctetString({
            valueHex: new Uint8Array(certDer),
          }),
        }),
      }),
    ],
  });

  for (let i = 0; i < depth; i++) {
    inner = new pkijs.SafeContents({
      safeBags: [
        new pkijs.SafeBag({
          bagId: "1.2.840.113549.1.12.10.1.6",
          bagValue: inner,
        }),
      ],
    });
  }

  const authSafe = new pkijs.AuthenticatedSafe({
    parsedValue: {
      safeContents: [{ privacyMode: 0, value: inner }],
    },
  });
  await authSafe.makeInternalValues({ safeContents: [{}] });
  const pfx = new pkijs.PFX({
    parsedValue: {
      integrityMode: 0,
      authenticatedSafe: authSafe,
    },
  });
  await pfx.makeInternalValues({
    password: emptyPasswordAb(),
    iterations: 1,
    pbkdf2HashAlgorithm: "SHA-256",
    hmacHashAlgorithm: "SHA-256",
    pbkdf2KeyLength: 32,
  });
  return Buffer.from(pfx.toSchema().toBER(false));
}

/** secretBag-only container (AC-P12-13) via raw ASN.1 (pkijs SecretBag schema quirks). */
export async function buildSecretBagOnlyP12(): Promise<Buffer> {
  const secretBagAsn = new asn1js.Sequence({
    value: [
      new asn1js.ObjectIdentifier({ value: "1.2.840.113549.1.12.10.1.5" }),
      new asn1js.Constructed({
        idBlock: { tagClass: 3, tagNumber: 0 },
        value: [
          new asn1js.Sequence({
            value: [
              new asn1js.ObjectIdentifier({
                value: "1.2.840.113549.1.12.10.1.5",
              }),
              new asn1js.OctetString({ valueHex: new Uint8Array([1, 2, 3, 4]) }),
            ],
          }),
        ],
      }),
    ],
  });
  const safeContentsAsn = new asn1js.Sequence({ value: [secretBagAsn] });
  return pfxFromSafeContentsAsn(safeContentsAsn);
}

/**
 * Minimal SafeBag SEQUENCE with a given bag OID and opaque [0] payload.
 * Used for budget/CRL canaries — bagValue octets are never product-emitted.
 */
function opaqueBagSchema(bagOid: string, payload: Uint8Array): asn1js.Sequence {
  return new asn1js.Sequence({
    value: [
      new asn1js.ObjectIdentifier({ value: bagOid }),
      new asn1js.Constructed({
        idBlock: { tagClass: 3, tagNumber: 0 },
        value: [new asn1js.OctetString({ valueHex: payload })],
      }),
    ],
  });
}

/** AC-P12-12: CRL-only container → CRL_BAG_SKIPPED (no public cert emit). */
export async function buildCrlOnlyP12(): Promise<Buffer> {
  // Raw SafeBag ASN.1 (same pattern as secretBag) — OID-first walk classifies
  // crlBag without requiring a parseable X.509 CRL value.
  const crlBagAsn = opaqueBagSchema(
    "1.2.840.113549.1.12.10.1.4",
    new Uint8Array([0x30, 0x03, 0x02, 0x01, 0x00]),
  );
  return pfxFromSafeContentsAsn(new asn1js.Sequence({ value: [crlBagAsn] }));
}

/**
 * L2 bag-count canary: more than maxBagCount (64) SafeBags → BAG_COUNT_BUDGET.
 * Uses crlBag OIDs so walk classifies without extracting key/cert material.
 */
export async function buildBagCountBombP12(
  bagCount = 65,
): Promise<Buffer> {
  const bags: asn1js.Sequence[] = [];
  for (let i = 0; i < bagCount; i++) {
    bags.push(
      opaqueBagSchema(
        "1.2.840.113549.1.12.10.1.4",
        new Uint8Array([i & 0xff, 0x01, 0x02]),
      ),
    );
  }
  return pfxFromSafeContentsAsn(new asn1js.Sequence({ value: bags }));
}

/**
 * L2 decode-expansion canary: SafeContents + container exceed maxDecodeBytes
 * (4_000_000) → DECODE_TOO_LARGE. Uses few large crlBags (under bag-count cap).
 */
export async function buildDecodeTooLargeP12(): Promise<Buffer> {
  // ~8 × 280 KiB opaque payloads ≈ 2.2 MiB SafeContents; container + walk
  // re-count pushes aggregate decodeBytes past 4 MiB.
  const chunk = new Uint8Array(280 * 1024);
  chunk.fill(0x5a);
  const bags: asn1js.Sequence[] = [];
  for (let i = 0; i < 8; i++) {
    const payload = chunk.slice();
    payload[0] = i & 0xff;
    bags.push(opaqueBagSchema("1.2.840.113549.1.12.10.1.4", payload));
  }
  return pfxFromSafeContentsAsn(new asn1js.Sequence({ value: bags }));
}

export function writeP12(file: string, buf: Buffer): string {
  return writeBytes(file, buf);
}

export function sha256Hex(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

export function generateDisposableKeyPair(): {
  publicKey: KeyObject;
  privateKey: KeyObject;
} {
  return generateKeyPairSync("rsa", { modulusLength: 2048 });
}

void PFX_MAC_PARAMS;
