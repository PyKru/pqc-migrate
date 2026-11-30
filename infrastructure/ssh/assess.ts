import { promises as fs } from "node:fs";
import path from "node:path";

export interface SshFinding {
  sourcePath: string;
  algorithms: string[];
  notes: string[];
}

export async function assessSshConfigs(rootPath: string) {
  const abs = path.resolve(rootPath);
  const findings: SshFinding[] = [];
  async function walk(dir: string): Promise<string[]> {
    const out: string[] = [];
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return out;
    }
    for (const e of entries) {
      if (e.name === "node_modules" || e.name === ".git") continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) out.push(...(await walk(full)));
      else out.push(full);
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
    if (!/HostKeyAlgorithms|ssh-rsa|PubkeyAcceptedAlgorithms|sshd_config/i.test(content)) {
      continue;
    }
    const algorithms = [
      ...new Set(content.match(/ssh-rsa|rsa-sha2-256|rsa-sha2-512|ssh-ed25519|ecdsa-sha2-nistp256/gi) ?? []),
    ];
    findings.push({
      sourcePath: file,
      algorithms,
      notes: [
        "SSH algorithm inventory is read-only.",
        "Plan host key migration separately from application envelopes.",
      ],
    });
  }
  return {
    scannedAt: new Date().toISOString(),
    rootPath: abs,
    readOnly: true as const,
    findings,
    summary: { total: findings.length },
  };
}
