import { describe, expect, it } from "vitest";
import { createHybridKeyring, utf8Encode } from "../../core/crypto";
import {
  migrateLegacyBlob,
  sealLegacyRsaDemo,
} from "../../migration/execution";

describe("legacy RSA re-wrap", () => {
  it("simulates and executes re-wrap without destroying the legacy blob", () => {
    const keyring = createHybridKeyring();
    const message = "Legacy RSA-2048 payroll blob that must survive the cutover";
    const legacy = sealLegacyRsaDemo(utf8Encode(message), keyring);

    const simulated = migrateLegacyBlob({
      legacy,
      keyring,
      targetPhase: "hybrid-dual",
      authorize: false,
      dryRun: true,
    });
    expect(simulated.job.status).toBe("simulated");
    expect(simulated.plaintext).toBe(message);
    expect(simulated.envelope).toBeUndefined();

    const executed = migrateLegacyBlob({
      legacy,
      keyring,
      targetPhase: "hybrid-dual",
      authorize: true,
      dryRun: false,
    });
    expect(executed.job.status).toBe("completed");
    expect(executed.plaintext).toBe(message);
    expect(executed.envelope?.rsaWrappedDek).toBeTruthy();
    expect(executed.envelope?.pqCiphertext).toBeTruthy();
  });
});
