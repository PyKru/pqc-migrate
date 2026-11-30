import {
  createHash,
  generateKeyPairSync,
  X509Certificate,
  createPublicKey,
} from "node:crypto";
import { spawnSync } from "node:child_process";
import { writeFileSync, readFileSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import "../../core/providers/openssl-provider";
import { getProvider } from "../../core/providers";
import { toBase64, fromBase64, utf8Encode } from "../../core/crypto/encoding";

/**
 * Hybrid certificate binding for migration labs.
 *
 * When public CAs cannot yet issue ML-DSA leaves, operators can:
 * 1. Keep the classical X.509 cert (RSA/ECDSA) for TLS trust.
 * 2. Bind an ML-DSA public key by signing a domain-separated message that
 *    commits to both the classical cert fingerprint and the PQ public key.
 *
 * Production trust still requires PKIX validation of the classical cert plus
 * a pinned/registry PQ identity — verification against an untrusted PQ key
 * alone is insufficient (see verify options.requirePinnedPqPublicKeyB64).
 */

export interface HybridCertificateBinding {
  v: 1;
  classicalCertPem: string;
  classicalFingerprintSha256: string;
  pqAlgorithm: "ML-DSA-65";
  pqPublicKeyB64: string;
  pqSignatureB64: string;
  bindingMessage: string;
  createdAt: string;
}

export interface HybridBindingVerifyResult {
  classicalParsed: boolean;
  classicalAlgorithm: string;
  fingerprintMatches: boolean;
  messageMatches: boolean;
  pqSignatureValid: boolean;
  pinnedIdentityOk: boolean;
  ok: boolean;
  detail: string;
}

function assertSafeCn(cn: string): string {
  if (!/^[A-Za-z0-9._*-]{1,64}$/.test(cn)) {
    throw new Error(
      "CN must be 1–64 chars of letters, digits, dot, underscore, hyphen, or *",
    );
  }
  return cn;
}

function bindingMessageFor(fingerprint: string, pqPublicKeyB64: string): string {
  return `pqmf/hybrid-cert-binding/v1|sha256:${fingerprint}|pq:${pqPublicKeyB64}|alg:ML-DSA-65`;
}

function mintClassicalCert(cn: string, bits = 2048): string {
  assertSafeCn(cn);
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: bits });
  const dir = path.join(os.tmpdir(), `pqc-hybrid-bind-${process.pid}-${Date.now()}`);
  mkdirSync(dir, { mode: 0o700 });
  const keyPath = path.join(dir, "key.pem");
  const crtPath = path.join(dir, "cert.crt");
  writeFileSync(
    keyPath,
    privateKey.export({ type: "pkcs8", format: "pem" }) as string,
    { mode: 0o600 },
  );
  const res = spawnSync(
    "openssl",
    [
      "req",
      "-x509",
      "-new",
      "-key",
      keyPath,
      "-out",
      crtPath,
      "-days",
      "30",
      "-subj",
      `/CN=${cn}/O=PQC-Hybrid-Binding/C=US`,
      "-sha256",
    ],
    { encoding: "utf8" },
  );
  try {
    if (res.status !== 0) {
      throw new Error(res.stderr || res.stdout || "openssl failed");
    }
    return readFileSync(crtPath, "utf8");
  } finally {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      /* ignore */
    }
  }
}

export function createHybridCertificateBinding(
  cn = "hybrid-binding.example",
): HybridCertificateBinding {
  const classicalCertPem = mintClassicalCert(cn);
  const cert = new X509Certificate(classicalCertPem);
  const fingerprint = createHash("sha256").update(cert.raw).digest("hex");
  const provider = getProvider("openssl-provider");
  const sig = provider.signature("ML-DSA-65");
  const { publicKey, secretKey } = sig.keygen();
  const pqPublicKeyB64 = toBase64(publicKey);
  const bindingMessage = bindingMessageFor(fingerprint, pqPublicKeyB64);
  const signature = sig.sign(utf8Encode(bindingMessage), secretKey);

  return {
    v: 1,
    classicalCertPem,
    classicalFingerprintSha256: fingerprint,
    pqAlgorithm: "ML-DSA-65",
    pqPublicKeyB64,
    pqSignatureB64: toBase64(signature),
    bindingMessage,
    createdAt: new Date().toISOString(),
  };
}

export function verifyHybridCertificateBinding(
  binding: HybridCertificateBinding,
  options?: {
    /** Required in production: PQ public key from operator registry / pin. */
    requirePinnedPqPublicKeyB64?: string;
  },
): HybridBindingVerifyResult {
  try {
    if (binding.v !== 1 || binding.pqAlgorithm !== "ML-DSA-65") {
      return {
        classicalParsed: false,
        classicalAlgorithm: "unknown",
        fingerprintMatches: false,
        messageMatches: false,
        pqSignatureValid: false,
        pinnedIdentityOk: false,
        ok: false,
        detail: "Unsupported binding version or algorithm",
      };
    }
    const cert = new X509Certificate(binding.classicalCertPem);
    const pub =
      typeof cert.publicKey === "string" || Buffer.isBuffer(cert.publicKey)
        ? createPublicKey(cert.publicKey)
        : cert.publicKey;
    const fp = createHash("sha256").update(cert.raw).digest("hex");
    const fingerprintMatches = fp === binding.classicalFingerprintSha256;
    const expectedMsg = bindingMessageFor(fp, binding.pqPublicKeyB64);
    const messageMatches = binding.bindingMessage === expectedMsg;
    const provider = getProvider("openssl-provider");
    const pqSignatureValid = provider.signature("ML-DSA-65").verify(
      fromBase64(binding.pqSignatureB64),
      utf8Encode(expectedMsg),
      fromBase64(binding.pqPublicKeyB64),
    );
    const pinnedIdentityOk = options?.requirePinnedPqPublicKeyB64
      ? options.requirePinnedPqPublicKeyB64 === binding.pqPublicKeyB64
      : false;
    // Lab mode (no pin): structural verify only — not a production trust gate.
    // Production mode: pin required.
    const ok = options?.requirePinnedPqPublicKeyB64
      ? fingerprintMatches &&
        messageMatches &&
        pqSignatureValid &&
        pinnedIdentityOk
      : fingerprintMatches && messageMatches && pqSignatureValid;

    return {
      classicalParsed: true,
      classicalAlgorithm:
        pub.asymmetricKeyType === "rsa"
          ? `RSA-${pub.asymmetricKeyDetails?.modulusLength ?? "?"}`
          : String(pub.asymmetricKeyType),
      fingerprintMatches,
      messageMatches,
      pqSignatureValid,
      pinnedIdentityOk,
      ok,
      detail: options?.requirePinnedPqPublicKeyB64
        ? ok
          ? "PKIX-candidate classical cert + pinned ML-DSA binding verified"
          : "Pinned binding verification failed"
        : ok
          ? "Lab structural verify OK — pin PQ key before production trust"
          : "Binding verification failed",
    };
  } catch (e) {
    return {
      classicalParsed: false,
      classicalAlgorithm: "unknown",
      fingerprintMatches: false,
      messageMatches: false,
      pqSignatureValid: false,
      pinnedIdentityOk: false,
      ok: false,
      detail: e instanceof Error ? e.message : String(e),
    };
  }
}

/** Tamper test helper — flip a byte in the PQ signature. */
export function tamperHybridBinding(
  binding: HybridCertificateBinding,
): HybridCertificateBinding {
  const raw = Buffer.from(fromBase64(binding.pqSignatureB64));
  raw[0] = raw[0]! ^ 0xff;
  return { ...binding, pqSignatureB64: toBase64(raw) };
}
