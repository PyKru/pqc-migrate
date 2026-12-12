#!/usr/bin/env npx tsx
/**
 * Regenerate secret-safe cert-bag-only PKCS#12 fixtures for discovery-lab.
 * Uses openssl -nokeys — never embeds private keys.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const pairs = [
  {
    cert: "examples/discovery-lab/certs/rsa2048.crt",
    out: "examples/discovery-lab/pkcs12/lab-rsa2048-cert-only.p12",
  },
  {
    cert: "examples/discovery-lab/certs/ecdsa-p256.crt",
    out: "examples/discovery-lab/pkcs12/lab-ecdsa-p256-cert-only.p12",
  },
] as const;

for (const pair of pairs) {
  const cert = path.join(root, pair.cert);
  const out = path.join(root, pair.out);
  const r = spawnSync(
    "openssl",
    [
      "pkcs12",
      "-export",
      "-nokeys",
      "-in",
      cert,
      "-out",
      out,
      "-passout",
      "pass:",
    ],
    { encoding: "utf8" },
  );
  if (r.status !== 0) {
    throw new Error(
      `openssl failed for ${pair.out}: ${(r.stderr || r.stdout || "").slice(0, 400)}`,
    );
  }
  console.log(`wrote ${pair.out}`);
}
