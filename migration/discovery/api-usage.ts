import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { DiscoveredDependency } from "./types";

const API_PATTERNS: Array<{
  pattern: RegExp;
  algorithm: string;
  purpose: DiscoveredDependency["purpose"];
  note: string;
}> = [
  {
    pattern: /createSign\s*\(\s*['"]RSA-SHA|RSA-PSS|crypto\.sign\s*\(/i,
    algorithm: "RSA-signature-API",
    purpose: "digital-signature",
    note: "Observed RSA signature API usage in source (static).",
  },
  {
    pattern: /publicEncrypt|privateDecrypt|RSA_PKCS1_OAEP|RSA-OAEP/i,
    algorithm: "RSA-OAEP-API",
    purpose: "key-transport",
    note: "Observed RSA encryption/key-transport API usage (static).",
  },
  {
    pattern: /createECDH|ECDH\.|diffieHellman|X25519/i,
    algorithm: "ECDH-API",
    purpose: "key-transport",
    note: "Observed ECDH/X25519 key-establishment API (static).",
  },
  {
    pattern: /createSign\s*\(\s*['"]ECDSA|ecdsa|Sign\.sign.*P-256/i,
    algorithm: "ECDSA-API",
    purpose: "digital-signature",
    note: "Observed ECDSA signature API (static) — distinct from ECDH.",
  },
  {
    pattern: /subtle\.(encrypt|decrypt|sign|verify|generateKey|deriveBits)/i,
    algorithm: "WebCrypto-API",
    purpose: "unknown",
    note: "Observed Web Crypto API usage — confirm algorithm names at call sites.",
  },
  {
    pattern: /Cipher\.getInstance|KeyPairGenerator\.getInstance|Signature\.getInstance/i,
    algorithm: "JCA-API",
    purpose: "unknown",
    note: "Observed Java JCA crypto API usage (static).",
  },
  {
    pattern: /openssl_(sign|verify|pkey|encrypt)|EVP_PKEY|SSL_CTX_/i,
    algorithm: "OpenSSL-API",
    purpose: "unknown",
    note: "Observed OpenSSL/C API usage (static).",
  },
];

const CODE_EXT = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".py",
  ".go",
  ".java",
  ".cs",
  ".c",
  ".cc",
  ".cpp",
  ".rs",
]);

/**
 * Static cryptographic API usage discovery. Does not execute untrusted code.
 */
export async function discoverCryptoApiUsage(
  rootPath: string,
): Promise<DiscoveredDependency[]> {
  const abs = path.resolve(rootPath);
  const deps: DiscoveredDependency[] = [];

  async function walk(dir: string): Promise<string[]> {
    const out: string[] = [];
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return out;
    }
    for (const e of entries) {
      if (e.name === "node_modules" || e.name === ".git" || e.name === "dist") {
        continue;
      }
      const full = path.join(dir, e.name);
      if (e.isDirectory()) out.push(...(await walk(full)));
      else out.push(full);
    }
    return out;
  }

  for (const file of await walk(abs)) {
    if (!CODE_EXT.has(path.extname(file).toLowerCase())) continue;
    let content: string;
    try {
      const buf = await fs.readFile(file);
      if (buf.length > 1_500_000) continue;
      content = buf.toString("utf8");
    } catch {
      continue;
    }
    for (const rule of API_PATTERNS) {
      if (!rule.pattern.test(content)) continue;
      deps.push({
        id: createHash("sha256")
          .update(`${file}:${rule.algorithm}:${rule.purpose}`)
          .digest("hex")
          .slice(0, 16),
        sourcePath: file,
        assetType: "application",
        algorithm: rule.algorithm,
        purpose: rule.purpose,
        system: path.basename(path.dirname(file)),
        location: file,
        dataSensitivity: "medium",
        dependencies: [],
        migrationPriority: 60,
        compatibilityNotes: rule.note,
        integrationRisks: ["Static API match — confirm live call graph"],
        assessedAt: new Date().toISOString(),
        inferred: true,
        confidence: "inferred",
        evidenceReference: `${file}#api-usage`,
        assessmentStatus: "pending",
        keyFormat: "unknown",
        readOnly: true,
      });
    }
  }
  return deps;
}
