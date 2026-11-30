import { promises as fs } from "node:fs";
import path from "node:path";

export async function assessDatabaseEncryption(rootPath: string) {
  const abs = path.resolve(rootPath);
  const assets: Array<{ sourcePath: string; kind: string; notes: string[] }> = [];
  async function walk(dir: string): Promise<string[]> {
    const out: string[] = [];
    try {
      for (const e of await fs.readdir(dir, { withFileTypes: true })) {
        if (e.name === "node_modules" || e.name === ".git") continue;
        const full = path.join(dir, e.name);
        if (e.isDirectory()) out.push(...(await walk(full)));
        else out.push(full);
      }
    } catch {
      return out;
    }
    return out;
  }
  for (const file of await walk(abs)) {
    let content: string;
    try {
      content = await fs.readFile(file, "utf8");
    } catch {
      continue;
    }
    if (!/TDE|pgcrypto|encryption_key|aws_kms|COLUMN ENCRYPTION/i.test(content)) continue;
    assets.push({
      sourcePath: file,
      kind: /TDE/i.test(content) ? "tde" : "envelope-or-column",
      notes: [
        "Database encryption assessment is read-only.",
        "Rewrap KEKs; do not assume ML-KEM opens historical row ciphertext.",
      ],
    });
  }
  return {
    scannedAt: new Date().toISOString(),
    rootPath: abs,
    readOnly: true as const,
    assets,
    summary: { total: assets.length },
  };
}
