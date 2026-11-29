#!/usr/bin/env tsx
/**
 * Microbenchmarks for PQC migration hot paths.
 * Run: npm run bench
 */
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import {
  createHybridKeyring,
  encryptHybrid,
  decryptHybrid,
  utf8Encode,
  utf8Decode,
  generateHybridKemKeyPair,
  hybridKemEncapsulate,
  hybridKemDecapsulate,
} from "../core/crypto";
import { discoverCryptoEstate } from "../migration/discovery";
import { promises as fs } from "node:fs";
import os from "node:os";

export interface BenchStat {
  name: string;
  iterations: number;
  p50Ms: number;
  p95Ms: number;
  opsPerSec: number;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx]!;
}

export function measure(name: string, iterations: number, fn: () => void): BenchStat {
  const samples: number[] = [];
  // warmup
  for (let i = 0; i < Math.min(5, iterations); i++) fn();
  for (let i = 0; i < iterations; i++) {
    const t0 = performance.now();
    fn();
    samples.push(performance.now() - t0);
  }
  samples.sort((a, b) => a - b);
  const p50 = percentile(samples, 50);
  const p95 = percentile(samples, 95);
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  return {
    name,
    iterations,
    p50Ms: Number(p50.toFixed(3)),
    p95Ms: Number(p95.toFixed(3)),
    opsPerSec: Number((1000 / mean).toFixed(1)),
  };
}

async function syntheticEstate(fileCount: number): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "pqc-bench-estate-"));
  for (let i = 0; i < fileCount; i++) {
    const sub = path.join(dir, `svc-${i % 20}`);
    await fs.mkdir(sub, { recursive: true });
    await fs.writeFile(
      path.join(sub, `cfg-${i}.yml`),
      `tls:\n  cipher: RSA-2048\n  min: TLSv1.2\n  note: bench-${i}\n`,
    );
  }
  return dir;
}

export async function runBenchmarks(): Promise<{
  createdAt: string;
  results: BenchStat[];
  discovery: { files: number; ms: number; deps: number };
}> {
  const keyring = createHybridKeyring();
  const plaintext = utf8Encode("benchmark-payload-" + "x".repeat(256));

  const results: BenchStat[] = [
    measure("keyring.create", 8, () => {
      createHybridKeyring();
    }),
    measure("encrypt.hybrid-dual", 40, () => {
      encryptHybrid({ plaintext, keyring, phase: "hybrid-dual", aad: "bench" });
    }),
    measure("decrypt.hybrid-dual", 40, () => {
      const env = encryptHybrid({
        plaintext,
        keyring,
        phase: "hybrid-dual",
        aad: "bench",
      });
      decryptHybrid({ envelope: env, keyring, prefer: "auto" });
    }),
  ];

  const hp = generateHybridKemKeyPair();
  results.push(
    measure("hybrid-kem.encapsulate", 30, () => {
      hybridKemEncapsulate({
        recipientEcdhPublicKey: hp.ecdhPublicKey,
        recipientMlkemPublicKey: hp.mlkemPublicKey,
        kemId: hp.kemId,
      });
    }),
  );
  const { ciphertext } = hybridKemEncapsulate({
    recipientEcdhPublicKey: hp.ecdhPublicKey,
    recipientMlkemPublicKey: hp.mlkemPublicKey,
    kemId: hp.kemId,
  });
  results.push(
    measure("hybrid-kem.decapsulate", 30, () => {
      hybridKemDecapsulate({
        ciphertext,
        recipientEcdhSecretKey: hp.ecdhSecretKey,
        recipientMlkemSecretKey: hp.mlkemSecretKey,
      });
    }),
  );

  // Sanity: decrypt still works
  const env = encryptHybrid({
    plaintext,
    keyring,
    phase: "hybrid-dual",
    aad: "bench",
  });
  if (utf8Decode(decryptHybrid({ envelope: env, keyring, prefer: "auto" })) !== utf8Decode(plaintext)) {
    throw new Error("benchmark integrity check failed");
  }

  const files = 200;
  const estate = await syntheticEstate(files);
  const t0 = performance.now();
  const report = await discoverCryptoEstate(estate);
  const ms = performance.now() - t0;
  await fs.rm(estate, { recursive: true, force: true });

  return {
    createdAt: new Date().toISOString(),
    results,
    discovery: {
      files,
      ms: Number(ms.toFixed(2)),
      deps: report.summary.total,
    },
  };
}

async function main() {
  const report = await runBenchmarks();
  const outDir = path.join(process.cwd(), "docs", "evidence");
  mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "performance-latest.json");
  writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  console.log(`\nWrote ${outPath}`);
}

const isDirect =
  typeof process.argv[1] === "string" &&
  /benchmarks[\\/]run\.(ts|js)$/.test(process.argv[1]);
if (isDirect) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
