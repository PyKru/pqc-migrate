import { createHash, createPublicKey, X509Certificate } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { DiscoveredDependency, DiscoveryReport } from "./types";

const TEXT_EXTENSIONS = new Set([
  ".pem",
  ".crt",
  ".cer",
  ".key",
  ".pub",
  ".conf",
  ".cnf",
  ".cfg",
  ".json",
  ".yml",
  ".yaml",
  ".env",
  ".properties",
  ".xml",
  ".java",
  ".py",
  ".go",
  ".ts",
  ".js",
  ".cs",
  ".tf",
  ".md",
]);

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    if (entry.isDirectory()) {
      out.push(...(await walk(full)));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function sensitivityFromPath(filePath: string): DiscoveredDependency["dataSensitivity"] {
  const p = filePath.toLowerCase();
  if (p.includes("prod") || p.includes("payment") || p.includes("health")) {
    return "critical";
  }
  if (p.includes("pii") || p.includes("customer")) return "high";
  if (p.includes("staging") || p.includes("internal")) return "medium";
  return "low";
}

function priorityFor(algorithm: string, bits: number | undefined, sensitivity: string) {
  let score = 40;
  if (algorithm.startsWith("RSA")) score += 25;
  if (bits && bits <= 1024) score += 35;
  else if (bits && bits <= 2048) score += 20;
  else if (bits && bits <= 3072) score += 10;
  if (sensitivity === "critical") score += 25;
  if (sensitivity === "high") score += 15;
  return Math.min(100, score);
}

function pushDep(
  deps: DiscoveredDependency[],
  partial: Omit<DiscoveredDependency, "id" | "readOnly" | "migrationPriority"> & {
    migrationPriority?: number;
  },
) {
  const migrationPriority =
    partial.migrationPriority ??
    priorityFor(partial.algorithm, partial.keySize, partial.dataSensitivity);
  deps.push({
    ...partial,
    migrationPriority,
    id: createHash("sha256")
      .update(`${partial.sourcePath}:${partial.algorithm}:${partial.purpose}`)
      .digest("hex")
      .slice(0, 16),
    readOnly: true,
  });
}

function scanTextContent(
  filePath: string,
  content: string,
  deps: DiscoveredDependency[],
) {
  const sensitivity = sensitivityFromPath(filePath);
  const system = path.basename(path.dirname(filePath));

  const rsaSize = content.match(/RSA[-_]?(\d{3,4})/gi) ?? [];
  for (const match of rsaSize) {
    const bits = Number(match.replace(/\D/g, ""));
    pushDep(deps, {
      sourcePath: filePath,
      algorithm: `RSA-${bits || 2048}`,
      keySize: bits || 2048,
      purpose: content.toLowerCase().includes("sign")
        ? "digital-signature"
        : "key-transport",
      system,
      dataSensitivity: sensitivity,
      compatibilityNotes: "Textual RSA reference — verify runtime binding before cutover.",
      integrationRisks: ["May be documentation-only", "Confirm live key usage"],
      keyOwnership: "unknown",
    });
  }

  if (/BEGIN CERTIFICATE/i.test(content)) {
    try {
      const cert = new X509Certificate(content);
      const pub =
        typeof cert.publicKey === "string" || Buffer.isBuffer(cert.publicKey)
          ? createPublicKey(cert.publicKey)
          : cert.publicKey;
      const bits = pub.asymmetricKeyDetails?.modulusLength;
      const alg =
        pub.asymmetricKeyType === "rsa"
          ? `RSA-${bits ?? "?"}`
          : String(pub.asymmetricKeyType);
      pushDep(deps, {
        sourcePath: filePath,
        algorithm: alg,
        keySize: bits,
        purpose: "certificate-auth",
        system,
        certificateExpiration: new Date(cert.validTo).toISOString(),
        dataSensitivity: sensitivity,
        compatibilityNotes:
          "Certificate discovered read-only. Framework will not invalidate or replace it automatically.",
        integrationRisks: [
          "Client trust store may lack PQC support",
          "CA may not issue hybrid/PQ certs yet",
        ],
        keyOwnership: cert.subject,
      });
    } catch {
      pushDep(deps, {
        sourcePath: filePath,
        algorithm: "X.509 (parse-failed)",
        purpose: "certificate-auth",
        system,
        dataSensitivity: sensitivity,
        compatibilityNotes: "Certificate PEM detected but could not be parsed.",
        integrationRisks: ["Malformed or unsupported PEM"],
      });
    }
  }

  if (/BEGIN (RSA )?PRIVATE KEY/i.test(content) || /BEGIN PUBLIC KEY/i.test(content)) {
    try {
      const key = createPublicKey(
        /BEGIN PUBLIC KEY/i.test(content)
          ? content
          : content.includes("PRIVATE KEY")
            ? // private key file — extract type via private import path in callers; mark presence only
              content
            : content,
      );
      // If createPublicKey fails on private keys, catch below
      const bits = key.asymmetricKeyDetails?.modulusLength;
      if (key.asymmetricKeyType === "rsa") {
        pushDep(deps, {
          sourcePath: filePath,
          algorithm: `RSA-${bits ?? 2048}`,
          keySize: bits,
          purpose: "key-transport",
          system,
          dataSensitivity: sensitivity,
          compatibilityNotes: "Asymmetric key material reference (public parse).",
          integrationRisks: ["Protect private key files; discovery is read-only"],
        });
      }
    } catch {
      if (/PRIVATE KEY/i.test(content)) {
        pushDep(deps, {
          sourcePath: filePath,
          algorithm: "RSA/EC private key (unparsed)",
          purpose: "unknown",
          system,
          dataSensitivity: sensitivity === "low" ? "high" : sensitivity,
          compatibilityNotes:
            "Private key file detected. Contents are not logged. Rotate only with explicit authorization.",
          integrationRisks: ["Secret material on disk", "Access control required"],
        });
      }
    }
  }

  if (/ssl_certificate|tls_certificate|MinProtocol|TLSv1/i.test(content)) {
    pushDep(deps, {
      sourcePath: filePath,
      algorithm: "TLS configuration",
      purpose: "tls",
      system,
      dataSensitivity: sensitivity,
      compatibilityNotes:
        "TLS stack assessment only — no custom TLS negotiation is injected by this framework.",
      integrationRisks: [
        "Hybrid KEX depends on server/client stack support",
        "Load balancers may terminate classical-only TLS",
      ],
    });
  }

  if (/ssh-rsa|HostKeyAlgorithms/i.test(content)) {
    pushDep(deps, {
      sourcePath: filePath,
      algorithm: "SSH-RSA/host config",
      purpose: "ssh",
      system,
      dataSensitivity: sensitivity,
      compatibilityNotes: "SSH host/user key inventory hint.",
      integrationRisks: ["Client algorithm negotiation", "Bastion compatibility"],
    });
  }

  if (
    /aws_kms|arn:aws:kms|AzureKeyVault|projects\/[^/]+\/locations\/[^/]+\/keyRings/i.test(
      content,
    )
  ) {
    pushDep(deps, {
      sourcePath: filePath,
      algorithm: "Cloud KMS reference",
      purpose: "key-transport",
      system,
      dataSensitivity: sensitivity === "low" ? "high" : sensitivity,
      compatibilityNotes:
        "Cloud KMS/Key Vault reference — map wrapping algorithms and PQ roadmap with the provider.",
      integrationRisks: [
        "Provider PQ algorithm availability varies by region",
        "Customer-managed keys may still wrap classical DEKs",
      ],
      keyOwnership: "cloud-provider-or-cmk",
    });
  }

  if (/"kty"\s*:\s*"RSA"|alg"\s*:\s*"RSA-OAEP/i.test(content) || /"kty"\s*:\s*"RSA"/i.test(content)) {
    pushDep(deps, {
      sourcePath: filePath,
      algorithm: "JWK-RSA",
      purpose: "key-transport",
      system,
      dataSensitivity: sensitivity,
      compatibilityNotes: "JWK RSA material or algorithm reference discovered read-only.",
      integrationRisks: ["JWK stores may mix public/private fields", "Confirm live key usage"],
    });
  }

  if (/PKCS#?11|CKM_RSA|HSM_|nCipher|CloudHSM/i.test(content)) {
    pushDep(deps, {
      sourcePath: filePath,
      algorithm: "HSM/PKCS#11 reference",
      purpose: "key-transport",
      system,
      dataSensitivity: sensitivity === "low" ? "high" : sensitivity,
      compatibilityNotes:
        "HSM reference detected — prefer provider adapters; never extract raw private keys into logs.",
      integrationRisks: ["Firmware PQ support", "Slot/partition ACLs"],
      keyOwnership: "hsm",
    });
  }

  if (/secp256r1|prime256v1|ecdsa|x25519|ECDH/i.test(content)) {
    pushDep(deps, {
      sourcePath: filePath,
      algorithm: "ECC/ECDH",
      purpose: content.toLowerCase().includes("sign")
        ? "digital-signature"
        : "key-transport",
      system,
      dataSensitivity: sensitivity,
      compatibilityNotes:
        "ECC is classical; also in scope for quantum migration planning alongside RSA.",
      integrationRisks: ["Discrete-log assumptions fall to CRQC"],
    });
  }

  if (filePath.endsWith(".json") && content.includes("algorithm")) {
    try {
      const parsed = JSON.parse(content) as {
        assets?: Array<{
          algorithm?: string;
          purpose?: string;
          system?: string;
        }>;
      };
      for (const asset of parsed.assets ?? []) {
        if (!asset.algorithm) continue;
        pushDep(deps, {
          sourcePath: filePath,
          algorithm: asset.algorithm,
          keySize: Number(String(asset.algorithm).replace(/\D/g, "")) || undefined,
          purpose: (asset.purpose as DiscoveredDependency["purpose"]) || "unknown",
          system: asset.system || system,
          dataSensitivity: sensitivity,
          compatibilityNotes:
            "Inventory fixture (no private key material in repository).",
          integrationRisks: ["Confirm against live systems before cutover"],
        });
      }
    } catch {
      // ignore non-inventory JSON
    }
  }
}

/**
 * Read-only cryptographic discovery over a filesystem tree.
 * Never modifies files; never prints private key material.
 */
export async function discoverCryptoEstate(
  rootPath: string,
): Promise<DiscoveryReport> {
  const abs = path.resolve(rootPath);
  const files = await walk(abs);
  const deps: DiscoveredDependency[] = [];

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (!TEXT_EXTENSIONS.has(ext) && !file.endsWith("Dockerfile")) continue;
    let content: string;
    try {
      const buf = await fs.readFile(file);
      if (buf.length > 1_500_000) continue;
      content = buf.toString("utf8");
    } catch {
      continue;
    }
    scanTextContent(file, content, deps);
  }

  // De-duplicate identical source+algorithm+purpose
  const unique = new Map<string, DiscoveredDependency>();
  for (const dep of deps) {
    unique.set(`${dep.sourcePath}|${dep.algorithm}|${dep.purpose}`, dep);
  }
  const dependencies = [...unique.values()].sort(
    (a, b) => b.migrationPriority - a.migrationPriority,
  );

  return {
    scannedAt: new Date().toISOString(),
    rootPath: abs,
    readOnly: true,
    dependencies,
    summary: {
      total: dependencies.length,
      rsaCount: dependencies.filter((d) => d.algorithm.startsWith("RSA")).length,
      eccCount: dependencies.filter((d) => d.algorithm.includes("ECC")).length,
      tlsHints: dependencies.filter((d) => d.purpose === "tls").length,
      highPriority: dependencies.filter((d) => d.migrationPriority >= 70).length,
    },
  };
}
