/**
 * CRI-COLLECT-04 — C1–C9 conformance checks.
 *
 * Expectations come from normative contracts + independently computed digests.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { provenanceImpliesCertification } from "../../shared/domain/evidence";
import { fingerprintBytes } from "../../capabilities/discovery/identity";
import { matrixCell } from "./matrix";
import type {
  AdapterFixture,
  CheckFinding,
  CollectorConformanceAdapter,
  CollectorResult,
  ConformanceCheckId,
  DiscoveryObservation,
} from "./types";

const PRIVATE_KEY_RE = /-----BEGIN ([A-Z0-9]+ )?PRIVATE KEY-----/;
const HEX64_RE = /^[0-9a-f]{64}$/;

/** CRI-DISCOVERY-PKCS12-01 Phase B gate §8 binary/base64 canaries. */
export {
  CANARY_P12_PASSWORD_DO_NOT_EMIT,
  CANARY_P12_KEY_DER_DO_NOT_EMIT,
  P12_KEY_CANARY_B64,
  P12_KEY_CANARY_HEX,
} from "./adapters/pkcs12-fixtures";
import {
  CANARY_P12_PASSWORD_DO_NOT_EMIT,
  CANARY_P12_KEY_DER_DO_NOT_EMIT,
  P12_KEY_CANARY_B64,
  P12_KEY_CANARY_HEX,
} from "./adapters/pkcs12-fixtures";
/** CRI-DISCOVERY-JWKS-01 Phase B private-field canaries. */
export {
  CANARY_JWKS_D_DO_NOT_EMIT,
  CANARY_JWKS_K_DO_NOT_EMIT,
} from "./adapters/jwks-fixtures";
import {
  CANARY_JWKS_D_DO_NOT_EMIT,
  CANARY_JWKS_K_DO_NOT_EMIT,
} from "./adapters/jwks-fixtures";

function finding(
  checkId: ConformanceCheckId,
  collectorId: string,
  ok: boolean,
  detail: string,
  exempted = false,
): CheckFinding {
  return { checkId, collectorId, ok, detail, exempted };
}

function isExempt(
  adapter: CollectorConformanceAdapter,
  checkId: ConformanceCheckId,
): { exempt: boolean; reason?: string } {
  const hit = adapter.exemptions.find((e) => e.checkId === checkId);
  if (!hit) return { exempt: false };
  return { exempt: true, reason: hit.reason };
}

function applicabilityBlocks(
  adapter: CollectorConformanceAdapter,
  checkId: ConformanceCheckId,
): CheckFinding | null {
  const cell = matrixCell(checkId, adapter.collectorId);
  if (cell === "unsupported") {
    const ex = isExempt(adapter, checkId);
    if (!ex.exempt) {
      return finding(
        checkId,
        adapter.collectorId,
        false,
        `matrix marks unsupported but no explicit exemption recorded`,
      );
    }
    return finding(
      checkId,
      adapter.collectorId,
      true,
      `EXEMPT (unsupported): ${ex.reason}`,
      true,
    );
  }
  return null;
}

function allEvidence(observations: DiscoveryObservation[]) {
  return observations.flatMap((o) => o.asset.evidence ?? []);
}

export function checkC1Determinism(
  adapter: CollectorConformanceAdapter,
  a: CollectorResult,
  b: CollectorResult,
): CheckFinding {
  const blocked = applicabilityBlocks(adapter, "C1_determinism");
  if (blocked) return blocked;
  const ex = isExempt(adapter, "C1_determinism");
  if (ex.exempt) {
    return finding(
      "C1_determinism",
      adapter.collectorId,
      true,
      `EXEMPT: ${ex.reason}`,
      true,
    );
  }
  const idsA = a.observations.map((o) => o.observationId).sort();
  const idsB = b.observations.map((o) => o.observationId).sort();
  const ok = idsA.length > 0 && idsA.join(",") === idsB.join(",");
  return finding(
    "C1_determinism",
    adapter.collectorId,
    ok,
    ok
      ? `stable observationIds (n=${idsA.length})`
      : `observationIds differ or empty: A=${idsA.join("|")} B=${idsB.join("|")}`,
  );
}

export function checkC2Provenance(
  adapter: CollectorConformanceAdapter,
  result: CollectorResult,
): CheckFinding {
  const blocked = applicabilityBlocks(adapter, "C2_provenance");
  if (blocked) return blocked;
  const ex = isExempt(adapter, "C2_provenance");
  if (ex.exempt) {
    return finding(
      "C2_provenance",
      adapter.collectorId,
      true,
      `EXEMPT: ${ex.reason}`,
      true,
    );
  }
  if (!adapter.profile.requiresSharedProvenance) {
    return finding(
      "C2_provenance",
      adapter.collectorId,
      false,
      "requiresSharedProvenance=false but matrix cell is not unsupported — fix adapter/matrix",
    );
  }
  const evidence = allEvidence(result.observations);
  if (evidence.length === 0) {
    return finding(
      "C2_provenance",
      adapter.collectorId,
      false,
      "no evidence rows to evaluate provenance",
    );
  }
  for (const ev of evidence) {
    if (adapter.profile.expectedCollectionSourceKind) {
      if (ev.collectionSourceKind !== adapter.profile.expectedCollectionSourceKind) {
        return finding(
          "C2_provenance",
          adapter.collectorId,
          false,
          `collectionSourceKind=${ev.collectionSourceKind} expected=${adapter.profile.expectedCollectionSourceKind}`,
        );
      }
    }
    if (!ev.sharedProvenance) {
      return finding(
        "C2_provenance",
        adapter.collectorId,
        false,
        "missing sharedProvenance on contracted collector",
      );
    }
    const prov = ev.sharedProvenance;
    if (ev.collectionSourceKind && prov.sourceKind === (ev.collectionSourceKind as string)) {
      return finding(
        "C2_provenance",
        adapter.collectorId,
        false,
        "provenance.sourceKind illegally equals collectionSourceKind",
      );
    }
    if (provenanceImpliesCertification(prov) !== false) {
      return finding(
        "C2_provenance",
        adapter.collectorId,
        false,
        "provenanceImpliesCertification must be false",
      );
    }
    if (prov.evidence.trustClass !== "locally_reproducible") {
      return finding(
        "C2_provenance",
        adapter.collectorId,
        false,
        `unexpected trustClass=${prov.evidence.trustClass}`,
      );
    }
  }
  return finding(
    "C2_provenance",
    adapter.collectorId,
    true,
    `sharedProvenance ok on ${evidence.length} evidence row(s)`,
  );
}

export function checkC3EvidenceIntegrity(
  adapter: CollectorConformanceAdapter,
  result: CollectorResult,
  fixture: AdapterFixture,
): CheckFinding {
  const blocked = applicabilityBlocks(adapter, "C3_evidence_integrity");
  if (blocked) return blocked;
  const ex = isExempt(adapter, "C3_evidence_integrity");
  if (ex.exempt && adapter.profile.fingerprintMode === "not-independently-bound") {
    return finding(
      "C3_evidence_integrity",
      adapter.collectorId,
      true,
      `EXEMPT: ${ex.reason}`,
      true,
    );
  }
  const evidence = allEvidence(result.observations);
  if (evidence.length === 0) {
    // Collector-specific: no observations (e.g. unparseable k8s tls.crt) — still require honest failures elsewhere.
    if (ex.exempt) {
      return finding(
        "C3_evidence_integrity",
        adapter.collectorId,
        true,
        `EXEMPT (no observations): ${ex.reason}`,
        true,
      );
    }
    return finding(
      "C3_evidence_integrity",
      adapter.collectorId,
      false,
      "no evidence rows for integrity check",
    );
  }

  if (adapter.profile.fingerprintMode === "file-bytes") {
    const sources = fixture.fingerprintSources ?? [];
    if (sources.length === 0) {
      return finding(
        "C3_evidence_integrity",
        adapter.collectorId,
        false,
        "adapter missing fingerprintSources for file-bytes mode",
      );
    }
    for (const src of sources) {
      const raw = readFileSync(src.absolutePath);
      const expected = fingerprintBytes(raw);
      const match = evidence.find((e) =>
        e.sourceReference.includes(src.sourceReferenceSubstring),
      );
      if (!match) {
        // Observation may use absolute path; try any evidence with matching fingerprint.
        const byFp = evidence.find((e) => e.contentFingerprint === expected);
        if (!byFp) {
          return finding(
            "C3_evidence_integrity",
            adapter.collectorId,
            false,
            `no evidence for fixture ${src.sourceReferenceSubstring}; expected fp ${expected.slice(0, 12)}…`,
          );
        }
      } else if (match.contentFingerprint !== expected) {
        return finding(
          "C3_evidence_integrity",
          adapter.collectorId,
          false,
          `fingerprint mismatch for ${src.sourceReferenceSubstring}`,
        );
      }
    }
    return finding(
      "C3_evidence_integrity",
      adapter.collectorId,
      true,
      "file-bytes fingerprints match independent digests",
    );
  }

  if (adapter.profile.fingerprintMode === "derived-string") {
    for (const ev of evidence) {
      if (!ev.contentFingerprint || !HEX64_RE.test(ev.contentFingerprint)) {
        return finding(
          "C3_evidence_integrity",
          adapter.collectorId,
          false,
          `invalid contentFingerprint on ${ev.sourceReference}`,
        );
      }
    }
    // Independent check for source-code: recompute from fixture file truncate.
    if (adapter.collectorId === "source-code" && fixture.fingerprintSources?.[0]) {
      const text = readFileSync(fixture.fingerprintSources[0].absolutePath, "utf8");
      const expected = fingerprintBytes(text.slice(0, 64_000));
      const hit = evidence.some((e) => e.contentFingerprint === expected);
      if (!hit) {
        return finding(
          "C3_evidence_integrity",
          adapter.collectorId,
          false,
          "source-code fingerprint does not match independent truncated-text digest",
        );
      }
    }
    if (adapter.collectorId === "dependencies" && fixture.fingerprintSources?.[0]) {
      const file = fixture.fingerprintSources[0].absolutePath;
      const expected = fingerprintBytes(`${file}:@noble/post-quantum`);
      const hit = evidence.some((e) => e.contentFingerprint === expected);
      if (!hit) {
        return finding(
          "C3_evidence_integrity",
          adapter.collectorId,
          false,
          "dependencies fingerprint does not match independent file:name digest",
        );
      }
    }
    return finding(
      "C3_evidence_integrity",
      adapter.collectorId,
      true,
      "derived-string fingerprints independently verified",
    );
  }

  if (adapter.profile.fingerprintMode === "telemetry-artifact-hash") {
    for (const ev of evidence) {
      if (!ev.contentFingerprint || !HEX64_RE.test(ev.contentFingerprint)) {
        return finding(
          "C3_evidence_integrity",
          adapter.collectorId,
          false,
          `telemetry contentFingerprint missing/invalid on ${ev.sourceReference}`,
        );
      }
    }
    // Normative C3: contentFingerprint must equal independently hashed fixture
    // file bytes (Zeek/Suricata adapters set sourceArtifactHash = sha256(buf)).
    const sources = fixture.fingerprintSources ?? [];
    if (sources.length === 0) {
      return finding(
        "C3_evidence_integrity",
        adapter.collectorId,
        false,
        "adapter missing fingerprintSources for telemetry-artifact-hash mode",
      );
    }
    for (const src of sources) {
      const raw = readFileSync(src.absolutePath);
      const expected = fingerprintBytes(raw);
      const hit = evidence.some((e) => e.contentFingerprint === expected);
      if (!hit) {
        return finding(
          "C3_evidence_integrity",
          adapter.collectorId,
          false,
          `telemetry fingerprint does not match independent digest of ${src.sourceReferenceSubstring}`,
        );
      }
    }
    return finding(
      "C3_evidence_integrity",
      adapter.collectorId,
      true,
      "telemetry artifact hashes match independent fixture file digests",
    );
  }

  return finding(
    "C3_evidence_integrity",
    adapter.collectorId,
    true,
    `EXEMPT mode=${adapter.profile.fingerprintMode}`,
    true,
  );
}

export function checkC4EvidenceState(
  adapter: CollectorConformanceAdapter,
  result: CollectorResult,
): CheckFinding {
  const blocked = applicabilityBlocks(adapter, "C4_evidence_state");
  if (blocked) return blocked;
  const allowed = new Set(adapter.profile.expectedObservationKinds);
  for (const obs of result.observations) {
    if (!allowed.has(obs.asset.observationKind)) {
      return finding(
        "C4_evidence_state",
        adapter.collectorId,
        false,
        `illegal observationKind=${obs.asset.observationKind}`,
      );
    }
    for (const ev of obs.asset.evidence) {
      if (!allowed.has(ev.observationKind)) {
        return finding(
          "C4_evidence_state",
          adapter.collectorId,
          false,
          `evidence observationKind=${ev.observationKind} outside profile`,
        );
      }
      // Specific anti-promotion: tls-config must never claim DIRECTLY_OBSERVED.
      if (
        adapter.collectorId === "tls-config" &&
        ev.observationKind === "DIRECTLY_OBSERVED"
      ) {
        return finding(
          "C4_evidence_state",
          adapter.collectorId,
          false,
          "tls-config illegally promoted to DIRECTLY_OBSERVED",
        );
      }
    }
  }
  return finding(
    "C4_evidence_state",
    adapter.collectorId,
    true,
    "observationKind within contracted profile",
  );
}

export function checkC5Confidence(
  adapter: CollectorConformanceAdapter,
  result: CollectorResult,
): CheckFinding {
  const blocked = applicabilityBlocks(adapter, "C5_confidence");
  if (blocked) return blocked;
  const allowed = new Set(adapter.profile.allowedConfidenceBands);
  const evidence = allEvidence(result.observations);
  if (evidence.length === 0) {
    return finding(
      "C5_confidence",
      adapter.collectorId,
      true,
      "no observations — confidence vacuously ok",
    );
  }
  for (const ev of evidence) {
    if (ev.confidence > adapter.profile.maxConfidence + 1e-9) {
      return finding(
        "C5_confidence",
        adapter.collectorId,
        false,
        `confidence inflation ${ev.confidence} > max ${adapter.profile.maxConfidence}`,
      );
    }
    if (ev.confidenceBand && !allowed.has(ev.confidenceBand as never)) {
      return finding(
        "C5_confidence",
        adapter.collectorId,
        false,
        `unexpected confidenceBand=${ev.confidenceBand}`,
      );
    }
  }
  return finding(
    "C5_confidence",
    adapter.collectorId,
    true,
    "confidence within ordinal band ceilings",
  );
}

/**
 * Surfaces scanned for secret leakage (C6).
 * Includes full serialized result so metadata, failures, nested notes,
 * provenance, classificationReasons, and any exception-like strings are covered.
 */
export function collectC6ScanBlobs(
  result: CollectorResult,
  extras?: { serializedReport?: string; logs?: string[]; exceptions?: string[] },
): string[] {
  const blobs: string[] = [];
  // Full serialized collector result (canonical surface).
  blobs.push(JSON.stringify(result));
  for (const obs of result.observations) {
    blobs.push(obs.observationId);
    blobs.push(obs.provisionalId ?? "");
    blobs.push(JSON.stringify(obs.asset));
    if (obs.asset.metadata) blobs.push(JSON.stringify(obs.asset.metadata));
    for (const reason of obs.asset.classificationReasons ?? []) {
      blobs.push(reason);
    }
    for (const ev of obs.asset.evidence ?? []) {
      blobs.push(JSON.stringify(ev.notes ?? []));
      blobs.push(ev.sourceReference);
      blobs.push(ev.contentFingerprint ?? "");
      if (ev.sharedProvenance) blobs.push(JSON.stringify(ev.sharedProvenance));
      if (ev.confidenceBasis) blobs.push(JSON.stringify(ev.confidenceBasis));
    }
  }
  for (const f of result.failures) {
    blobs.push(f.message);
    blobs.push(f.code);
    blobs.push(JSON.stringify(f));
  }
  if (extras?.serializedReport) blobs.push(extras.serializedReport);
  for (const log of extras?.logs ?? []) blobs.push(log);
  for (const ex of extras?.exceptions ?? []) blobs.push(ex);
  return blobs;
}

function secretLeakDetail(blob: string): string | null {
  if (PRIVATE_KEY_RE.test(blob)) {
    return "private key PEM leaked into observation/failure/report surface";
  }
  if (/"mac"\s*:\s*"[0-9a-f]{32,}"/i.test(blob)) {
    return "custody MAC-like secret embedded in observation surface";
  }
  if (blob.includes(CANARY_P12_PASSWORD_DO_NOT_EMIT)) {
    return "PKCS#12 password canary leaked into observation/failure/report surface";
  }
  if (blob.includes(P12_KEY_CANARY_B64)) {
    return "PKCS#12 key base64 canary leaked into observation/failure/report surface";
  }
  if (blob.includes(P12_KEY_CANARY_HEX)) {
    return "PKCS#12 key hex canary leaked into observation/failure/report surface";
  }
  if (blob.includes(CANARY_P12_KEY_DER_DO_NOT_EMIT)) {
    return "PKCS#12 key DER label canary leaked into observation/failure/report surface";
  }
  if (blob.includes(CANARY_JWKS_D_DO_NOT_EMIT)) {
    return "JWKS private d canary leaked into observation/failure/report surface";
  }
  if (blob.includes(CANARY_JWKS_K_DO_NOT_EMIT)) {
    return "JWKS oct k canary leaked into observation/failure/report surface";
  }
  return null;
}

export function checkC6SecretSafety(
  adapter: CollectorConformanceAdapter,
  result: CollectorResult,
  extras?: { serializedReport?: string; logs?: string[]; exceptions?: string[] },
): CheckFinding {
  const blocked = applicabilityBlocks(adapter, "C6_secret_safety");
  if (blocked) return blocked;
  const blobs = collectC6ScanBlobs(result, extras);
  for (const b of blobs) {
    const leak = secretLeakDetail(b);
    if (leak) {
      return finding("C6_secret_safety", adapter.collectorId, false, leak);
    }
  }
  return finding(
    "C6_secret_safety",
    adapter.collectorId,
    true,
    "no private-key PEM or custody MAC leak across observation/failure/report surfaces",
  );
}

export function checkC7ResourceSafety(
  adapter: CollectorConformanceAdapter,
  oversizedResult: CollectorResult | null,
): CheckFinding {
  const blocked = applicabilityBlocks(adapter, "C7_resource_safety");
  if (blocked) return blocked;
  const ex = isExempt(adapter, "C7_resource_safety");
  if (ex.exempt) {
    return finding(
      "C7_resource_safety",
      adapter.collectorId,
      true,
      `EXEMPT: ${ex.reason}`,
      true,
    );
  }
  if (!oversizedResult) {
    return finding(
      "C7_resource_safety",
      adapter.collectorId,
      false,
      "oversized probe result missing",
    );
  }
  const codes = oversizedResult.failures.map((f) => f.code);
  // Oversized-only roots must emit FILE_TOO_LARGE as partial/skipped with a stable reason.
  // Silent zero-observation success is a C7 failure (COLLECT-04A / R4).
  const honestBudget = oversizedResult.failures.some(
    (f) =>
      f.code === "FILE_TOO_LARGE" &&
      (f.status === "partial" || f.status === "skipped") &&
      typeof f.message === "string" &&
      f.message.trim().length > 0,
  );
  const ok = honestBudget;
  return finding(
    "C7_resource_safety",
    adapter.collectorId,
    ok,
    ok
      ? `resource bounds respected (codes=${codes.join(",") || "none"})`
      : `budget bypass or silent zero-obs; codes=${codes.join(",") || "none"} obs=${oversizedResult.observations.length}`,
  );
}

export function checkC8Idempotency(
  adapter: CollectorConformanceAdapter,
  a: CollectorResult,
  b: CollectorResult,
): CheckFinding {
  const blocked = applicabilityBlocks(adapter, "C8_idempotency_duplicates");
  if (blocked) return blocked;
  const ex = isExempt(adapter, "C8_idempotency_duplicates");
  if (ex.exempt) {
    return finding(
      "C8_idempotency_duplicates",
      adapter.collectorId,
      true,
      `EXEMPT: ${ex.reason}`,
      true,
    );
  }
  const ids = a.observations.map((o) => o.observationId);
  const unique = new Set(ids);
  if (unique.size !== ids.length) {
    return finding(
      "C8_idempotency_duplicates",
      adapter.collectorId,
      false,
      "duplicate observationIds within a single collect",
    );
  }
  const idsB = b.observations.map((o) => o.observationId).sort();
  const idsA = [...ids].sort();
  const ok = idsA.join(",") === idsB.join(",");
  return finding(
    "C8_idempotency_duplicates",
    adapter.collectorId,
    ok,
    ok
      ? `unique + idempotent ids (n=${idsA.length})`
      : "re-collect produced different observationId set",
  );
}

export function checkC9FailurePartial(
  adapter: CollectorConformanceAdapter,
  emptyOrPartial: CollectorResult,
  opts?: { expectPartialCode?: string },
): CheckFinding {
  const blocked = applicabilityBlocks(adapter, "C9_failure_partial");
  if (blocked) return blocked;
  // Incomplete ≠ complete: fabricated success codes on failed/ok rows are dishonest.
  const hardOk = !emptyOrPartial.failures.some(
    (f) =>
      (f.status === "failed" && f.code === "OK") ||
      (f.status === "ok" && f.code === "OK" && emptyOrPartial.observations.length === 0),
  );
  const hasHonestSignal =
    emptyOrPartial.failures.length > 0 ||
    emptyOrPartial.observations.length > 0;
  // Empty root with zero failures and zero observations is allowed for some collectors
  // (dependencies/source with no matches) — but must not include a fabricated "complete" success code.
  if (opts?.expectPartialCode) {
    const hit = emptyOrPartial.failures.some(
      (f) =>
        f.code === opts.expectPartialCode &&
        (f.status === "partial" || f.status === "skipped"),
    );
    if (!hit) {
      return finding(
        "C9_failure_partial",
        adapter.collectorId,
        false,
        `expected failure code ${opts.expectPartialCode} with partial/skipped`,
      );
    }
  }
  const ok = hardOk && (hasHonestSignal || emptyOrPartial.observations.length === 0);
  return finding(
    "C9_failure_partial",
    adapter.collectorId,
    ok,
    ok
      ? `failure/partial semantics honest (failures=${emptyOrPartial.failures.length})`
      : "incomplete result misreported as complete",
  );
}

/** Independent sha256 hex of raw bytes (oracle helper for tests). */
export function independentSha256(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}
