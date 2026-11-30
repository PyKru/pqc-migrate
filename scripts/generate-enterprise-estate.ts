#!/usr/bin/env tsx
/**
 * Reproduce examples/enterprise-estate (public material only).
 * Private keys are generated under a temp dir and discarded — never committed.
 */
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHybridKeyring, utf8Encode } from "../core/crypto";
import { sealLegacyRsaDemo } from "../migration/execution";

const root = path.resolve(__dirname, "..");
const estate = path.join(root, "examples/enterprise-estate");
const work = mkdtempSync(path.join(tmpdir(), "pqc-estate-gen-"));

function sh(cmd: string, args: string[], opts?: { cwd?: string; env?: NodeJS.ProcessEnv }) {
  const r = spawnSync(cmd, args, {
    encoding: "utf8",
    cwd: opts?.cwd ?? work,
    env: { ...process.env, ...opts?.env },
  });
  if (r.status !== 0) {
    throw new Error(
      `${cmd} ${args.join(" ")} failed: ${r.stderr || r.stdout || r.status}`,
    );
  }
  return r.stdout;
}

function ensureDir(p: string) {
  mkdirSync(p, { recursive: true });
}

function write(rel: string, body: string) {
  const abs = path.join(estate, rel);
  ensureDir(path.dirname(abs));
  writeFileSync(abs, body.endsWith("\n") ? body : body + "\n");
}

function genKey(name: string, type: "rsa" | "ec", bitsOrCurve: number | string) {
  const key = path.join(work, `${name}.key`);
  if (type === "rsa") {
    sh("openssl", ["genrsa", "-out", key, String(bitsOrCurve)]);
  } else {
    sh("openssl", [
      "ecparam",
      "-name",
      String(bitsOrCurve),
      "-genkey",
      "-noout",
      "-out",
      key,
    ]);
  }
  return key;
}

function selfSignCa(name: string, key: string, subj: string, days = 3650) {
  const crt = path.join(work, `${name}.crt`);
  sh("openssl", [
    "req",
    "-new",
    "-x509",
    "-key",
    key,
    "-out",
    crt,
    "-days",
    String(days),
    "-subj",
    subj,
  ]);
  return crt;
}

function signLeaf(
  name: string,
  key: string,
  caCrt: string,
  caKey: string,
  subj: string,
  days: number,
) {
  const csr = path.join(work, `${name}.csr`);
  const crt = path.join(work, `${name}.crt`);
  sh("openssl", ["req", "-new", "-key", key, "-out", csr, "-subj", subj]);
  sh("openssl", [
    "x509",
    "-req",
    "-in",
    csr,
    "-CA",
    caCrt,
    "-CAkey",
    caKey,
    "-CAcreateserial",
    "-out",
    crt,
    "-days",
    String(days),
  ]);
  return crt;
}

function expiredLeaf(
  name: string,
  key: string,
  caCrt: string,
  caKey: string,
  subj: string,
) {
  // Create a cert that was valid in the past using faketime when available.
  const csr = path.join(work, `${name}.csr`);
  const crt = path.join(work, `${name}.crt`);
  sh("openssl", ["req", "-new", "-key", key, "-out", csr, "-subj", subj]);
  const faketime = spawnSync("faketime", ["-v"], { encoding: "utf8" });
  if (faketime.status === 0) {
    const r = spawnSync(
      "faketime",
      [
        "2018-01-01 00:00:00",
        "openssl",
        "x509",
        "-req",
        "-in",
        csr,
        "-CA",
        caCrt,
        "-CAkey",
        caKey,
        "-CAcreateserial",
        "-out",
        crt,
        "-days",
        "30",
      ],
      { encoding: "utf8", cwd: work },
    );
    if (r.status !== 0) {
      throw new Error(`faketime openssl failed: ${r.stderr || r.stdout}`);
    }
  } else {
    // Fallback: short-lived cert from "now" — still useful for lifecycle inventory.
    sh("openssl", [
      "x509",
      "-req",
      "-in",
      csr,
      "-CA",
      caCrt,
      "-CAkey",
      caKey,
      "-CAcreateserial",
      "-out",
      crt,
      "-days",
      "1",
    ]);
  }
  return crt;
}

function copyCrt(src: string, destRel: string) {
  write(destRel, readFileSync(src, "utf8"));
}

console.log("Generating enterprise estate under", estate);
if (existsSync(estate)) {
  // Keep README if regenerating selectively — wipe contents for reproducibility.
  rmSync(estate, { recursive: true, force: true });
}
ensureDir(estate);

// --- CAs ---
const caAKey = genKey("corp-root-a", "rsa", 4096);
const caACrt = selfSignCa(
  "corp-root-a",
  caAKey,
  "/CN=Corp Root CA A/O=Acme Enterprise/C=US",
);
const caBKey = genKey("corp-root-b", "rsa", 4096);
const caBCrt = selfSignCa(
  "corp-root-b",
  caBKey,
  "/CN=Corp Root CA B/O=Acme Enterprise/C=US",
);
const intKey = genKey("intermediate-a", "rsa", 3072);
const intCsr = path.join(work, "intermediate-a.csr");
sh("openssl", [
  "req",
  "-new",
  "-key",
  intKey,
  "-out",
  intCsr,
  "-subj",
  "/CN=Corp Intermediate A/O=Acme Enterprise/C=US",
]);
const intCrt = path.join(work, "intermediate-a.crt");
sh("openssl", [
  "x509",
  "-req",
  "-in",
  intCsr,
  "-CA",
  caACrt,
  "-CAkey",
  caAKey,
  "-CAcreateserial",
  "-out",
  intCrt,
  "-days",
  "1825",
]);

copyCrt(caACrt, "ca/corp-root-a.crt");
copyCrt(caBCrt, "ca/corp-root-b.crt");
copyCrt(intCrt, "ca/intermediate-a.crt");

// --- Leaves ---
const leaves: Array<{
  name: string;
  type: "rsa" | "ec";
  param: number | string;
  caCrt: string;
  caKey: string;
  subj: string;
  days: number;
  dest: string;
}> = [
  {
    name: "leaf-rsa-2048-payment",
    type: "rsa",
    param: 2048,
    caCrt: intCrt,
    caKey: intKey,
    subj: "/CN=payment.acme.internal/O=Acme Payment/C=US",
    days: 825,
    dest: "certs/leaf-rsa-2048-payment.crt",
  },
  {
    name: "leaf-rsa-3072-api",
    type: "rsa",
    param: 3072,
    caCrt: caACrt,
    caKey: caAKey,
    subj: "/CN=api.acme.internal/O=Acme API/C=US",
    days: 825,
    dest: "certs/leaf-rsa-3072-api.crt",
  },
  {
    name: "leaf-rsa-4096-codesign",
    type: "rsa",
    param: 4096,
    caCrt: caBCrt,
    caKey: caBKey,
    subj: "/CN=codesign.acme.internal/O=Acme Release/C=US",
    days: 1095,
    dest: "certs/leaf-rsa-4096-codesign.crt",
  },
  {
    name: "leaf-ecc-p256-vpn",
    type: "ec",
    param: "prime256v1",
    caCrt: caACrt,
    caKey: caAKey,
    subj: "/CN=vpn.acme.internal/O=Acme Network/C=US",
    days: 825,
    dest: "certs/leaf-ecc-p256-vpn.crt",
  },
  {
    name: "leaf-ecc-p384-iot",
    type: "ec",
    param: "secp384r1",
    caCrt: caBCrt,
    caKey: caBKey,
    subj: "/CN=iot-gateway.acme.internal/O=Acme IoT/C=US",
    days: 825,
    dest: "certs/leaf-ecc-p384-iot.crt",
  },
];

for (const leaf of leaves) {
  const key = genKey(leaf.name, leaf.type, leaf.param);
  const crt = signLeaf(
    leaf.name,
    key,
    leaf.caCrt,
    leaf.caKey,
    leaf.subj,
    leaf.days,
  );
  copyCrt(crt, leaf.dest);
}

const expKey = genKey("expired-rsa-2048", "rsa", 2048);
const expCrt = expiredLeaf(
  "expired-rsa-2048",
  expKey,
  caACrt,
  caAKey,
  "/CN=expired.acme.internal/O=Acme Legacy/C=US",
);
copyCrt(expCrt, "certs/expired-rsa-2048.crt");

write(
  "bad/malformed.crt",
  "-----BEGIN CERTIFICATE-----\nNOT-A-VALID-CERTIFICATE-BODY\n-----END CERTIFICATE-----\n",
);
write("bad/truncated.crt", "-----BEGIN CERTIFICATE-----\nMIIB\n");

// --- TLS services ---
write(
  "tls/nginx-tls12.conf",
  `# Payment edge — TLS 1.2 only (legacy PCI segment)
server {
  listen 443 ssl;
  server_name payment.acme.internal;
  ssl_certificate     /certs/leaf-rsa-2048-payment.crt;
  ssl_certificate_key /secrets/payment.key; # not present in estate
  ssl_protocols       TLSv1.2;
  ssl_ciphers         ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-GCM-SHA256;
}
`,
);
write(
  "tls/nginx-tls13.conf",
  `# API edge — TLS 1.3 preferred
server {
  listen 443 ssl http2;
  server_name api.acme.internal;
  ssl_certificate     /certs/leaf-rsa-3072-api.crt;
  ssl_certificate_key /secrets/api.key;
  ssl_protocols       TLSv1.3;
  ssl_prefer_server_ciphers off;
}
`,
);
write(
  "tls/haproxy-mixed.conf",
  `# Mixed TLS 1.2 + 1.3 frontend
frontend https-in
  bind *:443 ssl crt /certs/bundle.pem
  # RSA-2048 / RSA-3072 leaves terminate here
  ssl-default-bind-options no-sslv3
  ssl-default-bind-ciphers ECDHE+AESGCM:RSA+AESGCM
  # TLS 1.2 and TLS 1.3 both enabled for gradual cutover
`,
);

// --- SSH ---
write(
  "ssh/sshd_bastion.conf",
  `# Bastion — classical host keys (inventory target)
Port 22
Protocol 2
HostKey /etc/ssh/ssh_host_rsa_key
HostKeyAlgorithms ssh-rsa,rsa-sha2-512,ecdsa-sha2-nistp256
KexAlgorithms curve25519-sha256,ecdh-sha2-nistp256,diffie-hellman-group14-sha256
Ciphers aes256-gcm@openssh.com,aes256-ctr
MACs hmac-sha2-256
`,
);
write(
  "ssh/sshd_internal.conf",
  `# Internal jump — slightly newer but still classical
Port 22
HostKeyAlgorithms rsa-sha2-512,ecdsa-sha2-nistp256,ssh-ed25519
KexAlgorithms curve25519-sha256,ecdh-sha2-nistp384
PubkeyAcceptedAlgorithms rsa-sha2-512,ecdsa-sha2-nistp256,ssh-ed25519
`,
);

// --- Apps / mixed deps ---
write(
  "apps/payment-api.properties",
  `app.name=payment-api
crypto.transport=RSA-OAEP-SHA256
crypto.keySize=2048
crypto.purpose=key-transport
tls.minVersion=TLSv1.2
`,
);
write(
  "apps/legacy-java.security",
  `# Java security properties snippet
keystore.type=jks
securerandom.source=file:/dev/urandom
# RSA-2048 used for JWT signing historically
jdk.certpath.disabledAlgorithms=MD2, MD5
`,
);
write(
  "apps/node-crypto-hints.json",
  JSON.stringify(
    {
      libraries: ["node:crypto", "openssl"],
      algorithms: ["RSA-OAEP", "AES-256-GCM", "ECDSA-P256"],
      notes: "Mixed classical stack pending hybrid envelope pilot",
    },
    null,
    2,
  ),
);
write(
  "libraries/openssl-fips.hints",
  `provider = default
# Classical RSA and ECDSA modules loaded
# ML-KEM / ML-DSA not yet configured in this estate
`,
);

// --- Data stores ---
write(
  "databases/postgres-tde.yml",
  `engine: postgres
tde: enabled
key_wrapping: RSA-2048 KEK in cloud KMS
retention_years: 10
notes: Envelope-wrapped DEKs — prioritize hybrid rewrap of KEKs.
`,
);
write(
  "databases/mysql-keyring.yml",
  `engine: mysql
keyring_file: enabled
key_wrapping: RSA-3072
backup_encryption: GPG symmetric with RSA-wrapped passphrase
retention_years: 7
`,
);
write(
  "backups/nightly-rsa-kek.md",
  `Nightly encrypted backup uses envelope encryption with an RSA-2048 KEK.
Retention: 15-year archive for compliance (HNDL-sensitive).
Do not delete classical KEK until hybrid rewrap + restore drills pass.
`,
);
write(
  "cloud/kms-aliases.yml",
  `provider: aws-kms-shape
aliases:
  - alias/payment-kek
  - alias/backup-kek
key_spec: RSA_2048
wrapping: RSAES_OAEP_SHA_256
notes: Representative cloud KMS references — no live credentials in estate.
`,
);

// --- Historical RSA envelopes (ciphertext only) ---
const keyring = createHybridKeyring();
const archives = [
  {
    file: "historical/archive-2019-customer-pii.json",
    message: "customer-pii-archive-2019-batch-42",
    meta: {
      created: "2019-06-15",
      classification: "PII",
      retentionYears: 15,
      pattern: "rsa-envelope",
      algorithm: "RSA-OAEP-SHA256 + AES-256-GCM",
    },
  },
  {
    file: "historical/archive-2020-payment-tokens.json",
    message: "payment-token-vault-2020-q3",
    meta: {
      created: "2020-09-01",
      classification: "PCI",
      retentionYears: 10,
      pattern: "rsa-envelope",
      algorithm: "RSA-OAEP-SHA256 + AES-256-GCM",
    },
  },
];

for (const a of archives) {
  const blob = sealLegacyRsaDemo(utf8Encode(a.message), keyring);
  write(
    a.file,
    JSON.stringify(
      {
        ...a.meta,
        note: "Historical RSA envelope ciphertext only — private key not in estate",
        legacyBlob: blob,
        publicKeyFingerprintSha256: "operator-held",
      },
      null,
      2,
    ),
  );
}
// Public RSA wrapping key material for lab restore drills (not the archive keyring).
write(
  "historical/README.md",
  `# Historical RSA envelope data

These JSON files contain **RSA-OAEP wrapped DEKs + AES-GCM ciphertext** produced by
\`sealLegacyRsaDemo\` for assessment drills. **Private keys are not stored here.**

Discovery should classify them as \`rsa-envelope\` / high HNDL. Migration restore
requires an operator-held keyring — see \`migration/execution\` and recovery tests.
`,
);

// --- PKCS#11 SoftHSM fixture (metadata; token state is local/gitignored) ---
write(
  "hsm/pkcs11-softhsm.md",
  `# PKCS#11 SoftHSM integration (software token)

This estate expects SoftHSM2 for classical RSA PKCS#11 drills.

\`\`\`bash
export SOFTHSM2_CONF=$PWD/.pqc-migrate/softhsm/softhsm2.conf
npm run test:pkcs11
npm run pqc -- hsm probe
\`\`\`

- SoftHSM is a **software** token — not hardware HSM validation.
- ML-KEM / ML-DSA are unsupported by SoftHSM2.
- Token files live under \`.pqc-migrate/\` (gitignored).
`,
);
write(
  "hsm/capability-expected.json",
  JSON.stringify(
    {
      provider: "softhsm2-pkcs11",
      productVersion: "0.1.0",
      hardwareBacked: false,
      algorithms: {
        "RSA-2048-sign": "verified-when-available",
        "ML-KEM": "unsupported-by-softhsm",
        "ML-DSA": "unsupported-by-softhsm",
      },
    },
    null,
    2,
  ),
);

write(
  "inventory/estate-map.json",
  JSON.stringify(
    {
      name: "Acme Enterprise representative estate",
      productVersion: "0.1.0",
      tiers: [
        "ca",
        "certs",
        "tls",
        "ssh",
        "apps",
        "databases",
        "backups",
        "historical",
        "cloud",
        "hsm",
        "libraries",
      ],
      cas: ["corp-root-a", "corp-root-b", "intermediate-a"],
      leafAlgorithms: [
        "RSA-2048",
        "RSA-3072",
        "RSA-4096",
        "ECDSA-P256",
        "ECDSA-P384",
      ],
      tls: ["TLSv1.2", "TLSv1.3", "mixed"],
      negative: ["expired", "malformed", "truncated"],
    },
    null,
    2,
  ),
);

write(
  "README.md",
  `# Enterprise test estate (v0.1.0)

Realistic, **reproducible** synthetic environment for PQC Migrate assessment demos.

## Contents

| Area | What |
|------|------|
| \`ca/\` | Two root CAs + intermediate (multiple PKI trust domains) |
| \`certs/\` | RSA-2048 / 3072 / 4096 and ECC P-256 / P-384 leaves; expired leaf |
| \`bad/\` | Malformed + truncated certificates |
| \`tls/\` | TLS 1.2-only, TLS 1.3, and mixed HAProxy |
| \`ssh/\` | Bastion + internal sshd configs |
| \`apps/\` + \`libraries/\` | Mixed cryptographic dependencies |
| \`databases/\` + \`backups/\` + \`cloud/\` | TDE, backup KEK, KMS aliases |
| \`historical/\` | RSA envelope-encrypted ciphertext archives (no private keys) |
| \`hsm/\` | SoftHSM PKCS#11 integration notes + expected capabilities |

**No private keys or SoftHSM token state are committed.**

## Regenerate

\`\`\`bash
npm run estate:generate
\`\`\`

## Assess

\`\`\`bash
npm run estate:assess
# or
npm run pqc -- estate assess --path examples/enterprise-estate
\`\`\`
`,
);

write(
  "MANIFEST.json",
  JSON.stringify(
    {
      productVersion: "0.1.0",
      generatedAt: new Date().toISOString(),
      generator: "scripts/generate-enterprise-estate.ts",
      privateKeysCommitted: false,
      softhsmTokenCommitted: false,
    },
    null,
    2,
  ),
);

rmSync(work, { recursive: true, force: true });
console.log(JSON.stringify({ ok: true, estate, productVersion: "0.1.0" }, null, 2));
