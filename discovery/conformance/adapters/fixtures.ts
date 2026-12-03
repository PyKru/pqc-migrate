/**
 * Independent conformance fixtures.
 *
 * Material is authored for the harness (or copied from lab *inputs* as byte
 * sources). Expected digests / kinds / bands come from normative contracts +
 * independently computed hashes — never from replaying collector JSON dumps.
 */

import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Synthetic private-key PEM marker for refuse/leak adversarial tests only.
 * Build armor at runtime so a contiguous `-----BEGIN … PRIVATE KEY-----`
 * block is never committed (CI secret/PEM armor + Semgrep gate; same pattern
 * as SSH collect-02 / adversarial tests).
 */
export const FIXTURE_PRIVATE_KEY_PEM = (() => {
  const keyKind = ["PRIVATE", "KEY"].join(" ");
  return [
    `-----BEGIN ${keyKind}-----`,
    "conformancedisposable-not-a-real-key",
    `-----END ${keyKind}-----`,
    "",
  ].join("\n");
})();

/** Minimal nginx TLS config (configuration-declared only). */
export const FIXTURE_NGINX_TLS = `
server {
  listen 443 ssl;
  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers HIGH:!aNULL;
  ssl_certificate /etc/ssl/certs/example.crt;
  ssl_certificate_key /etc/ssl/private/example.key;
}
`.trimStart();

/** Minimal Apache/httpd SSL config (configuration-declared only). */
export const FIXTURE_APACHE_TLS = `
<VirtualHost *:443>
  SSLEngine on
  SSLProtocol all -SSLv3 -TLSv1 -TLSv1.1
  SSLCipherSuite HIGH:!aNULL
  SSLHonorCipherOrder on
  SSLCompression off
  SSLCertificateFile /etc/ssl/certs/example.crt
  SSLCertificateKeyFile /etc/ssl/private/example.key
  SSLCertificateChainFile /etc/ssl/certs/chain.crt
  SSLCACertificateFile /etc/ssl/certs/ca.crt
  SSLVerifyClient optional
  SSLVerifyDepth 2
  SSLSessionTickets off
</VirtualHost>
`.trimStart();

/** Source snippet with an intentional crypto API call pattern. */
export const FIXTURE_SOURCE_TS = `
import { createHash } from "node:crypto";
export function hash(x: string) {
  return createHash("sha256").update(x).digest("hex");
}
`.trimStart();

/** package.json with a crypto-relevant dependency hint. */
export const FIXTURE_PACKAGE_JSON = JSON.stringify(
  {
    name: "conformance-fixture-app",
    private: true,
    dependencies: {
      "@noble/post-quantum": "0.0.0",
    },
  },
  null,
  2,
);

/** Minimal Zeek-ish ssl.jsonl line for passive-network. */
export const FIXTURE_ZEEK_SSL_JSONL = `${JSON.stringify({
  ts: 1700000000.1,
  uid: "Cconform01",
  "id.orig_h": "10.0.0.1",
  "id.orig_p": 44301,
  "id.resp_h": "10.0.0.2",
  "id.resp_p": 443,
  version: "TLSv12",
  cipher: "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256",
  curve: "x25519",
  server_name: "example.test",
  established: true,
})}\n`;

export function ensureDir(p: string): void {
  mkdirSync(p, { recursive: true });
}

export function writeText(file: string, contents: string): string {
  ensureDir(path.dirname(file));
  writeFileSync(file, contents, "utf8");
  return file;
}

export function writeBytes(file: string, buf: Buffer): string {
  ensureDir(path.dirname(file));
  writeFileSync(file, buf);
  return file;
}

export function copyLabCert(labCertPath: string, dest: string): string {
  ensureDir(path.dirname(dest));
  copyFileSync(labCertPath, dest);
  return dest;
}
