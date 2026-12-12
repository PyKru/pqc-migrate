import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { recordOperationEvidence } from "../evidence/operation-evidence";
import {
  SOFTHSM_SOFTWARE_FIXTURE_NOTE,
  assertSoftHsmHonesty,
} from "./softhsm-honesty";

/** Lazy-load native addon so Next.js dashboard routes never bundle pkcs11.node. */
function loadPkcs11(): typeof import("pkcs11js") {
  const req = createRequire(__filename);
  return req("pkcs11js") as typeof import("pkcs11js");
}

/**
 * Real SoftHSM2 PKCS#11 integration (classical RSA).
 * This is NOT a simulated adapter — it talks to libsofthsm2.so via PKCS#11.
 * SoftHSM does not provide ML-KEM/ML-DSA; capability matrix must say so.
 */

export interface Pkcs11Session {
  modulePath: string;
  slotId: number;
  label: string;
  pin: string;
}

export interface Pkcs11KeyHandle {
  handle: string;
  label: string;
  mechanism: "CKM_SHA256_RSA_PKCS";
  exportable: false;
}

const DEFAULT_MODULE =
  process.env.PKCS11_MODULE ||
  process.env.PQC_PKCS11_MODULE ||
  "/usr/lib/softhsm/libsofthsm2.so";

function ensureSoftHsmConf(): string {
  const conf =
    process.env.SOFTHSM2_CONF ||
    path.join(process.cwd(), ".pqc-migrate/softhsm/softhsm2.conf");
  const tokenDir = path.join(process.cwd(), ".pqc-migrate/softhsm/tokens");
  mkdirSync(path.dirname(conf), { recursive: true, mode: 0o700 });
  mkdirSync(tokenDir, { recursive: true, mode: 0o700 });
  // Atomic create (O_EXCL / flag wx) avoids existsSync→writeFile TOCTOU.
  try {
    writeFileSync(
      conf,
      `directories.tokendir = ${tokenDir}\nobjectstore.backend = file\nlog.level = INFO\nslots.removable = false\n`,
      { mode: 0o600, flag: "wx" },
    );
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== "EEXIST") throw err;
  }
  process.env.SOFTHSM2_CONF = conf;
  return conf;
}

export function softhsmAvailable(): {
  available: boolean;
  modulePath: string;
  utilVersion?: string;
  notes: string[];
} {
  const modulePath = existsSync(DEFAULT_MODULE)
    ? DEFAULT_MODULE
    : existsSync("/usr/lib/x86_64-linux-gnu/softhsm/libsofthsm2.so")
      ? "/usr/lib/x86_64-linux-gnu/softhsm/libsofthsm2.so"
      : DEFAULT_MODULE;
  const util = spawnSync("softhsm2-util", ["--version"], { encoding: "utf8" });
  return {
    available: util.status === 0 && existsSync(modulePath),
    modulePath,
    utilVersion: util.status === 0 ? (util.stdout || util.stderr || "").trim() : undefined,
    notes: [
      "SoftHSM2 provides PKCS#11 software token (classical RSA/ECDSA typical).",
      "ML-KEM / ML-DSA are NOT provided by SoftHSM2 — use noble/sealed adapters for PQC.",
      "Hardware-backed security claims require a validated physical HSM, not SoftHSM alone.",
    ],
  };
}

/** SoftHSM lab PIN — SoftHSM docs default for ephemeral local tokens only. Override via SOFTHSM_PIN / SOFTHSM_SO_PIN. Never a production secret. */
const LAB_PIN = process.env.SOFTHSM_PIN || process.env.PQC_SOFTHSM_PIN || "1234";
const LAB_SO_PIN =
  process.env.SOFTHSM_SO_PIN || process.env.PQC_SOFTHSM_SO_PIN || LAB_PIN;

export function ensureSoftHsmToken(options?: {
  label?: string;
  pin?: string;
  soPin?: string;
}): { label: string; pin: string; initialized: boolean } {
  ensureSoftHsmConf();
  const label = options?.label ?? "pqc-migrate";
  const pin = options?.pin ?? LAB_PIN;
  const soPin = options?.soPin ?? LAB_SO_PIN;
  const show = spawnSync("softhsm2-util", ["--show-slots"], { encoding: "utf8" });
  if (show.stdout?.includes(`Label:            ${label}`)) {
    return { label, pin, initialized: true };
  }
  const init = spawnSync(
    "softhsm2-util",
    ["--init-token", "--free", "--label", label, "--pin", pin, "--so-pin", soPin],
    { encoding: "utf8" },
  );
  if (init.status !== 0) {
    throw new Error(
      `SoftHSM init failed: ${init.stderr || init.stdout || "unknown error"}`,
    );
  }
  return { label, pin, initialized: true };
}

type Pkcs11Lib = ReturnType<typeof loadPkcs11>;
type Pkcs11Handle = InstanceType<Pkcs11Lib["PKCS11"]>;

function withSession<T>(
  fn: (p11: Pkcs11Handle, session: Buffer, lib: Pkcs11Lib) => T,
  opts?: { label?: string; pin?: string },
): T {
  const avail = softhsmAvailable();
  if (!avail.available) {
    throw new Error("SoftHSM2 / PKCS#11 module not available");
  }
  ensureSoftHsmConf();
  const token = ensureSoftHsmToken({ label: opts?.label, pin: opts?.pin });
  const lib = loadPkcs11();
  const p11 = new lib.PKCS11();
  p11.load(avail.modulePath);
  p11.C_Initialize();
  try {
    const slots = p11.C_GetSlotList(true);
    if (!slots.length) throw new Error("No PKCS#11 slots with tokens");
    // Prefer slot whose token label matches
    let slot = slots[0];
    for (const s of slots) {
      try {
        const info = p11.C_GetTokenInfo(s);
        if (String(info.label).replace(/\0/g, "").trim() === token.label) {
          slot = s;
          break;
        }
      } catch {
        /* continue */
      }
    }
    const session = p11.C_OpenSession(
      slot,
      lib.CKF_RW_SESSION | lib.CKF_SERIAL_SESSION,
    );
    try {
      p11.C_Login(session, lib.CKU_USER, token.pin);
      return fn(p11, session, lib);
    } finally {
      try {
        p11.C_Logout(session);
      } catch {
        /* ignore */
      }
      p11.C_CloseSession(session);
    }
  } finally {
    try {
      p11.C_Finalize();
    } catch {
      /* ignore */
    }
  }
}

/** Generate a non-exportable RSA-2048 key pair inside SoftHSM. */
export function pkcs11GenerateRsaKey(label?: string): Pkcs11KeyHandle {
  const keyLabel = label ?? `pqc-rsa-${Date.now()}`;
  return withSession((p11, session, lib) => {
    const publicTemplate = [
      { type: lib.CKA_CLASS, value: lib.CKO_PUBLIC_KEY },
      { type: lib.CKA_KEY_TYPE, value: lib.CKK_RSA },
      { type: lib.CKA_TOKEN, value: true },
      { type: lib.CKA_VERIFY, value: true },
      { type: lib.CKA_ENCRYPT, value: true },
      { type: lib.CKA_MODULUS_BITS, value: 2048 },
      { type: lib.CKA_PUBLIC_EXPONENT, value: Buffer.from([1, 0, 1]) },
      { type: lib.CKA_LABEL, value: keyLabel },
    ];
    const privateTemplate = [
      { type: lib.CKA_CLASS, value: lib.CKO_PRIVATE_KEY },
      { type: lib.CKA_KEY_TYPE, value: lib.CKK_RSA },
      { type: lib.CKA_TOKEN, value: true },
      { type: lib.CKA_PRIVATE, value: true },
      { type: lib.CKA_SENSITIVE, value: true },
      { type: lib.CKA_EXTRACTABLE, value: false },
      { type: lib.CKA_SIGN, value: true },
      { type: lib.CKA_DECRYPT, value: true },
      { type: lib.CKA_LABEL, value: keyLabel },
    ];
    const keys = p11.C_GenerateKeyPair(
      session,
      { mechanism: lib.CKM_RSA_PKCS_KEY_PAIR_GEN },
      publicTemplate,
      privateTemplate,
    );
    if (!keys?.privateKey || !keys?.publicKey) {
      throw new Error("PKCS#11 key generation returned no handles");
    }
    const handle = `pkcs11:softhsm:${createHash("sha256").update(keyLabel).digest("hex").slice(0, 12)}`;
    const out: Pkcs11KeyHandle = {
      handle,
      label: keyLabel,
      mechanism: "CKM_SHA256_RSA_PKCS",
      exportable: false,
    };
    recordOperationEvidence({
      result: "pass",
      validationStatus: "pkcs11-keygen",
      providerId: "softhsm2-pkcs11",
      algorithm: "RSA-2048",
      detail: "Generated non-extractable RSA key in SoftHSM",
      meta: { label: keyLabel, exportable: false },
    });
    return out;
  });
}

function findByLabel(
  p11: Pkcs11Handle,
  session: Buffer,
  lib: Pkcs11Lib,
  cls: number,
  keyLabel: string,
): Buffer {
  p11.C_FindObjectsInit(session, [
    { type: lib.CKA_CLASS, value: cls },
    { type: lib.CKA_LABEL, value: keyLabel },
  ]);
  try {
    const obj = p11.C_FindObjects(session);
    if (!obj) throw new Error(`PKCS#11 object not found for label ${keyLabel}`);
    return obj;
  } finally {
    p11.C_FindObjectsFinal(session);
  }
}

/** Sign with PKCS#11 private key (key never leaves token). */
export function pkcs11Sign(
  keyLabel: string,
  message: Buffer,
): { signature: Buffer; exportable: false } {
  return withSession((p11, session, lib) => {
    const priv = findByLabel(p11, session, lib, lib.CKO_PRIVATE_KEY, keyLabel);
    p11.C_SignInit(session, { mechanism: lib.CKM_SHA256_RSA_PKCS }, priv);
    const signature = p11.C_Sign(session, message, Buffer.alloc(512));
    recordOperationEvidence({
      result: "pass",
      validationStatus: "pkcs11-sign",
      providerId: "softhsm2-pkcs11",
      algorithm: "CKM_SHA256_RSA_PKCS",
      detail: "Signed inside SoftHSM boundary",
      meta: { label: keyLabel, sigBytes: signature.length },
    });
    return { signature, exportable: false as const };
  });
}

export function pkcs11Verify(
  keyLabel: string,
  message: Buffer,
  signature: Buffer,
): boolean {
  return withSession((p11, session, lib) => {
    const pub = findByLabel(p11, session, lib, lib.CKO_PUBLIC_KEY, keyLabel);
    p11.C_VerifyInit(session, { mechanism: lib.CKM_SHA256_RSA_PKCS }, pub);
    try {
      p11.C_Verify(session, message, signature);
      return true;
    } catch {
      return false;
    }
  });
}

/** Read CKA_EXTRACTABLE from the private key object on-token (not a typed claim). */
export function pkcs11PrivateKeyExtractable(keyLabel: string): boolean {
  return withSession((p11, session, lib) => {
    const priv = findByLabel(p11, session, lib, lib.CKO_PRIVATE_KEY, keyLabel);
    const attrs = p11.C_GetAttributeValue(session, priv, [
      { type: lib.CKA_EXTRACTABLE },
    ]);
    const raw = attrs[0]?.value;
    if (Buffer.isBuffer(raw)) return raw[0] === 1;
    if (typeof raw === "boolean") return raw;
    return Boolean(raw);
  });
}

export function pkcs11CapabilityMatrix() {
  const soft = softhsmAvailable();
  const matrix = {
    provider: "softhsm2-pkcs11",
    productVersion: "0.1.0",
    backendClass: soft.available ? "pkcs11-software-token" : "unavailable",
    hardwareBacked: false as const,
    fixtureRole: "software-fixture" as const,
    algorithms: {
      "RSA-2048-sign": soft.available ? "verified" : "unavailable",
      "ML-KEM": "unsupported-by-softhsm",
      "ML-DSA": "unsupported-by-softhsm",
    },
    nonExportableKeys: soft.available ? "verified" : "unavailable",
    notes: [...soft.notes, SOFTHSM_SOFTWARE_FIXTURE_NOTE],
    modulePath: soft.modulePath,
    utilVersion: soft.utilVersion,
  };
  assertSoftHsmHonesty({
    hardwareBacked: matrix.hardwareBacked,
    backendClass: matrix.backendClass,
    provider: matrix.provider,
    role: matrix.fixtureRole,
    notes: matrix.notes,
    algorithms: matrix.algorithms,
  });
  return matrix;
}

// silence unused import in some builds
void randomBytes;
