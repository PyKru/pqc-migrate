import { createRequire } from "node:module";
import type { CompatibilityCell, ProviderIdentity } from "./types";

const require = createRequire(__filename);

function pkgVersion(name: string): string | null {
  try {
    return (require(`${name}/package.json`) as { version?: string }).version ?? null;
  } catch {
    try {
      const root = require("../../../package.json") as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      return (
        root.dependencies?.[name] ??
        root.devDependencies?.[name] ??
        null
      );
    } catch {
      return null;
    }
  }
}

export function buildProviderInventory(): ProviderIdentity[] {
  return [
    {
      id: "noble-post-quantum",
      label: "@noble/post-quantum (active default execution)",
      library: "@noble/post-quantum",
      libraryVersion: pkgVersion("@noble/post-quantum"),
      implementationLineage: "noble / Paul Miller — pure JS FIPS 203/204",
      independentOfNoble: false,
      independenceRationale: "This is the repository baseline implementation.",
      algorithms: [
        "ML-KEM-512",
        "ML-KEM-768",
        "ML-KEM-1024",
        "ML-DSA-44",
        "ML-DSA-65",
        "ML-DSA-87",
      ],
      operations: [
        "kem-keygen",
        "kem-encapsulate",
        "kem-decapsulate",
        "sig-keygen",
        "sig-sign",
        "sig-verify",
      ],
      optionalDependency: false,
      fips1403ModuleValidated: false,
    },
    {
      id: "mlkem-js",
      label: "mlkem (dajiaji/crystals-kyber-js)",
      library: "mlkem",
      libraryVersion: pkgVersion("mlkem"),
      implementationLineage:
        "Independent TypeScript ML-KEM (FIPS 203) — not a noble fork",
      independentOfNoble: true,
      independenceRationale:
        "Separate maintainer (dajiaji), separate repository crystals-kyber-js; byte-compatible FIPS 203 encodings verified by cross-tests.",
      algorithms: ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"],
      operations: ["kem-keygen", "kem-encapsulate", "kem-decapsulate"],
      optionalDependency: true,
      fips1403ModuleValidated: false,
    },
    {
      id: "mldsa-wasm",
      label: "mldsa-wasm (dchest/mldsa-native WASM)",
      library: "mldsa-wasm",
      libraryVersion: pkgVersion("mldsa-wasm"),
      implementationLineage:
        "Independent WASM ML-DSA (FIPS 204) via mldsa-native — not a noble fork",
      independentOfNoble: true,
      independenceRationale:
        "Separate maintainer (dchest); WebCrypto-style API with SPKI/JWK wrapping; cross-verified with noble raw encodings.",
      algorithms: ["ML-DSA-44", "ML-DSA-65", "ML-DSA-87"],
      operations: ["sig-keygen", "sig-sign", "sig-verify"],
      optionalDependency: true,
      fips1403ModuleValidated: false,
    },
    {
      id: "hsm-sealed",
      label: "Sealed software HSM (custody facade)",
      library: "@noble/post-quantum (via hsm-adapter)",
      libraryVersion: pkgVersion("@noble/post-quantum"),
      implementationLineage: "Same cryptographic core as noble-post-quantum",
      independentOfNoble: false,
      independenceRationale:
        "Custody/handle semantics only — PQC ops still execute via noble. Not an independent cryptographic counterpart.",
      algorithms: ["ML-KEM-768", "ML-DSA-65"],
      operations: ["kem-encapsulate", "kem-decapsulate", "sig-sign", "sig-verify"],
      optionalDependency: false,
      fips1403ModuleValidated: false,
    },
    {
      id: "openssl-provider",
      label: "OpenSSL classical + noble PQ (default openssl bundle)",
      library: "Node crypto / openssl CLI + @noble/post-quantum",
      libraryVersion: process.versions.openssl ?? null,
      implementationLineage:
        "Classical via OpenSSL-linked Node; PQ still noble unless oqs path opted in",
      independentOfNoble: false,
      independenceRationale:
        "PQ path is noble unless PQC_OPENSSL_PQ_EXEC routes through oqs-openssl-provider.",
      algorithms: ["ML-KEM-*", "ML-DSA-*", "RSA-OAEP", "AES-256-GCM", "X25519"],
      operations: ["classical + PQ via noble default"],
      optionalDependency: false,
      fips1403ModuleValidated: false,
    },
    {
      id: "oqs-openssl-provider",
      label: "OpenSSL oqs-provider / liboqs (optional)",
      library: "oqs-provider + liboqs",
      libraryVersion: null,
      implementationLineage: "Open Quantum Safe C implementations via OpenSSL provider",
      independentOfNoble: true,
      independenceRationale:
        "liboqs is an independently maintained C library; independence holds only when operations execute through OpenSSL+oqs-provider — not when merely detected.",
      algorithms: ["ML-KEM-*", "ML-DSA-*", "experimental OQS algs (not default)"],
      operations: ["kem-encapsulate", "kem-decapsulate", "sig-sign", "sig-verify"],
      optionalDependency: true,
      fips1403ModuleValidated: false,
    },
  ];
}

export function buildCompatibilityMatrix(): CompatibilityCell[] {
  const cells: CompatibilityCell[] = [];
  for (const alg of ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"] as const) {
    cells.push({
      sourceProvider: "noble-post-quantum",
      destinationProvider: "mlkem-js",
      algorithm: alg,
      operation: "kem-encap-decap",
      inputFormat: "raw FIPS 203 public key bytes",
      outputFormat: "raw ciphertext + shared secret (secret not persisted)",
      supported: true,
      independenceClaim: "independent",
      notes: ["Both directions required"],
    });
    cells.push({
      sourceProvider: "mlkem-js",
      destinationProvider: "noble-post-quantum",
      algorithm: alg,
      operation: "kem-encap-decap",
      inputFormat: "raw FIPS 203 public key bytes",
      outputFormat: "raw ciphertext + shared secret (secret not persisted)",
      supported: true,
      independenceClaim: "independent",
      notes: ["Reverse direction"],
    });
  }
  for (const alg of ["ML-DSA-44", "ML-DSA-65", "ML-DSA-87"] as const) {
    cells.push({
      sourceProvider: "noble-post-quantum",
      destinationProvider: "mldsa-wasm",
      algorithm: alg,
      operation: "sig-sign-verify",
      inputFormat: "raw public key / JWK import for wasm",
      outputFormat: "raw signature bytes",
      supported: true,
      independenceClaim: "independent",
      notes: ["SPKI unwrap for wasm→noble; JWK for noble→wasm"],
    });
    cells.push({
      sourceProvider: "mldsa-wasm",
      destinationProvider: "noble-post-quantum",
      algorithm: alg,
      operation: "sig-sign-verify",
      inputFormat: "SPKI / raw public key",
      outputFormat: "raw signature bytes",
      supported: true,
      independenceClaim: "independent",
      notes: ["Reverse direction"],
    });
  }
  cells.push({
    sourceProvider: "noble-post-quantum",
    destinationProvider: "hsm-sealed",
    algorithm: "ML-KEM-768",
    operation: "kem-encap-decap",
    inputFormat: "raw",
    outputFormat: "raw",
    supported: true,
    independenceClaim: "same-lineage",
    notes: ["Custody path — not independent crypto"],
  });
  cells.push({
    sourceProvider: "noble-post-quantum",
    destinationProvider: "oqs-openssl-provider",
    algorithm: "ML-KEM-768",
    operation: "kem-encap-decap",
    inputFormat: "PEM/DER via OpenSSL encoders when available",
    outputFormat: "ciphertext + secret (secret not persisted)",
    supported: false,
    independenceClaim: "independent",
    notes: [
      "supported=true only when OpenSSL≥3.4 + oqs-provider loaded + execution verified",
      "Default CI soft-skips",
    ],
  });
  cells.push({
    sourceProvider: "noble-post-quantum",
    destinationProvider: "openssl-provider",
    algorithm: "ML-KEM-768",
    operation: "kem-encap-decap",
    inputFormat: "raw",
    outputFormat: "raw",
    supported: true,
    independenceClaim: "same-lineage",
    notes: ["Default openssl bundle PQ path is noble — not independent"],
  });
  return cells;
}
