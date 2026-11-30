import { promises as fs } from "node:fs";
import path from "node:path";

export async function assessCloudKms(rootPath: string) {
  const abs = path.resolve(rootPath);
  const assets: Array<{ sourcePath: string; provider: string; notes: string[] }> = [];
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
    if (!/arn:aws:kms|AzureKeyVault|cloudkms|projects\/.+\/keyRings/i.test(content)) {
      continue;
    }
    const provider = /aws:kms/i.test(content)
      ? "aws-kms"
      : /AzureKeyVault/i.test(content)
        ? "azure-keyvault"
        : /keyRings/i.test(content)
          ? "gcp-kms"
          : "cloud-kms";
    assets.push({
      sourcePath: file,
      provider,
      notes: [
        "Cloud KMS discovery is read-only — no key export.",
        "PQ algorithm availability is region/provider specific.",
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
