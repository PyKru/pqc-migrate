import { promises as fs } from "node:fs";
import path from "node:path";

export interface SshFinding {
  sourcePath: string;
  hostKeyAlgorithms: string[];
  publicKeyAlgorithms: string[];
  keyExchangeHints: string[];
  deprecated: string[];
  pqOrHybridHints: string[];
  notes: string[];
  confidence: "confirmed" | "inferred" | "unverified";
  evidenceReference: string;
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
    if (
      !/HostKeyAlgorithms|ssh-rsa|PubkeyAcceptedAlgorithms|sshd_config|KexAlgorithms/i.test(
        content,
      )
    ) {
      continue;
    }
    const hostKeyAlgorithms = [
      ...new Set(
        content.match(
          /ssh-rsa|rsa-sha2-256|rsa-sha2-512|ssh-ed25519|ecdsa-sha2-nistp256|ecdsa-sha2-nistp384|ecdsa-sha2-nistp521/gi,
        ) ?? [],
      ),
    ];
    const publicKeyAlgorithms = [...hostKeyAlgorithms];
    const keyExchangeHints = [
      ...new Set(
        content.match(
          /curve25519-sha256|ecdh-sha2-nistp256|diffie-hellman-group14-sha256|sntrup761x25519-sha512|mlkem[^,\s]*/gi,
        ) ?? [],
      ),
    ];
    const deprecated = hostKeyAlgorithms.filter((a) =>
      /^ssh-rsa$/i.test(a),
    );
    const pqOrHybridHints = keyExchangeHints.filter((a) =>
      /sntrup|mlkem|kyber/i.test(a),
    );

    findings.push({
      sourcePath: file,
      hostKeyAlgorithms,
      publicKeyAlgorithms,
      keyExchangeHints,
      deprecated,
      pqOrHybridHints,
      notes: [
        "SSH algorithm inventory is read-only — private keys are never extracted.",
        "Do not attempt unauthorized SSH access; configuration/file inspection only.",
        "Plan host key migration separately from application envelopes.",
      ],
      confidence: hostKeyAlgorithms.length ? "inferred" : "unverified",
      evidenceReference: `${file}#ssh-config`,
    });
  }
  return {
    scannedAt: new Date().toISOString(),
    rootPath: abs,
    readOnly: true as const,
    findings,
    summary: {
      total: findings.length,
      deprecatedHostKeySignals: findings.filter((f) => f.deprecated.length)
        .length,
      pqHybridHints: findings.filter((f) => f.pqOrHybridHints.length).length,
    },
  };
}
