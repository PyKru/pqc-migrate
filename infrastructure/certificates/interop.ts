import {
  createHash,
  generateKeyPairSync,
  X509Certificate,
  createPublicKey,
} from "node:crypto";
import { spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import { writeFileSync, unlinkSync, readFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { inventoryCertificates, type CertificateRecord } from "./inventory";
import { planCertificateLifecycle } from "./lifecycle";
import { assessHybridTlsStacks, TLS_STACK_MATRIX } from "../tls/hybrid-stacks";

export interface InteropCaseResult {
  id: string;
  category:
    | "x509-parse"
    | "lifecycle"
    | "tls-matrix"
    | "pem-roundtrip"
    | "multi-size-rsa";
  status: "pass" | "fail" | "skip";
  detail: string;
}

export interface CertificateInteropReport {
  createdAt: string;
  cases: InteropCaseResult[];
  summary: { pass: number; fail: number; skip: number };
  disclaimer: string;
}

function selfSignedPem(bits: number, cn: string, daysValid: number): string {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: bits });
  const tmp = path.join(os.tmpdir(), `pqc-interop-${bits}-${process.pid}-${Date.now()}`);
  const keyPath = `${tmp}.key`;
  const crtPath = `${tmp}.crt`;
  const keyPem = privateKey.export({ type: "pkcs8", format: "pem" }) as string;
  writeFileSync(keyPath, keyPem);
  const subj = `/CN=${cn}/O=PQC-Migrate-Interop/C=US`;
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
      String(Math.max(1, daysValid)),
      "-subj",
      subj,
      "-sha256",
    ],
    { encoding: "utf8" },
  );
  try {
    if (res.status !== 0) {
      throw new Error(`openssl cert mint failed: ${res.stderr || res.stdout}`);
    }
    return readFileSync(crtPath, "utf8");
  } finally {
    try {
      unlinkSync(keyPath);
    } catch {
      /* ignore */
    }
    try {
      unlinkSync(crtPath);
    } catch {
      /* ignore */
    }
  }
}

async function writeTempCerts(
  specs: Array<{ bits: number; cn: string; days: number }>,
): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "pqc-cert-interop-"));
  for (const spec of specs) {
    const pem = selfSignedPem(spec.bits, spec.cn, spec.days);
    await fs.writeFile(path.join(dir, `${spec.cn}-${spec.bits}.crt`), pem);
  }
  return dir;
}

function parseCase(pem: string, id: string): InteropCaseResult {
  try {
    const cert = new X509Certificate(pem);
    const pub =
      typeof cert.publicKey === "string" || Buffer.isBuffer(cert.publicKey)
        ? createPublicKey(cert.publicKey)
        : cert.publicKey;
    if (pub.asymmetricKeyType !== "rsa") {
      return { id, category: "x509-parse", status: "fail", detail: "expected RSA" };
    }
    const fp = createHash("sha256").update(cert.raw).digest("hex");
    return {
      id,
      category: "pem-roundtrip",
      status: "pass",
      detail: `parsed RSA-${pub.asymmetricKeyDetails?.modulusLength} fp=${fp.slice(0, 12)}`,
    };
  } catch (e) {
    return {
      id,
      category: "x509-parse",
      status: "fail",
      detail: e instanceof Error ? e.message : String(e),
    };
  }
}

/**
 * Automated certificate / TLS interoperability harness.
 * Exercises classical X.509 sizes operators still run during hybrid migration,
 * lifecycle classification, and TLS stack matrix completeness.
 * Does not claim CA-issued PQ certificate interop (CAs may not issue them yet).
 */
export async function runCertificateInteropHarness(): Promise<CertificateInteropReport> {
  const cases: InteropCaseResult[] = [];

  let dir: string | undefined;
  try {
    dir = await writeTempCerts([
      { bits: 2048, cn: "api-2048", days: 30 },
      { bits: 3072, cn: "api-3072", days: 400 },
      { bits: 4096, cn: "api-4096", days: 10 },
    ]);

    const inventory = await inventoryCertificates(dir);
    cases.push({
      id: "inventory-count",
      category: "multi-size-rsa",
      status: inventory.certificates.length === 3 ? "pass" : "fail",
      detail: `inventoried ${inventory.certificates.length}/3 RSA certs`,
    });

    for (const cert of inventory.certificates) {
      cases.push({
        id: `record-${cert.publicKeyAlgorithm}`,
        category: "x509-parse",
        status: cert.publicKeyAlgorithm.startsWith("RSA") ? "pass" : "fail",
        detail: `${cert.subject} days=${cert.daysUntilExpiry}`,
      });
    }

    const plan = planCertificateLifecycle(inventory);
    const renew = plan.summary.renewClassical;
    cases.push({
      id: "lifecycle-near-expiry",
      category: "lifecycle",
      status: renew >= 2 ? "pass" : "fail",
      detail: `renewClassical=${renew} (expect ≥2 for 10d and 30d certs)`,
    });

    for (const file of await fs.readdir(dir)) {
      const pem = await fs.readFile(path.join(dir, file), "utf8");
      cases.push(parseCase(pem, `pem-${file}`));
    }
  } catch (e) {
    cases.push({
      id: "openssl-mint",
      category: "x509-parse",
      status: "fail",
      detail: e instanceof Error ? e.message : String(e),
    });
  } finally {
    if (dir) {
      await fs.rm(dir, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  const tls = assessHybridTlsStacks(0);
  cases.push({
    id: "tls-matrix-size",
    category: "tls-matrix",
    status: tls.stackProfiles.length === TLS_STACK_MATRIX.length ? "pass" : "fail",
    detail: `${tls.stackProfiles.length} profiles`,
  });
  for (const profile of TLS_STACK_MATRIX) {
    const ok =
      !!profile.hybridKex &&
      profile.notes.length > 0 &&
      profile.references.length > 0;
    cases.push({
      id: `tls-${profile.id}`,
      category: "tls-matrix",
      status: ok ? "pass" : "fail",
      detail: `${profile.product}: ${profile.hybridKex}`,
    });
  }

  cases.push({
    id: "pq-ca-issued-leaf",
    category: "x509-parse",
    status: "skip",
    detail:
      "Skipped: public CA PQ/hybrid leaf issuance is not universally available — pilot only after CA + client sign-off.",
  });

  const summary = {
    pass: cases.filter((c) => c.status === "pass").length,
    fail: cases.filter((c) => c.status === "fail").length,
    skip: cases.filter((c) => c.status === "skip").length,
  };

  return {
    createdAt: new Date().toISOString(),
    cases,
    summary,
    disclaimer:
      "Classical X.509 multi-size + lifecycle + TLS matrix harness. Not a substitute for vendor CA/browser PQ certificate pilots.",
  };
}

export function summarizeCertRecords(records: CertificateRecord[]) {
  return records.map((r) => ({
    algorithm: r.publicKeyAlgorithm,
    daysUntilExpiry: r.daysUntilExpiry,
    subject: r.subject,
  }));
}
