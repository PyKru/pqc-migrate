import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { X509Certificate } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  discoveryInventoryToCbom,
  extractSignatureAlgorithm,
  partitionSourceText,
  runDiscovery,
} from "../../../discovery";
import { validateCbomDocument } from "../../../core/interop/cbom/validate";

describe("P0 ADV-DISC-001/002 CBOM + certificate signature", () => {
  it("records signature algorithm independently from public key", async () => {
    const lab = path.resolve("examples/discovery-lab");
    const inv = await runDiscovery({
      filesystemRoots: [lab],
      includeCollectors: ["certificates"],
    });
    const certs = inv.assets.filter((a) => a.assetType === "certificate");
    expect(certs.length).toBeGreaterThanOrEqual(1);
    for (const c of certs) {
      expect(c.algorithm).toBeTruthy();
      expect(c.signatureAlgorithm).toBeTruthy();
      expect(c.signatureAlgorithm).not.toBe(c.algorithm);
      expect(c.signatureAlgorithm!.toLowerCase()).not.toBe("rsa");
    }
  });

  it("never places public-key algorithm into signature relatedCryptographicAssets", async () => {
    const lab = path.resolve("examples/discovery-lab");
    const inv = await runDiscovery({
      filesystemRoots: [lab],
      includeCollectors: ["certificates"],
    });
    const cbom = discoveryInventoryToCbom(inv);
    expect(validateCbomDocument(cbom).ok).toBe(true);
    for (const cert of cbom.components) {
      if (cert.cryptoProperties?.assetType !== "certificate") continue;
      const cp = cert.cryptoProperties.certificateProperties;
      const sigRef =
        cp?.relatedCryptographicAssets?.find(
          (a) => a.type === "signatureAlgorithm" && a.ref,
        )?.ref ?? cp?.signatureAlgorithmRef;
      const pk = cert.properties?.find(
        (p) => p.name === "pqcmigrate:publicKeyAlgorithm",
      )?.value;
      const sigName = cert.properties?.find(
        (p) => p.name === "pqcmigrate:certificateSignatureAlgorithm",
      )?.value;
      expect(sigRef).toBeTruthy();
      expect(pk).toBeTruthy();
      expect(sigName).toBeTruthy();
      // ADV-DISC-008: signature ref is a bom-ref to an algorithm component
      expect(sigRef).toMatch(/^pqcmigrate:alg:/);
      const algComp = cbom.components.find((c) => c["bom-ref"] === sigRef);
      expect(algComp).toBeTruthy();
      expect(algComp!.cryptoProperties?.assetType).toBe("algorithm");
      expect(algComp!.name).toBe(sigName);
      expect(sigName).not.toBe(pk);
      expect(sigName!.toLowerCase()).not.toBe("rsa");
      expect(sigName).not.toMatch(/^EC-/);
      expect(sigRef).not.toBe(pk);
    }
  });

  it("extractSignatureAlgorithm reads DER independently", () => {
    const crt = readFileSync(
      path.resolve("examples/discovery-lab/certs/rsa2048.crt"),
    );
    const x = new X509Certificate(crt);
    const sig = extractSignatureAlgorithm(x.raw);
    expect(sig.toLowerCase()).toMatch(/sha|rsa|ecdsa|ed25519/);
    expect(sig).not.toBe("RSA");
  });
});

describe("P0 ADV-DISC-003 source comment demotion", () => {
  it("partitions comments away from code", () => {
    const py = partitionSourceText(
      "# ECDSA P-256 only\ndef x():\n  pass\n",
      ".py",
    );
    expect(py.comments).toMatch(/ECDSA/);
    expect(py.code).not.toMatch(/ECDSA/);
  });

  it("does not assign high priority to comment-only ECDSA", async () => {
    const root = mkdtempSync(path.join(tmpdir(), "p0-src-"));
    mkdirSync(path.join(root, "src"));
    writeFileSync(
      path.join(root, "src", "note.py"),
      "# ECDSA P-256 mentioned only\ndef noop():\n    return 1\n",
    );
    writeFileSync(
      path.join(root, "src", "active.ts"),
      'import { createSign } from "node:crypto";\nexport const s = () => createSign("RSA-SHA256");\n',
    );
    const inv = await runDiscovery({
      filesystemRoots: [root],
      includeCollectors: ["source-code"],
    });
    const comment = inv.assets.find(
      (a) =>
        a.detectionCategory === "COMMENT_MATCH" && a.algorithm === "ECDSA",
    );
    const active = inv.assets.find(
      (a) =>
        a.algorithm === "RSA" && a.detectionCategory === "API_CALL_DETECTED",
    );
    expect(comment).toBeTruthy();
    expect(comment!.migrationPriority).toBeLessThanOrEqual(10);
    expect(comment!.observationKind).toBe("UNKNOWN");
    expect(active).toBeTruthy();
    expect(active!.migrationPriority).toBeGreaterThan(
      comment!.migrationPriority,
    );
  });
});
