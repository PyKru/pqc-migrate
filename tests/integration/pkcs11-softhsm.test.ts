import { describe, expect, it } from "vitest";
import {
  softhsmAvailable,
  ensureSoftHsmToken,
  pkcs11GenerateRsaKey,
  pkcs11Sign,
  pkcs11Verify,
  pkcs11PrivateKeyExtractable,
  pkcs11CapabilityMatrix,
} from "../../core/providers/pkcs11-softhsm";

describe("v0.1.0 real SoftHSM PKCS#11 integration", () => {
  it("exposes honest capability matrix (no ML-KEM claim on SoftHSM)", () => {
    const matrix = pkcs11CapabilityMatrix();
    expect(matrix.provider).toBe("softhsm2-pkcs11");
    expect(matrix.productVersion).toBe("0.1.0");
    expect(matrix.hardwareBacked).toBe(false);
    expect(matrix.algorithms["ML-KEM"]).toBe("unsupported-by-softhsm");
    expect(matrix.algorithms["ML-DSA"]).toBe("unsupported-by-softhsm");
  });

  it("generates non-exportable RSA key and signs/verifies inside SoftHSM", () => {
    const avail = softhsmAvailable();
    if (!avail.available) {
      if (process.env.PQC_REQUIRE_SOFTHSM === "1") {
        throw new Error(
          `SoftHSM required in this environment but unavailable (module=${avail.modulePath})`,
        );
      }
      // Keep suite honest in environments without SoftHSM
      expect(avail.notes.length).toBeGreaterThan(0);
      return;
    }
    ensureSoftHsmToken({ label: "pqc-migrate" });
    const key = pkcs11GenerateRsaKey(`e2e-${Date.now()}`);
    expect(key.exportable).toBe(false);
    expect(pkcs11PrivateKeyExtractable(key.label)).toBe(false);
    expect(key.handle.startsWith("pkcs11:softhsm:")).toBe(true);
    const message = Buffer.from("pqc-migrate-softhsm-v010");
    const { signature, exportable } = pkcs11Sign(key.label, message);
    expect(exportable).toBe(false);
    expect(signature.length).toBeGreaterThan(0);
    expect(pkcs11Verify(key.label, message, signature)).toBe(true);
    expect(pkcs11Verify(key.label, Buffer.from("tampered"), signature)).toBe(
      false,
    );
    expect(pkcs11CapabilityMatrix().algorithms["RSA-2048-sign"]).toBe(
      "verified",
    );
  });
});
