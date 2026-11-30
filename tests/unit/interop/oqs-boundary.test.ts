import { describe, expect, it } from "vitest";
import { discoverOqsCapabilities } from "../../../core/interop/adapters/oqs";
import {
  classifyAlgorithmIdentifier,
  describeAlgorithmIdentifier,
  isDispatchAllowedAlgorithm,
} from "../../../core/interop/algorithm-classification";
import {
  ACTIVE_PQC_EXECUTION_BACKEND,
  getActivePqcExecutionBackend,
  isActiveOrLegacyNobleBackendId,
  LEGACY_PQC_BACKEND_ALIAS,
} from "../../../core/providers/execution-backend";
import { getProvider, listProviders } from "../../../core/providers/noble-provider";
import { probeOpenSsl } from "../../../core/providers/openssl-provider";
import {
  describeDispatchProvenance,
  runWithOperationProvenance,
} from "../../../core/crypto/operation-provenance";
import { runPqcSelfTests } from "../../../core/crypto/self-tests";

describe("OQS capability vs execution boundary", () => {
  it("keeps noble active when OQS is absent", () => {
    const report = discoverOqsCapabilities({
      openSslPq: {
        present: false,
        providerName: null,
        modulePath: null,
        notes: ["injected absent"],
      },
      interopCell: {
        id: "openssl-pq-interop",
        status: "skipped",
        detail: "injected",
        nobleKemOk: true,
        openSslPqPresent: false,
      },
    });
    expect(report.claims.status).toBe("absent");
    expect(report.activeExecutionBackendId).toBe(ACTIVE_PQC_EXECUTION_BACKEND);
    expect(getProvider().id).toBe("noble-post-quantum");
    expect(getActivePqcExecutionBackend().id).toBe("noble-post-quantum");
  });

  it("keeps noble active when OQS is detected", () => {
    const before = getProvider().id;
    const report = discoverOqsCapabilities({
      openSslPq: {
        present: true,
        providerName: "oqsprovider",
        modulePath: "/tmp/fake-oqs.so",
        notes: ["injected detected"],
      },
      interopCell: {
        id: "openssl-pq-interop",
        status: "detected",
        detail: "injected detected",
        nobleKemOk: true,
        openSslPqPresent: true,
      },
    });
    expect(report.claims.status).toBe("detected");
    expect(report.claims.oqsIsExecutionBackend).toBe(false);
    expect(report.activeExecutionBackendId).toBe("noble-post-quantum");
    expect(report.dispatchUnaffectedByThisProbe).toBe(true);
    expect(getProvider().id).toBe(before);
    expect(getProvider().id).toBe("noble-post-quantum");
  });

  it("rejects experimental / historical algorithms for automatic dispatch", () => {
    expect(isDispatchAllowedAlgorithm("Kyber768")).toBe(false);
    expect(classifyAlgorithmIdentifier("Kyber768")).toBe(
      "historical-deprecated",
    );
    expect(classifyAlgorithmIdentifier("sntrup761")).toBe("experimental");
    expect(classifyAlgorithmIdentifier("not-a-real-alg")).toBe("unsupported");
    expect(isDispatchAllowedAlgorithm("ML-KEM-768")).toBe(true);

    const rejected = runWithOperationProvenance({
      algorithm: "Kyber768",
      operation: "kem-keygen",
      run: () => {
        throw new Error("should not run");
      },
    });
    expect(rejected.outcome).toBe("rejected");
    expect(rejected.backend).toBe("noble-post-quantum");
    expect(rejected.fips1403ModuleValidated).toBe(false);
  });

  it("OQS probe failure / throw path does not change providers", () => {
    const idsBefore = listProviders()
      .map((p) => p.id)
      .sort()
      .join(",");
    // Probe with broken injected cell still returns noble as active
    const report = discoverOqsCapabilities({
      openSslPq: {
        present: false,
        providerName: null,
        modulePath: null,
        notes: ["failure simulation"],
      },
      interopCell: {
        id: "openssl-pq-interop",
        status: "fail",
        detail: "injected fail",
        nobleKemOk: false,
        openSslPqPresent: false,
      },
    });
    expect(report.activeExecutionBackendId).toBe("noble-post-quantum");
    const idsAfter = listProviders()
      .map((p) => p.id)
      .sort()
      .join(",");
    expect(idsAfter).toBe(idsBefore);
  });

  it("unsupported algorithms are explicit; FIPS remains unclaimed", () => {
    const u = describeAlgorithmIdentifier("FancyPqc-999");
    expect(u.classification).toBe("unsupported");
    const backend = getActivePqcExecutionBackend();
    expect(backend.fips1403ModuleValidated).toBe(false);
    expect(isActiveOrLegacyNobleBackendId(LEGACY_PQC_BACKEND_ALIAS)).toBe(true);

    const probe = probeOpenSsl();
    expect(probe.pqcBackend).toBe("noble-post-quantum");
    expect(probe.pqcBackendLegacyAlias).toBe("noble-fips-algorithms");
    expect(probe.fips1403ModuleValidated).toBe(false);

    const oqs = discoverOqsCapabilities();
    expect(oqs.claims.fipsCertified).toBe(false);
    expect(oqs.claims.fips1403ModuleValidated).toBe(false);
  });

  it("reported backend matches backend that executes self-tests", () => {
    const self = runPqcSelfTests();
    expect(self.passed).toBe(true);
    expect(self.provenance.activeBackend.id).toBe("noble-post-quantum");
    expect(self.provenance.defaultProviderId).toBe("noble-post-quantum");

    const prov = runWithOperationProvenance({
      algorithm: "ML-KEM-768",
      operation: "kem-encapsulate",
      run: () => {
        const kem = getProvider().kem("ML-KEM-768");
        const { publicKey, secretKey } = kem.keygen();
        const { cipherText, sharedSecret } = kem.encapsulate(publicKey);
        const opened = kem.decapsulate(cipherText, secretKey);
        if (!Buffer.from(opened).equals(Buffer.from(sharedSecret))) {
          throw new Error("mismatch");
        }
      },
    });
    expect(prov.outcome).toBe("ok");
    expect(prov.backend).toBe("noble-post-quantum");
    expect(prov.backend).not.toBe("external-oqs-provider");
    expect(describeDispatchProvenance().activeBackend.id).toBe(prov.backend);
  });
});
