/**
 * CRI-COLLECT-04 / 04A Phase E — mutation tests with defective doubles.
 *
 * Production collectors are never modified for these cases. Each injected
 * defect must cause the relevant conformance check to fail.
 */
import { randomUUID } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildDiscoveryScope } from "../../../../capabilities/discovery/scope";
import { fingerprintBytes } from "../../../../capabilities/discovery/identity";
import {
  MUTANT_DEFECTS,
  adapterFor,
  c6LeakCanary,
  checkC1Determinism,
  checkC2Provenance,
  checkC3EvidenceIntegrity,
  checkC4EvidenceState,
  checkC5Confidence,
  checkC6SecretSafety,
  checkC7ResourceSafety,
  checkC8Idempotency,
  checkC9FailurePartial,
  mutantCollect,
  requireAdapter,
} from "../../../../discovery/conformance";
import type { CollectorContext } from "../../../../discovery/conformance/types";

function ctx(): CollectorContext {
  const root = mkdtempSync(path.join(tmpdir(), "cri-collect-04-mutant-"));
  const scope = buildDiscoveryScope({
    filesystemRoots: [root],
    includeCollectors: ["certificates"],
    maxFileBytes: 2_000_000,
  });
  return {
    scope,
    runId: randomUUID(),
    nowIso: "2026-12-03T00:00:00.000Z",
  };
}

describe("CRI-COLLECT-04 mutation doubles", () => {
  it("covers all required defect classes", () => {
    expect(MUTANT_DEFECTS.sort()).toEqual(
      [
        "budget_bypass",
        "confidence_inflation",
        "duplicates",
        "fingerprint_mismatch",
        "incomplete_as_complete",
        "key_leak",
        "provenance_swap",
        "state_promotion",
        "unstable_ids",
      ].sort(),
    );
  });

  it("baseline double passes certificates C2/C5/C6", () => {
    const adapter = requireAdapter("certificates");
    const result = mutantCollect("none", ctx());
    expect(checkC2Provenance(adapter, result).ok).toBe(true);
    expect(checkC5Confidence(adapter, result).ok).toBe(true);
    expect(checkC6SecretSafety(adapter, result).ok).toBe(true);
  });

  it("fails on provenance_swap", () => {
    const adapter = requireAdapter("certificates");
    const result = mutantCollect("provenance_swap", ctx());
    expect(checkC2Provenance(adapter, result).ok).toBe(false);
  });

  it("fails on confidence_inflation", () => {
    const adapter = requireAdapter("certificates");
    const result = mutantCollect("confidence_inflation", ctx());
    expect(checkC5Confidence(adapter, result).ok).toBe(false);
  });

  it("fails on state_promotion (tls-config → DIRECTLY_OBSERVED)", () => {
    const adapter = requireAdapter("tls-config");
    const result = mutantCollect("state_promotion", ctx());
    expect(checkC4EvidenceState(adapter, result).ok).toBe(false);
  });

  it("fails on unstable_ids across two collects", () => {
    const adapter = requireAdapter("certificates");
    const a = mutantCollect("unstable_ids", ctx());
    const b = mutantCollect("unstable_ids", ctx());
    expect(checkC1Determinism(adapter, a, b).ok).toBe(false);
  });

  it("fails on fingerprint_mismatch vs independent file-bytes oracle", () => {
    const adapter = requireAdapter("certificates");
    const c = ctx();
    const fixtureFile = path.join(c.scope.filesystemRoots[0]!, "mutant.crt");
    writeFileSync(fixtureFile, "mutant-bytes");
    const result = mutantCollect("fingerprint_mismatch", c);
    // Force sourceReference to the fixture path so C3 can bind.
    result.observations[0]!.asset.evidence[0]!.sourceReference = fixtureFile;
    const finding = checkC3EvidenceIntegrity(adapter, result, {
      fingerprintSources: [
        {
          sourceReferenceSubstring: "mutant.crt",
          absolutePath: fixtureFile,
        },
      ],
    });
    expect(finding.ok).toBe(false);
    // Sanity: independent oracle equals mutant-bytes digest, not wrong-bytes.
    expect(fingerprintBytes("mutant-bytes")).not.toBe(
      fingerprintBytes("wrong-bytes"),
    );
  });

  it("fails fingerprint_mismatch on passive-network C3 (forged 64-hex ≠ fixture digest)", () => {
    const adapter = requireAdapter("passive-network");
    expect(adapter.profile.fingerprintMode).toBe("telemetry-artifact-hash");
    const c = ctx();
    const fixtureFile = path.join(c.scope.filesystemRoots[0]!, "ssl.jsonl");
    const fixtureBytes = '{"ts":1,"version":"TLSv12","cipher":"TLS_AES_128_GCM_SHA256"}\n';
    writeFileSync(fixtureFile, fixtureBytes);
    const forged = fingerprintBytes("totally-wrong-bytes");
    expect(forged).toMatch(/^[0-9a-f]{64}$/);
    expect(forged).not.toBe(fingerprintBytes(Buffer.from(fixtureBytes)));

    // Shape a passive observation with valid 64-hex that does NOT bind fixture bytes.
    const result = mutantCollect("none", c);
    const obs = result.observations[0]!;
    obs.asset.observationKind = "PARSED_FROM_TELEMETRY";
    const ev = obs.asset.evidence[0]!;
    ev.collectorId = "passive-network";
    ev.observationKind = "PARSED_FROM_TELEMETRY";
    ev.method = "zeek:tls-handshake";
    ev.sourceReference = fixtureFile;
    ev.contentFingerprint = forged;
    ev.confidenceBand = "telemetry-established";
    ev.confidence = 0.85;
    delete ev.sharedProvenance;
    delete ev.collectionSourceKind;
    result.collectorId = "passive-network";

    const finding = checkC3EvidenceIntegrity(adapter, result, {
      fingerprintSources: [
        {
          sourceReferenceSubstring: "ssl.jsonl",
          absolutePath: fixtureFile,
        },
      ],
    });
    expect(finding.ok).toBe(false);
    expect(finding.detail).toMatch(/independent digest/i);
  });

  it("fails C3 when kubernetes-tls emits no evidence (no dormant exemption)", () => {
    const adapter = requireAdapter("kubernetes-tls");
    expect(
      adapter.exemptions.some((e) => e.checkId === "C3_evidence_integrity"),
    ).toBe(false);
    const empty = {
      collectorId: "kubernetes-tls",
      observations: [],
      failures: [],
    };
    const finding = checkC3EvidenceIntegrity(adapter, empty, {
      fingerprintSources: [
        {
          sourceReferenceSubstring: "example-tls.secret.yaml",
          absolutePath: path.join(tmpdir(), "missing-secret.yaml"),
        },
      ],
    });
    expect(finding.ok).toBe(false);
    expect(finding.exempted).not.toBe(true);
    expect(finding.detail).toMatch(/no evidence/i);
  });

  it("fails on key_leak", () => {
    const adapter = requireAdapter("certificates");
    const result = mutantCollect("key_leak", ctx());
    expect(checkC6SecretSafety(adapter, result).ok).toBe(false);
  });

  it("fails C6 canaries on metadata/failures/logs/exceptions/serialized reports", () => {
    const adapter = requireAdapter("certificates");
    const surfaces = [
      "metadata",
      "failure_message",
      "classification_reason",
      "serialized_report",
      "exception_text",
    ] as const;
    for (const surface of surfaces) {
      const { result, extras } = c6LeakCanary(surface, ctx());
      const finding = checkC6SecretSafety(adapter, result, extras);
      expect(finding.ok, surface).toBe(false);
      expect(finding.detail, surface).toMatch(/private key PEM/i);
    }
  });

  it("fails on incomplete_as_complete", () => {
    const adapter = requireAdapter("certificates");
    const result = mutantCollect("incomplete_as_complete", ctx());
    expect(checkC9FailurePartial(adapter, result).ok).toBe(false);
  });

  it("fails on duplicates", () => {
    const adapter = requireAdapter("certificates");
    const a = mutantCollect("duplicates", ctx());
    const b = mutantCollect("none", ctx());
    expect(checkC8Idempotency(adapter, a, b).ok).toBe(false);
  });

  it("fails on budget_bypass (oversized parse with no bound signal)", () => {
    const adapter = requireAdapter("certificates");
    const result = mutantCollect("budget_bypass", ctx());
    // C7: observations present, no FILE_TOO_LARGE / partial → fail
    const finding = checkC7ResourceSafety(adapter, result);
    expect(finding.ok).toBe(false);
  });

  it("fails C7 on silent zero-observation oversized result", () => {
    const adapter = requireAdapter("certificates");
    const silent = {
      collectorId: "certificates",
      observations: [],
      failures: [],
    };
    expect(checkC7ResourceSafety(adapter, silent).ok).toBe(false);
  });

  it("does not replace production adapter registry with mutants", () => {
    expect(adapterFor("certificates")?.mode).toBe("offline-live");
    expect(adapterFor("tls-endpoint")?.mode).toBe("shape-double");
  });
});
