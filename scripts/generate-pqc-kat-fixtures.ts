#!/usr/bin/env tsx
/**
 * Regenerate locked PQC KAT fixtures under gates/pqc-correctness/fixtures/.
 * Test vectors only — not production secrets. KATs ≠ FIPS validation.
 *
 * Run: npx tsx scripts/generate-pqc-kat-fixtures.ts
 */
import { createHash } from "node:crypto";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { ml_kem512, ml_kem768, ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { ml_dsa44, ml_dsa65, ml_dsa87 } from "@noble/post-quantum/ml-dsa.js";

const OUT_DIR = path.resolve("gates/pqc-correctness/fixtures");
const HYBRID_KEM_DOMAIN = "pqmf/hybrid-kem/x25519-mlkem/v1";

function hex(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("hex");
}

function utf8(s: string): Uint8Array {
  return new TextEncoder().encode(s);
}

function fillFromTag(n: number, tag: string): Uint8Array {
  const out = new Uint8Array(n);
  const dig = createHash("sha256").update(tag).digest();
  for (let i = 0; i < n; i++) out[i] = dig[i % dig.length]!;
  return out;
}

function combine(
  ecdhShared: Uint8Array,
  mlkemShared: Uint8Array,
  transcript: Uint8Array,
): Uint8Array {
  const ikm = new Uint8Array(ecdhShared.length + mlkemShared.length);
  ikm.set(ecdhShared, 0);
  ikm.set(mlkemShared, ecdhShared.length);
  return hkdf(
    sha256,
    ikm,
    undefined,
    utf8(`${HYBRID_KEM_DOMAIN}|${Buffer.from(transcript).toString("base64")}`),
    32,
  );
}

function writeJson(name: string, value: unknown) {
  writeFileSync(path.join(OUT_DIR, name), `${JSON.stringify(value, null, 2)}\n`);
}

function main() {
  mkdirSync(OUT_DIR, { recursive: true });

  const hybrid = {
    schema: "pqcmigrate/pqc-kat/hybrid-combiner/v1",
    domain: HYBRID_KEM_DOMAIN,
    note: "Locked expectedSharedHex — KATs ≠ FIPS validation. Not secret material.",
    vectors: [
      {
        id: "vec-1",
        ecdhTag: "ecdh-shared-1",
        mlkemTag: "mlkem-shared-1",
        transcriptTag: "transcript-1",
      },
      {
        id: "vec-2",
        ecdhTag: "ecdh-shared-2",
        mlkemTag: "mlkem-shared-2",
        transcriptTag: "transcript-2",
      },
      {
        id: "vec-order-sensitivity",
        ecdhTag: "A",
        mlkemTag: "B",
        transcriptTag: "T",
      },
      {
        id: "vec-3-extra",
        ecdhTag: "ecdh-shared-3",
        mlkemTag: "mlkem-shared-3",
        transcriptTag: "transcript-3",
      },
    ].map((c) => {
      const ecdh = createHash("sha256").update(c.ecdhTag).digest();
      const mlkem = createHash("sha256").update(c.mlkemTag).digest();
      const transcript = createHash("sha256").update(c.transcriptTag).digest();
      return {
        id: c.id,
        ecdhSharedHex: hex(ecdh),
        mlkemSharedHex: hex(mlkem),
        transcriptHex: hex(transcript),
        expectedSharedHex: hex(combine(ecdh, mlkem, transcript)),
      };
    }),
  };

  const kemImpls = [
    ["ML-KEM-512", ml_kem512],
    ["ML-KEM-768", ml_kem768],
    ["ML-KEM-1024", ml_kem1024],
  ] as const;

  const kem = {
    schema: "pqcmigrate/pqc-kat/ml-kem-deterministic/v1",
    provider: "noble-post-quantum",
    note: "Deterministic seed/msgRand KATs for @noble/post-quantum. Test vectors only — not production secrets. KATs ≠ FIPS validation.",
    vectors: kemImpls.map(([id, impl]) => {
      const seed = fillFromTag(impl.lengths.seed!, `kat-seed-${id}`);
      const msgRand = fillFromTag(impl.lengths.msgRand!, `kat-msgrand-${id}`);
      const { publicKey, secretKey } = impl.keygen(seed);
      const { cipherText, sharedSecret } = impl.encapsulate(publicKey, msgRand);
      const opened = impl.decapsulate(cipherText, secretKey);
      if (hex(opened) !== hex(sharedSecret)) {
        throw new Error(`kem mismatch ${id}`);
      }
      return {
        id: `FIPS-203-${id}-deterministic`,
        standard: "FIPS 203",
        parameterSet: id,
        seedHex: hex(seed),
        msgRandHex: hex(msgRand),
        publicKeySha256: createHash("sha256").update(publicKey).digest("hex"),
        secretKeySha256: createHash("sha256").update(secretKey).digest("hex"),
        cipherTextSha256: createHash("sha256").update(cipherText).digest("hex"),
        sharedSecretHex: hex(sharedSecret),
        lengths: {
          seed: impl.lengths.seed,
          msgRand: impl.lengths.msgRand,
          publicKey: publicKey.length,
          secretKey: secretKey.length,
          cipherText: cipherText.length,
          sharedSecret: sharedSecret.length,
        },
      };
    }),
  };

  const dsaImpls = [
    ["ML-DSA-44", ml_dsa44],
    ["ML-DSA-65", ml_dsa65],
    ["ML-DSA-87", ml_dsa87],
  ] as const;

  const dsa = {
    schema: "pqcmigrate/pqc-kat/ml-dsa-deterministic/v1",
    provider: "noble-post-quantum",
    note: "Deterministic ML-DSA KATs with extraEntropy=false. Test vectors only — not production secrets. KATs ≠ FIPS validation.",
    vectors: dsaImpls.map(([id, impl]) => {
      const seed = fillFromTag(impl.lengths.seed!, `kat-seed-${id}`);
      const { publicKey, secretKey } = impl.keygen(seed);
      const messageUtf8 = `kat-message-${id}`;
      const message = utf8(messageUtf8);
      const signature = impl.sign(message, secretKey, { extraEntropy: false });
      if (!impl.verify(signature, message, publicKey)) {
        throw new Error(`sig fail ${id}`);
      }
      return {
        id: `FIPS-204-${id}-deterministic`,
        standard: "FIPS 204",
        parameterSet: id,
        seedHex: hex(seed),
        messageUtf8,
        extraEntropy: false as const,
        publicKeySha256: createHash("sha256").update(publicKey).digest("hex"),
        secretKeySha256: createHash("sha256").update(secretKey).digest("hex"),
        signatureSha256: createHash("sha256").update(signature).digest("hex"),
        lengths: {
          seed: impl.lengths.seed,
          publicKey: publicKey.length,
          secretKey: secretKey.length,
          signature: signature.length,
        },
      };
    }),
  };

  const cells = {
    schema: "pqcmigrate/pqc-kat/cross-provider-cells/v1",
    note: "Expected cross-provider interop cells under gates/pqc-correctness. OpenSSL PQ remains opt-in. KATs ≠ FIPS.",
    cells: [
      {
        id: "noble-hsm-kem-512",
        source: "noble-post-quantum",
        destination: "sealed-hsm",
        algorithm: "ML-KEM",
        parameterSet: "ML-KEM-512",
        requiredInGate: true,
      },
      {
        id: "noble-hsm-kem-768",
        source: "noble-post-quantum",
        destination: "sealed-hsm",
        algorithm: "ML-KEM",
        parameterSet: "ML-KEM-768",
        requiredInGate: true,
      },
      {
        id: "noble-hsm-kem-1024",
        source: "noble-post-quantum",
        destination: "sealed-hsm",
        algorithm: "ML-KEM",
        parameterSet: "ML-KEM-1024",
        requiredInGate: true,
      },
      {
        id: "openssl-pq-interop",
        source: "noble-post-quantum",
        destination: "openssl-oqs",
        algorithm: "ML-KEM",
        parameterSet: "ML-KEM-768",
        requiredInGate: true,
        optInExec: "PQC_OPENSSL_PQ_EXEC=1",
      },
      {
        id: "noble-mlkem-js-matrix",
        source: "noble-post-quantum",
        destination: "mlkem-js",
        algorithm: "ML-KEM",
        parameterSet: "ML-KEM-512|768|1024",
        requiredInGate: false,
        program: "npm run interop:external",
      },
      {
        id: "noble-mldsa-wasm-matrix",
        source: "noble-post-quantum",
        destination: "mldsa-wasm",
        algorithm: "ML-DSA",
        parameterSet: "ML-DSA-44|65|87",
        requiredInGate: false,
        program: "npm run interop:external",
      },
    ],
  };

  const requiredGateCells = cells.cells.filter((c) => c.requiredInGate).length;
  const manifest = {
    schema: "pqcmigrate/pqc-kat/manifest/v1",
    generatedFor: "L-PQC-VECTORS",
    packageVersion: "0.1.0",
    floors: {
      hybridCombinerVectors: hybrid.vectors.length,
      deterministicKemKats: kem.vectors.length,
      deterministicDsaKats: dsa.vectors.length,
      officialStyleKatCases:
        kem.vectors.length + dsa.vectors.length + hybrid.vectors.length,
      requiredCrossProviderGateCells: requiredGateCells,
    },
    files: [
      "hybrid-combiner.kat.json",
      "ml-kem-deterministic.kat.json",
      "ml-dsa-deterministic.kat.json",
      "cross-provider-cells.json",
    ],
    honesty: [
      "Self-tests/KATs ≠ FIPS 140-3 validation",
      "OpenSSL OQS execution remains opt-in",
      "Sealed-HSM path uses same noble ML-KEM material lineage (not independent CAVP module)",
    ],
  };

  writeJson("hybrid-combiner.kat.json", hybrid);
  writeJson("ml-kem-deterministic.kat.json", kem);
  writeJson("ml-dsa-deterministic.kat.json", dsa);
  writeJson("cross-provider-cells.json", cells);
  writeJson("MANIFEST.json", manifest);

  console.log(
    JSON.stringify(
      {
        outDir: OUT_DIR,
        hybrid: hybrid.vectors.length,
        kem: kem.vectors.length,
        dsa: dsa.vectors.length,
        requiredGateCells,
      },
      null,
      2,
    ),
  );
}

main();
