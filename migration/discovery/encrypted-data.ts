import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

export type EncryptionPattern =
  | "rsa-envelope"
  | "rsa-direct"
  | "aes-at-rest"
  | "database-tde"
  | "backup-encrypted"
  | "unknown";

export interface EncryptedDataAsset {
  id: string;
  sourcePath: string;
  pattern: EncryptionPattern;
  confidentialityLifetimeYears: number;
  hndlRisk: "low" | "medium" | "high" | "critical";
  algorithmHints: string[];
  notes: string[];
  recommendedAction: string;
}

export interface EncryptedDataReport {
  scannedAt: string;
  rootPath: string;
  readOnly: true;
  assets: EncryptedDataAsset[];
  summary: {
    total: number;
    highHndl: number;
    envelopeCandidates: number;
  };
}

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function lifetimeFromText(content: string, filePath: string): number {
  const years = content.match(/(\d+)\s*-?\s*year/i);
  if (years) return Number(years[1]);
  if (/retention|archive|backup|pii|health|payment/i.test(content + filePath)) {
    return 10;
  }
  return 3;
}

function hndlFromLifetime(years: number): EncryptedDataAsset["hndlRisk"] {
  if (years >= 15) return "critical";
  if (years >= 8) return "high";
  if (years >= 3) return "medium";
  return "low";
}

/**
 * Inventory encrypted-data hints (backups, DB TDE, envelope encryption).
 * Distinguishes RSA key-transport vs direct RSA encryption where possible.
 */
export async function assessEncryptedData(
  rootPath: string,
): Promise<EncryptedDataReport> {
  const abs = path.resolve(rootPath);
  const files = await walk(abs);
  const assets: EncryptedDataAsset[] = [];

  for (const file of files) {
    let content: string;
    try {
      const buf = await fs.readFile(file);
      if (buf.length > 1_500_000) continue;
      content = buf.toString("utf8");
    } catch {
      continue;
    }

    const hints: string[] = [];
    let pattern: EncryptionPattern | null = null;

    if (/envelope.?encrypt|RSA.?OAEP|RSA.?KEK|wrap(ped)?.?dek/i.test(content)) {
      pattern = "rsa-envelope";
      hints.push("RSA envelope / KEK");
    } else if (/RSA[-_ ]?(1024|2048|3072|4096).{0,40}encrypt/i.test(content)) {
      pattern = "rsa-direct";
      hints.push("Possible direct RSA encryption");
    }

    if (/AES[-_ ]?(128|256)|at[-_ ]rest/i.test(content)) {
      hints.push("AES at-rest");
      pattern = pattern ?? "aes-at-rest";
    }
    if (/TDE|transparent.?data.?encryption|column.?encrypt/i.test(content)) {
      hints.push("Database TDE/column encryption");
      pattern = "database-tde";
    }
    if (/backup.{0,30}encrypt|encrypted.?backup/i.test(content)) {
      hints.push("Encrypted backup");
      pattern = pattern === "rsa-envelope" ? "rsa-envelope" : "backup-encrypted";
    }

    if (!pattern) continue;

    const confidentialityLifetimeYears = lifetimeFromText(content, file);
    const hndlRisk = hndlFromLifetime(confidentialityLifetimeYears);

    assets.push({
      id: createHash("sha256")
        .update(`${file}:${pattern}`)
        .digest("hex")
        .slice(0, 16),
      sourcePath: file,
      pattern,
      confidentialityLifetimeYears,
      hndlRisk,
      algorithmHints: hints,
      notes: [
        "Changing certificates does not protect historical ciphertext.",
        "Preserve original ciphertext until re-wrap is validated.",
      ],
      recommendedAction:
        pattern === "rsa-envelope" || pattern === "rsa-direct"
          ? "Prioritize hybrid-dual DEK re-wrap for long-lived confidentiality."
          : "Confirm KEK algorithm; if classical-only, schedule hybrid KEM re-wrap of KEK.",
    });
  }

  return {
    scannedAt: new Date().toISOString(),
    rootPath: abs,
    readOnly: true,
    assets,
    summary: {
      total: assets.length,
      highHndl: assets.filter(
        (a) => a.hndlRisk === "high" || a.hndlRisk === "critical",
      ).length,
      envelopeCandidates: assets.filter(
        (a) => a.pattern === "rsa-envelope" || a.pattern === "rsa-direct",
      ).length,
    },
  };
}
