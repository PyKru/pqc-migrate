/**
 * Load and verify locked PQC KAT fixtures under gates/pqc-correctness/fixtures.
 * Test vectors only — not production secrets. KATs ≠ FIPS validation.
 */
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { ml_kem512, ml_kem768, ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { ml_dsa44, ml_dsa65, ml_dsa87 } from "@noble/post-quantum/ml-dsa.js";
import type { DilithiumId, KemId } from "../providers/types";
import {
  HYBRID_KEM_DOMAIN,
  type HybridCombinerVector,
  verifyHybridCombinerVector,
  naiveConcatDiffers,
} from "./hybrid-vectors";
import { PQC_KAT_FLOOR } from "./kat-floor";

const FIXTURES_DIR = path.resolve(
  process.cwd(),
  "gates/pqc-correctness/fixtures",
);

export interface KatFixtureCase {
  id: string;
  standard: string;
  passed: boolean;
  detail: string;
}

export interface HybridCombinerFixtureFile {
  schema: string;
  domain: string;
  vectors: HybridCombinerVector[];
}

export interface MlKemDeterministicVector {
  id: string;
  standard: string;
  parameterSet: KemId;
  seedHex: string;
  msgRandHex: string;
  publicKeySha256: string;
  secretKeySha256: string;
  cipherTextSha256: string;
  sharedSecretHex: string;
}

export interface MlDsaDeterministicVector {
  id: string;
  standard: string;
  parameterSet: DilithiumId;
  seedHex: string;
  messageUtf8: string;
  extraEntropy: false;
  publicKeySha256: string;
  secretKeySha256: string;
  signatureSha256: string;
}

export interface CrossProviderCell {
  id: string;
  source: string;
  destination: string;
  algorithm: string;
  parameterSet: string;
  requiredInGate: boolean;
  optInExec?: string;
  program?: string;
}

export interface KatManifest {
  schema: string;
  floors: {
    hybridCombinerVectors: number;
    deterministicKemKats: number;
    deterministicDsaKats: number;
    officialStyleKatCases: number;
    requiredCrossProviderGateCells: number;
  };
  files: string[];
  honesty: string[];
}

const KEMS: Record<KemId, typeof ml_kem512> = {
  "ML-KEM-512": ml_kem512,
  "ML-KEM-768": ml_kem768,
  "ML-KEM-1024": ml_kem1024,
};

const SIGS: Record<DilithiumId, typeof ml_dsa44> = {
  "ML-DSA-44": ml_dsa44,
  "ML-DSA-65": ml_dsa65,
  "ML-DSA-87": ml_dsa87,
};

function readJson<T>(name: string): T {
  const raw = readFileSync(path.join(FIXTURES_DIR, name), "utf8");
  return JSON.parse(raw) as T;
}

function fromHex(h: string): Uint8Array {
  return new Uint8Array(Buffer.from(h, "hex"));
}

function hex(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("hex");
}

function digestSha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

export function pqcKatFixturesDir(): string {
  return FIXTURES_DIR;
}

export function loadKatManifest(): KatManifest {
  return readJson<KatManifest>("MANIFEST.json");
}

export function loadLockedHybridCombinerVectors(): HybridCombinerVector[] {
  const file = readJson<HybridCombinerFixtureFile>("hybrid-combiner.kat.json");
  if (file.domain !== HYBRID_KEM_DOMAIN) {
    throw new Error(
      `hybrid fixture domain mismatch: ${file.domain} !== ${HYBRID_KEM_DOMAIN}`,
    );
  }
  return file.vectors;
}

export function loadMlKemDeterministicVectors(): MlKemDeterministicVector[] {
  return readJson<{ vectors: MlKemDeterministicVector[] }>(
    "ml-kem-deterministic.kat.json",
  ).vectors;
}

export function loadMlDsaDeterministicVectors(): MlDsaDeterministicVector[] {
  return readJson<{ vectors: MlDsaDeterministicVector[] }>(
    "ml-dsa-deterministic.kat.json",
  ).vectors;
}

export function loadCrossProviderCells(): CrossProviderCell[] {
  return readJson<{ cells: CrossProviderCell[] }>("cross-provider-cells.json")
    .cells;
}

export function verifyLockedHybridCombinerFixtures(): KatFixtureCase[] {
  return loadLockedHybridCombinerVectors().map((v) => {
    const ok = verifyHybridCombinerVector(v) && naiveConcatDiffers(v);
    return {
      id: `hybrid-combiner-locked-${v.id}`,
      standard: "SP 800-56C / IETF hybrid-KEM spirit",
      passed: ok,
      detail: ok
        ? "locked expectedSharedHex + naive-concat rejection"
        : "locked hybrid vector failed",
    };
  });
}

export function verifyMlKemDeterministicFixtures(): KatFixtureCase[] {
  return loadMlKemDeterministicVectors().map((v) => {
    try {
      const impl = KEMS[v.parameterSet];
      if (!impl) {
        return {
          id: v.id,
          standard: v.standard,
          passed: false,
          detail: `unknown parameter set ${v.parameterSet}`,
        };
      }
      const seed = fromHex(v.seedHex);
      const msgRand = fromHex(v.msgRandHex);
      const { publicKey, secretKey } = impl.keygen(seed);
      const { cipherText, sharedSecret } = impl.encapsulate(publicKey, msgRand);
      const opened = impl.decapsulate(cipherText, secretKey);
      const ok =
        digestSha256(publicKey) === v.publicKeySha256 &&
        digestSha256(secretKey) === v.secretKeySha256 &&
        digestSha256(cipherText) === v.cipherTextSha256 &&
        hex(sharedSecret) === v.sharedSecretHex &&
        hex(opened) === v.sharedSecretHex;
      return {
        id: v.id,
        standard: v.standard,
        passed: ok,
        detail: ok
          ? "deterministic seed KAT matches locked digests"
          : "deterministic KEM KAT digest/shared-secret mismatch",
      };
    } catch (e) {
      return {
        id: v.id,
        standard: v.standard,
        passed: false,
        detail: e instanceof Error ? e.message : String(e),
      };
    }
  });
}

export function verifyMlDsaDeterministicFixtures(): KatFixtureCase[] {
  return loadMlDsaDeterministicVectors().map((v) => {
    try {
      const impl = SIGS[v.parameterSet];
      if (!impl) {
        return {
          id: v.id,
          standard: v.standard,
          passed: false,
          detail: `unknown parameter set ${v.parameterSet}`,
        };
      }
      if (v.extraEntropy !== false) {
        return {
          id: v.id,
          standard: v.standard,
          passed: false,
          detail: "fixture must lock extraEntropy=false",
        };
      }
      const seed = fromHex(v.seedHex);
      const { publicKey, secretKey } = impl.keygen(seed);
      const message = new TextEncoder().encode(v.messageUtf8);
      const signature = impl.sign(message, secretKey, { extraEntropy: false });
      const verified = impl.verify(signature, message, publicKey);
      const ok =
        verified &&
        digestSha256(publicKey) === v.publicKeySha256 &&
        digestSha256(secretKey) === v.secretKeySha256 &&
        digestSha256(signature) === v.signatureSha256;
      return {
        id: v.id,
        standard: v.standard,
        passed: ok,
        detail: ok
          ? "deterministic ML-DSA KAT matches locked digests"
          : "deterministic DSA KAT digest/verify mismatch",
      };
    } catch (e) {
      return {
        id: v.id,
        standard: v.standard,
        passed: false,
        detail: e instanceof Error ? e.message : String(e),
      };
    }
  });
}

export function assertKatFixtureFloors(cases: KatFixtureCase[]): {
  passed: boolean;
  detail: string;
} {
  const manifest = loadKatManifest();
  const hybrid = cases.filter((c) => c.id.startsWith("hybrid-combiner-locked-"));
  const kem = cases.filter((c) => c.id.includes("ML-KEM") && c.id.includes("deterministic"));
  const dsa = cases.filter((c) => c.id.includes("ML-DSA") && c.id.includes("deterministic"));
  const requiredCells = loadCrossProviderCells().filter((c) => c.requiredInGate);

  const checks = [
    hybrid.length >= PQC_KAT_FLOOR.hybridCombinerVectors,
    kem.length >= PQC_KAT_FLOOR.deterministicKemKats,
    dsa.length >= PQC_KAT_FLOOR.deterministicDsaKats,
    cases.length >= PQC_KAT_FLOOR.officialStyleKatCases,
    requiredCells.length >= PQC_KAT_FLOOR.requiredCrossProviderGateCells,
    manifest.floors.officialStyleKatCases >= PQC_KAT_FLOOR.officialStyleKatCases,
  ];

  return {
    passed: checks.every(Boolean),
    detail: `cases=${cases.length} hybrid=${hybrid.length} kem=${kem.length} dsa=${dsa.length} gateCells=${requiredCells.length}`,
  };
}
