import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scryptSync,
} from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import type {
  CryptoProviderBundle,
  DilithiumId,
  KemId,
  KemProvider,
  SignatureProvider,
} from "./types";
import { getProvider, registerProvider } from "./noble-provider";

/**
 * Local sealed-handle HSM adapter.
 * Secrets are encrypted at rest under a process master key and never returned
 * from public APIs. Optional PKCS#11 module path can be probed (not required).
 *
 * This is a software HSM suitable for local-first ops and integration tests.
 * It is NOT a FIPS 140-3 validated hardware module.
 */

interface SealedSlot {
  handle: string;
  label: string;
  kemId: KemId;
  signatureId: DilithiumId;
  kemPublicKeyB64: string;
  signPublicKeyB64: string;
  /** AES-256-GCM sealed blob: iv||tag||ciphertext over JSON secrets */
  sealedSecretsB64: string;
}

interface HsmStoreFile {
  v: 1;
  slots: SealedSlot[];
}

const memorySlots = new Map<string, SealedSlot & { kemSecretKey: Uint8Array; signSecretKey: Uint8Array }>();

function storeDir() {
  return (
    process.env.PQC_HSM_STORE_DIR ||
    path.join(process.cwd(), ".pqc-migrate", "hsm")
  );
}

function masterKey(): Buffer {
  const pass =
    process.env.PQC_HSM_MASTER_KEY ||
    "pqc-migrate-dev-hsm-master-not-for-production";
  return scryptSync(pass, "pqc-migrate-hsm-v1", 32);
}

function sealSecrets(payload: object): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", masterKey(), iv);
  const pt = Buffer.from(JSON.stringify(payload), "utf8");
  const ct = Buffer.concat([cipher.update(pt), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, ct]).toString("base64");
}

function unsealSecrets(sealedB64: string): {
  kemSecretKey: string;
  signSecretKey: string;
} {
  const buf = Buffer.from(sealedB64, "base64");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const ct = buf.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", masterKey(), iv, {
    authTagLength: 16,
  });
  decipher.setAuthTag(tag);
  const pt = Buffer.concat([decipher.update(ct), decipher.final()]);
  return JSON.parse(pt.toString("utf8")) as {
    kemSecretKey: string;
    signSecretKey: string;
  };
}

function persist() {
  const dir = storeDir();
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file: HsmStoreFile = {
    v: 1,
    slots: [...memorySlots.values()].map((entry) => {
      const { kemSecretKey, signSecretKey, ...slot } = entry;
      void kemSecretKey;
      void signSecretKey;
      return slot;
    }),
  };
  const target = path.join(dir, "slots.json");
  writeFileSync(target, JSON.stringify(file, null, 2), { mode: 0o600 });
}

function loadPersisted() {
  const target = path.join(storeDir(), "slots.json");
  if (!existsSync(target)) return;
  try {
    const file = JSON.parse(readFileSync(target, "utf8")) as HsmStoreFile;
    for (const slot of file.slots ?? []) {
      const secrets = unsealSecrets(slot.sealedSecretsB64);
      memorySlots.set(slot.handle, {
        ...slot,
        kemSecretKey: Buffer.from(secrets.kemSecretKey, "base64"),
        signSecretKey: Buffer.from(secrets.signSecretKey, "base64"),
      });
    }
  } catch {
    /* corrupt store — start empty */
  }
}

loadPersisted();

export function hsmListHandles(): Array<{ handle: string; label: string }> {
  return [...memorySlots.values()].map((s) => ({
    handle: s.handle,
    label: s.label,
  }));
}

export function hsmProvisionKey(
  label: string,
  kemId: KemId = "ML-KEM-768",
): string {
  const base = getProvider();
  const kem = base.kem(kemId).keygen();
  const sign = base.signature("ML-DSA-65").keygen();
  const handle = `hsm:${createHash("sha256").update(randomBytes(16)).digest("hex").slice(0, 12)}`;
  const sealedSecretsB64 = sealSecrets({
    kemSecretKey: Buffer.from(kem.secretKey).toString("base64"),
    signSecretKey: Buffer.from(sign.secretKey).toString("base64"),
  });
  const slot = {
    handle,
    label,
    kemId,
    signatureId: "ML-DSA-65" as DilithiumId,
    kemPublicKeyB64: Buffer.from(kem.publicKey).toString("base64"),
    signPublicKeyB64: Buffer.from(sign.publicKey).toString("base64"),
    sealedSecretsB64,
    kemSecretKey: kem.secretKey,
    signSecretKey: sign.secretKey,
  };
  memorySlots.set(handle, slot);
  persist();
  return handle;
}

function requireSlot(handle: string) {
  const slot = memorySlots.get(handle);
  if (!slot) throw new Error(`Unknown HSM key handle: ${handle}`);
  return slot;
}

/** Public material only — secrets never exported. */
export function hsmPublicMaterial(handle: string) {
  const slot = requireSlot(handle);
  return {
    handle: slot.handle,
    label: slot.label,
    kemId: slot.kemId,
    signatureId: slot.signatureId,
    kemPublicKey: Buffer.from(slot.kemPublicKeyB64, "base64"),
    signPublicKey: Buffer.from(slot.signPublicKeyB64, "base64"),
    exportable: false as const,
  };
}

export function hsmAssertNonExportable(handle: string) {
  const pub = hsmPublicMaterial(handle);
  const json = JSON.stringify(pub);
  if (/secretKey|privateKey|BEGIN .*PRIVATE/i.test(json)) {
    throw new Error("HSM public material leaked secrets");
  }
  return true;
}

export function createHsmProviderBundle(handle: string): CryptoProviderBundle {
  const slot = requireSlot(handle);
  const base = getProvider();

  const kem: KemProvider = {
    id: `hsm/${slot.kemId}/${handle}`,
    kem: slot.kemId,
    keygen() {
      throw new Error("HSM keys are provisioned via hsmProvisionKey; keygen disabled");
    },
    encapsulate(publicKey: Uint8Array) {
      return base.kem(slot.kemId).encapsulate(publicKey);
    },
    decapsulate(cipherText: Uint8Array, secretKey: Uint8Array) {
      void secretKey;
      return base.kem(slot.kemId).decapsulate(cipherText, slot.kemSecretKey);
    },
  };

  const signature: SignatureProvider = {
    id: `hsm/${slot.signatureId}/${handle}`,
    algorithm: slot.signatureId,
    keygen() {
      throw new Error("HSM keys are provisioned via hsmProvisionKey; keygen disabled");
    },
    sign(message: Uint8Array, secretKey: Uint8Array) {
      void secretKey;
      return base.signature(slot.signatureId).sign(message, slot.signSecretKey);
    },
    verify(signatureBytes, message, publicKey) {
      return base
        .signature(slot.signatureId)
        .verify(
          signatureBytes,
          message,
          publicKey.length
            ? publicKey
            : Buffer.from(slot.signPublicKeyB64, "base64"),
        );
    },
  };

  return {
    id: `hsm-sealed:${handle}`,
    label: `Sealed software HSM (${slot.label})`,
    kem: () => kem,
    signature: () => signature,
  };
}

export function probePkcs11Module(): {
  configuredModule?: string;
  softhsmDetected: boolean;
  notes: string[];
} {
  const configuredModule = process.env.PKCS11_MODULE || process.env.PQC_PKCS11_MODULE;
  const probe = spawnSync("softhsm2-util", ["--version"], { encoding: "utf8" });
  return {
    configuredModule,
    softhsmDetected: probe.status === 0,
    notes: [
      "PKCS#11 hardware modules can be wired by setting PKCS11_MODULE to a vendor .so/.dll.",
      "Sealed software HSM is the default local-first backend; it is not FIPS-validated hardware.",
      probe.status === 0
        ? `SoftHSM available: ${(probe.stdout || probe.stderr || "").trim()}`
        : "SoftHSM not detected on PATH (optional).",
    ],
  };
}

/** Register a default sealed HSM provider bundle id for listProviders visibility. */
export function ensureHsmProviderRegistered() {
  registerProvider({
    id: "hsm-sealed",
    label: "Sealed software HSM (handle-based, non-exportable secrets)",
    kem() {
      throw new Error("Provision a handle via hsmProvisionKey / createHsmProviderBundle");
    },
    signature() {
      throw new Error("Provision a handle via hsmProvisionKey / createHsmProviderBundle");
    },
  });
}

ensureHsmProviderRegistered();
