import {
  createPrivateKey,
  createPublicKey,
  diffieHellman,
  generateKeyPairSync,
  privateDecrypt,
  publicEncrypt,
  randomBytes,
  constants,
  createCipheriv,
  createDecipheriv,
} from "node:crypto";
import { ml_kem512, ml_kem768, ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { ml_dsa44, ml_dsa65, ml_dsa87 } from "@noble/post-quantum/ml-dsa.js";
import type {
  CryptoProviderBundle,
  DilithiumId,
  KemId,
  KemProvider,
  SignatureProvider,
} from "./types";
import { registerProvider } from "./noble-provider";
import {
  ACTIVE_PQC_EXECUTION_BACKEND,
  getActivePqcExecutionBackend,
  LEGACY_PQC_BACKEND_ALIAS,
  type PqcExecutionBackendId,
} from "./execution-backend";
import {
  detectOpenSslPqModule,
  runOpenSslCli,
  type OpenSslPqModuleDetection,
} from "./openssl-pq-detect";
import {
  evaluateOpenSslOqsExecution,
  legacyCellStatusFromLifecycle,
} from "../interop/external/openssl-oqs-exec";
import type { ProviderLifecycleStatus } from "../interop/external/types";
import {
  CRI_OPENSSL_HONESTY_ID,
  assertOpenSslHonesty,
  isOpenSslPqExecOptIn,
  openSslHonestyBanners,
} from "./openssl-honesty";

export type { OpenSslPqModuleDetection };
export {
  CRI_OPENSSL_HONESTY_ID,
  openSslHonestyBanners,
  assertOpenSslHonesty,
  isOpenSslPqExecOptIn,
} from "./openssl-honesty";

/**
 * OpenSSL-backed provider bundle.
 *
 * Classical primitives (RSA-OAEP, AES-GCM, X25519) execute through Node's
 * OpenSSL-linked crypto / the `openssl` CLI probe.
 * PQC (ML-KEM / ML-DSA) dispatches to @noble/post-quantum in v0.1.0.
 * OQS/oqs-provider may be *detected* for an optional interop cell but must
 * never silently become the execution backend.
 *
 * This satisfies the provider-architecture requirement for OpenSSL without
 * inventing proprietary algorithms.
 */

export interface OpenSslProbe {
  cliVersion: string | null;
  nodeOpenSslVersion: string | null;
  providers: string[];
  classicalOk: boolean;
  /**
   * Backend that actually executes PQC today.
   * Canonical: `noble-post-quantum`. Legacy alias `noble-fips-algorithms`
   * meant NIST algorithm families via noble — NOT FIPS 140-3 validation.
   */
  pqcBackend: PqcExecutionBackendId;
  /** Historical id kept for report readers that still key on the old string. */
  pqcBackendLegacyAlias: typeof LEGACY_PQC_BACKEND_ALIAS;
  fips1403ModuleValidated: false;
  oqsDetected: boolean;
  oqsDetectionChangesDispatch: false;
  externalProviderPath: string | null;
  honestyId: typeof CRI_OPENSSL_HONESTY_ID;
  honestyBanners: string[];
  notes: string[];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type KemImpl = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SigImpl = any;

const KEMS: Record<KemId, KemImpl> = {
  "ML-KEM-512": ml_kem512,
  "ML-KEM-768": ml_kem768,
  "ML-KEM-1024": ml_kem1024,
};

const SIGS: Record<DilithiumId, SigImpl> = {
  "ML-DSA-44": ml_dsa44,
  "ML-DSA-65": ml_dsa65,
  "ML-DSA-87": ml_dsa87,
};

function runOpenSsl(args: string[]): { ok: boolean; out: string } {
  return runOpenSslCli(args);
}

export function probeOpenSsl(): OpenSslProbe {
  const version = runOpenSsl(["version"]);
  const providers = runOpenSsl(["list", "-providers"]);
  const providerNames =
    providers.out
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.startsWith("name:"))
      .map((l) => l.replace(/^name:\s*/, "")) || [];

  let classicalOk = false;
  const notes: string[] = [];
  try {
    const { publicKey, privateKey } = generateKeyPairSync("rsa", {
      modulusLength: 2048,
    });
    const msg = Buffer.from("openssl-provider-probe");
    const enc = publicEncrypt(
      {
        key: publicKey,
        padding: constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      msg,
    );
    const dec = privateDecrypt(
      {
        key: privateKey,
        padding: constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      enc,
    );
    classicalOk = dec.equals(msg);

    const x = generateKeyPairSync("x25519");
    const shared = diffieHellman({
      privateKey: x.privateKey,
      publicKey: x.publicKey,
    });
    if (shared.length !== 32) throw new Error("x25519 shared length");

    const key = randomBytes(32);
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const ct = Buffer.concat([cipher.update(msg), cipher.final()]);
    const tag = cipher.getAuthTag();
    const decipher = createDecipheriv("aes-256-gcm", key, iv, {
      authTagLength: 16,
    });
    decipher.setAuthTag(tag);
    const pt = Buffer.concat([decipher.update(ct), decipher.final()]);
    if (!pt.equals(msg)) throw new Error("aes-gcm roundtrip");
  } catch (e) {
    classicalOk = false;
    notes.push(e instanceof Error ? e.message : String(e));
  }

  // Report the backend that is actually used for PQC dispatch today.
  // Detect OQS for the optional interop cell, but never relabel pqcBackend
  // until encapsulate/decapsulate are routed through that module.
  const detected = detectOpenSslPqModule(providerNames);
  const active = getActivePqcExecutionBackend();
  const pqcBackend = ACTIVE_PQC_EXECUTION_BACKEND;
  notes.push(
    "RSA-OAEP, AES-256-GCM, and X25519 execute via Node OpenSSL-linked crypto.",
  );
  notes.push(
    "PQC (ML-KEM/ML-DSA) dispatches to @noble/post-quantum (NIST FIPS 203/204 algorithm families — not a FIPS 140-3 validated module).",
  );
  notes.push(
    `Legacy probe alias '${LEGACY_PQC_BACKEND_ALIAS}' refers to the same noble execution backend.`,
  );
  notes.push(...active.notes);
  notes.push(...detected.notes);
  const honestyBanners = openSslHonestyBanners();
  notes.push(...honestyBanners);

  const probe: OpenSslProbe = {
    cliVersion: version.ok ? version.out.split("\n")[0] || version.out : null,
    nodeOpenSslVersion: process.versions.openssl || null,
    providers: providerNames.length
      ? providerNames
      : providers.ok
        ? ["default"]
        : [],
    classicalOk,
    pqcBackend,
    pqcBackendLegacyAlias: LEGACY_PQC_BACKEND_ALIAS,
    fips1403ModuleValidated: false,
    oqsDetected: detected.present,
    oqsDetectionChangesDispatch: false,
    externalProviderPath: detected.present ? detected.modulePath : null,
    honestyId: CRI_OPENSSL_HONESTY_ID,
    honestyBanners,
    notes,
  };
  assertOpenSslHonesty({
    pqcBackend: probe.pqcBackend,
    pqcBackendLegacyAlias: probe.pqcBackendLegacyAlias,
    fips1403ModuleValidated: probe.fips1403ModuleValidated,
    oqsDetectionChangesDispatch: probe.oqsDetectionChangesDispatch,
    oqsDetected: probe.oqsDetected,
    executedThroughOpenSsl: false,
    openSslPqExecOptIn: false,
    wholeProductFips1403Claimed: false,
    notes: probe.notes,
  });
  return probe;
}

export { detectOpenSslPqModule };

export type OpenSslPqInteropCell = {
  id: "openssl-pq-interop";
  status: "skipped" | "detected" | "pass" | "fail";
  detail: string;
  nobleKemOk: boolean;
  openSslPqPresent: boolean;
  /** Fine-grained lifecycle — detection never implies execution. */
  lifecycle?: ProviderLifecycleStatus;
  executedThroughOpenSsl?: boolean;
};

/**
 * Optional matrix cell for L-PQC-02.
 * When OQS is absent → skipped.
 * When present without opt-in execution → detected (not pass).
 * When PQC_OPENSSL_PQ_EXEC=1 and OpenSSL encap/decap succeed → pass.
 */
export function opensslPqInteropCell(): OpenSslPqInteropCell {
  const detected = detectOpenSslPqModule();
  const kem = ml_kem768;
  let nobleKemOk = false;
  try {
    const seed = randomBytes(kem.lengths.seed!);
    const { publicKey, secretKey } = kem.keygen(seed);
    const msg = randomBytes(kem.lengths.msgRand!);
    const { cipherText, sharedSecret } = kem.encapsulate(publicKey, msg);
    const recovered = kem.decapsulate(cipherText, secretKey);
    nobleKemOk = Buffer.from(recovered).equals(Buffer.from(sharedSecret));
  } catch (e) {
    return {
      id: "openssl-pq-interop",
      status: "fail",
      detail: e instanceof Error ? e.message : String(e),
      nobleKemOk: false,
      openSslPqPresent: detected.present,
      lifecycle: "failed",
      executedThroughOpenSsl: false,
    };
  }

  const exec = evaluateOpenSslOqsExecution();

  if (!nobleKemOk) {
    return {
      id: "openssl-pq-interop",
      status: "fail",
      detail: "Noble ML-KEM self-check failed.",
      nobleKemOk,
      openSslPqPresent: detected.present,
      lifecycle: "failed",
      executedThroughOpenSsl: false,
    };
  }

  const cell: OpenSslPqInteropCell = {
    id: "openssl-pq-interop",
    status: legacyCellStatusFromLifecycle(exec.lifecycle),
    detail: exec.detail,
    nobleKemOk,
    openSslPqPresent: detected.present || exec.lifecycle === "detected",
    lifecycle: exec.lifecycle,
    executedThroughOpenSsl: exec.executedThroughOpenSsl,
  };
  assertOpenSslHonesty({
    pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
    fips1403ModuleValidated: false,
    oqsDetectionChangesDispatch: false,
    executedThroughOpenSsl: cell.executedThroughOpenSsl === true,
    openSslPqExecOptIn: isOpenSslPqExecOptIn(),
    wholeProductFips1403Claimed: false,
    notes: [cell.detail, ...openSslHonestyBanners()],
  });
  return cell;
}

/** Demonstrate OpenSSL CLI can mint/parse RSA material used in migration. */
export function opensslCliRsaRoundTrip(): {
  ok: boolean;
  detail: string;
} {
  const gen = runOpenSsl(["genrsa", "2048"]);
  if (!gen.ok) return { ok: false, detail: gen.out };
  try {
    const key = createPrivateKey(gen.out);
    const pub = createPublicKey(key);
    const msg = Buffer.from("cli-rsa");
    const enc = publicEncrypt(
      {
        key: pub,
        padding: constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      msg,
    );
    const dec = privateDecrypt(
      {
        key,
        padding: constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      enc,
    );
    return {
      ok: dec.equals(msg),
      detail: `openssl genrsa + Node OAEP round-trip (${pub.asymmetricKeyType})`,
    };
  } catch (e) {
    return { ok: false, detail: e instanceof Error ? e.message : String(e) };
  }
}

function makeKem(kem: KemId): KemProvider {
  const impl = KEMS[kem];
  return {
    id: `openssl-hybrid/${kem}`,
    kem,
    keygen() {
      const seed = randomBytes(impl.lengths.seed!);
      return impl.keygen(seed);
    },
    encapsulate(publicKey: Uint8Array) {
      const msg = randomBytes(impl.lengths.msgRand!);
      return impl.encapsulate(publicKey, msg);
    },
    decapsulate(cipherText: Uint8Array, secretKey: Uint8Array) {
      return impl.decapsulate(cipherText, secretKey);
    },
  };
}

function makeSig(algorithm: DilithiumId): SignatureProvider {
  const impl = SIGS[algorithm];
  return {
    id: `openssl-hybrid/${algorithm}`,
    algorithm,
    keygen() {
      const seed = randomBytes(impl.lengths.seed!);
      return impl.keygen(seed);
    },
    sign(message: Uint8Array, secretKey: Uint8Array) {
      return impl.sign(message, secretKey);
    },
    verify(signature: Uint8Array, message: Uint8Array, publicKey: Uint8Array) {
      return impl.verify(signature, message, publicKey);
    },
  };
}

export const opensslProvider: CryptoProviderBundle = {
  id: "openssl-provider",
  label: "OpenSSL classical + pluggable PQC (FIPS 203/204)",
  kem(kem: KemId = "ML-KEM-768") {
    return makeKem(kem);
  },
  signature(algorithm: DilithiumId = "ML-DSA-65") {
    return makeSig(algorithm);
  },
};

let registered = false;
export function ensureOpenSslProviderRegistered() {
  if (!registered) {
    registerProvider(opensslProvider);
    registered = true;
  }
  return opensslProvider;
}

// Auto-register on import so listProviders() includes OpenSSL.
ensureOpenSslProviderRegistered();
