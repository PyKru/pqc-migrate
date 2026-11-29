import { promises as fs } from "node:fs";
import path from "node:path";

export interface TlsFinding {
  sourcePath: string;
  system: string;
  protocols: string[];
  hybridKexLikely: "unsupported" | "unknown" | "possible";
  classicalOnlyTermination: boolean;
  notes: string[];
  migrationAdvice: string;
}

export interface TlsAssessmentReport {
  scannedAt: string;
  rootPath: string;
  readOnly: true;
  findings: TlsFinding[];
  summary: {
    total: number;
    classicalOnly: number;
    hybridPossible: number;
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

/**
 * Assess TLS configuration hints. Does not inject custom TLS negotiation.
 */
export async function assessTlsConfigs(
  rootPath: string,
): Promise<TlsAssessmentReport> {
  const abs = path.resolve(rootPath);
  const files = await walk(abs);
  const findings: TlsFinding[] = [];

  for (const file of files) {
    let content: string;
    try {
      const buf = await fs.readFile(file);
      if (buf.length > 1_000_000) continue;
      content = buf.toString("utf8");
    } catch {
      continue;
    }

    if (!/ssl_|tls_|TLSv|MinProtocol|ssl_protocols|cipher_suites/i.test(content)) {
      continue;
    }

    const protocols = [
      ...new Set(
        (content.match(/TLSv1\.[0-3]|TLS1_[0-3]/gi) ?? []).map((p) =>
          p.replace(/_/g, ".").toUpperCase().replace("TLSV", "TLS"),
        ),
      ),
    ];

    // Only treat explicit hybrid KEX enablement as support — ignore prose like "hybrid KEX not configured".
    const mentionsHybrid =
      /X25519Kyber|X25519MLKEM|ml_?kem|ssl_ecdh_curve.*[Mm]L|[Hh]ybrid[_-]?KEX\s*=\s*on/i.test(
        content,
      );
    const classicalOnlyTermination =
      (/ssl_certificate|listen\s+443\s+ssl|bind\s+:443\s+ssl/i.test(content) ||
        /ssl-default-bind-options|ssl_protocols/i.test(content)) &&
      !mentionsHybrid;

    findings.push({
      sourcePath: file,
      system: path.basename(path.dirname(file)),
      protocols: protocols.length ? protocols : ["unspecified"],
      hybridKexLikely: mentionsHybrid
        ? "possible"
        : classicalOnlyTermination
          ? "unsupported"
          : "unknown",
      classicalOnlyTermination,
      notes: [
        "Assessment only — this framework does not modify TLS handshake messages.",
        "Prefer standardized hybrid key exchange supported by the deployed stack.",
      ],
      migrationAdvice: mentionsHybrid
        ? "Validate interoperability with clients before enlarging hybrid KEX deployment."
        : "Inventory terminating proxies/load balancers; enable hybrid KEX only where stack support is confirmed.",
    });
  }

  return {
    scannedAt: new Date().toISOString(),
    rootPath: abs,
    readOnly: true,
    findings,
    summary: {
      total: findings.length,
      classicalOnly: findings.filter((f) => f.classicalOnlyTermination).length,
      hybridPossible: findings.filter((f) => f.hybridKexLikely === "possible")
        .length,
    },
  };
}
