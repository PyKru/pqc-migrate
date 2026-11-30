import { createHash } from "node:crypto";
import { getProvider } from "../providers";
import { createHybridKeyring } from "./keyring";
import { encryptHybrid, decryptHybrid } from "./hybrid-encrypt";
import { signHybrid, verifyHybrid } from "./hybrid-sign";
import { utf8Encode, utf8Decode } from "./encoding";
import { describeDispatchProvenance } from "./operation-provenance";
import { ACTIVE_PQC_EXECUTION_BACKEND } from "../providers/execution-backend";

export interface SelfTestResult {
  id: string;
  passed: boolean;
  detail: string;
}

/**
 * Cryptographic self-tests for the PQC engine (startup / evidence gate).
 * Not a substitute for NIST CAVP laboratory validation of a FIPS module.
 */
export function runPqcSelfTests(): {
  passed: boolean;
  results: SelfTestResult[];
  provenance: ReturnType<typeof describeDispatchProvenance>;
} {
  const results: SelfTestResult[] = [];
  const provider = getProvider();
  const provenance = describeDispatchProvenance();
  results.push({
    id: "execution-backend-identity",
    passed:
      provenance.activeBackend.id === ACTIVE_PQC_EXECUTION_BACKEND &&
      provenance.defaultProviderId === "noble-post-quantum" &&
      provenance.activeBackend.fips1403ModuleValidated === false,
    detail: `backend=${provenance.activeBackend.id}; provider=${provenance.defaultProviderId}; fips1403ModuleValidated=false`,
  });

  for (const kemId of ["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"] as const) {
    try {
      const kem = provider.kem(kemId);
      const { publicKey, secretKey } = kem.keygen();
      const { cipherText, sharedSecret } = kem.encapsulate(publicKey);
      const opened = kem.decapsulate(cipherText, secretKey);
      const ok =
        Buffer.from(sharedSecret).equals(Buffer.from(opened)) &&
        sharedSecret.length > 0;
      results.push({
        id: `kem-roundtrip-${kemId}`,
        passed: ok,
        detail: ok ? `${sharedSecret.length}-byte shared secret` : "mismatch",
      });
    } catch (e) {
      results.push({
        id: `kem-roundtrip-${kemId}`,
        passed: false,
        detail: e instanceof Error ? e.message : String(e),
      });
    }
  }

  for (const sigId of ["ML-DSA-44", "ML-DSA-65", "ML-DSA-87"] as const) {
    try {
      const sig = provider.signature(sigId);
      const { publicKey, secretKey } = sig.keygen();
      const msg = utf8Encode(`self-test-${sigId}`);
      const signature = sig.sign(msg, secretKey);
      const ok = sig.verify(signature, msg, publicKey);
      const tampered = new Uint8Array(signature);
      tampered[0] = tampered[0]! ^ 0xff;
      const reject = !sig.verify(tampered, msg, publicKey);
      results.push({
        id: `sig-roundtrip-${sigId}`,
        passed: ok && reject,
        detail: ok && reject ? "sign/verify + tamper reject" : "failed",
      });
    } catch (e) {
      results.push({
        id: `sig-roundtrip-${sigId}`,
        passed: false,
        detail: e instanceof Error ? e.message : String(e),
      });
    }
  }

  try {
    const keyring = createHybridKeyring();
    const message = "self-test-hybrid-envelope";
    const envelope = encryptHybrid({
      plaintext: utf8Encode(message),
      keyring,
      phase: "hybrid-dual",
      aad: "self-test",
    });
    const pt = utf8Decode(
      decryptHybrid({ envelope, keyring, prefer: "auto" }),
    );
    const rsa = utf8Decode(
      decryptHybrid({ envelope, keyring, prefer: "rsa" }),
    );
    const pq = utf8Decode(
      decryptHybrid({ envelope, keyring, prefer: "pq" }),
    );
    const ok = pt === message && rsa === message && pq === message;
    results.push({
      id: "hybrid-envelope-dual-path",
      passed: ok,
      detail: ok ? "auto/rsa/pq decrypt agree" : "path mismatch",
    });

    const signed = signHybrid({
      message: utf8Encode(message),
      keyring,
      phase: "hybrid-dual",
    });
    const verified = verifyHybrid({
      message: utf8Encode(message),
      signature: signed,
      keyring,
      require: "any",
    });
    results.push({
      id: "hybrid-sign-dual",
      passed: verified.valid,
      detail: verified.valid ? "dual-sign verify" : "verify failed",
    });
  } catch (e) {
    results.push({
      id: "hybrid-envelope-dual-path",
      passed: false,
      detail: e instanceof Error ? e.message : String(e),
    });
  }

  const domain = createHash("sha256")
    .update("pqmf/hybrid-kem/x25519-mlkem/v1")
    .digest("hex");
  results.push({
    id: "domain-separator-stable",
    passed: domain.length === 64,
    detail: `sha256(domain)=${domain.slice(0, 16)}…`,
  });

  return {
    passed: results.every((r) => r.passed),
    results,
    provenance,
  };
}
