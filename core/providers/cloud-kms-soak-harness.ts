/**
 * Cloud KMS soak / endurance harness (L-HSM-SOAK).
 *
 * Runs N create → describe → encapsulate → decapsulate iterations against the
 * active cloud-KMS backend (live AWS/LocalStack or explicit fixture-mock).
 *
 * Honesty:
 * - Fixture-mock mode never sets `live: true` and is never promotion-eligible.
 * - SoftHSM is unrelated — remains a software PKCS#11 fixture only.
 * - GATE `0.2.0-cloud` still requires a recorded soak artifact with
 *   `live: true` + `roundTripOk: true` (and, for endurance, all iterations pass).
 */
import {
  CLOUD_KMS_TRACK,
  cloudKmsAssertDescribeHasNoSecrets,
  cloudKmsCreateKey,
  cloudKmsDecapsulate,
  cloudKmsDescribeKey,
  cloudKmsEncapsulate,
  cloudKmsTrackStatus,
  resolveCloudKmsBackend,
  type CloudKmsBackend,
} from "./cloud-kms-adapter";
import {
  CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE,
  CLOUD_KMS_MOCK_NOT_LIVE_NOTE,
  CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE,
  assertCloudKmsHonesty,
} from "./cloud-kms-honesty";

export const CLOUD_KMS_SOAK_SCHEMA_VERSION = 1 as const;

export type SoakHarnessMode = "live" | "fixture-mock";

/** Occurrence-local invent negation for soak free-text. */
function matchLocallyNegated(note: string, matchIndex: number): boolean {
  const beforeNear = note.slice(Math.max(0, matchIndex - 64), matchIndex);
  if (
    /(?:^|[\s;:—,\-(])(?:not\s+(?:a\s+)?|never\s+|without\s+|do(?:es)?\s+not\s+|not-|(?:≠|!=)\s*)(?:[\w/-]+\s+){0,4}$/i.test(
      beforeNear,
    )
  ) {
    return true;
  }
  const beforeWide = note.slice(Math.max(0, matchIndex - 160), matchIndex);
  if (/\bdo\s+not\s+declare\b[\s\S]*$/i.test(beforeWide)) {
    return true;
  }
  const after = note.slice(matchIndex, matchIndex + 96);
  return /\b(?:—|-)?\s*never\s+claimed\b/i.test(after);
}

function hasUnnegatedInventMatch(note: string, pattern: RegExp): boolean {
  // Walk successive matches without `new RegExp(pattern.source)` (Semgrep
  // detect-non-literal-regexp). Callers pass compile-time literal patterns.
  let searchFrom = 0;
  while (searchFrom <= note.length) {
    const slice = note.slice(searchFrom);
    const match = slice.match(pattern);
    if (!match || match.index === undefined) return false;
    const absIndex = searchFrom + match.index;
    if (!matchLocallyNegated(note, absIndex)) return true;
    searchFrom = absIndex + Math.max(match[0].length, 1);
  }
  return false;
}

/**
 * L-SOAK-INVENT-SOT / L-SOAK-VOCAB-INVENT-01 — soak-local invent beyond
 * delegated cloud-kms SoT (GATE promote · SoftHSM=hardware · READY · prod).
 */
export function noteClaimsCloudKmsSoakInvent(note: string): boolean {
  return (
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:is|was|got|has\s+been)\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bGATE\s+promoted\b/i) ||
    // L-SOAK-VOCAB-INVENT-02: GATE will be promoted · SoftHSM acts as hardware.
    hasUnnegatedInventMatch(note, /\bGATE\s+will\s+be\s+promoted\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+acts\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    // L-SOAK-VOCAB-INVENT-03: GATE shall/is going to · SoftHSM will/shall act · behaves as · acts like.
    hasUnnegatedInventMatch(note, /\bGATE\s+shall\s+be\s+promoted\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+is\s+going\s+to\s+be\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+(?:will|shall)\s+act\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+behaves\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+acts\s+like\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    // L-SOAK-VOCAB-INVENT-04: GATE remains/must/should · SoftHSM must/should act · remains as.
    hasUnnegatedInventMatch(note, /\bGATE\s+remains\s+promoted\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:must|should)\s+be\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+(?:must|should)\s+act\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+remains\s+as\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    // L-SOAK-VOCAB-INVENT-05: GATE becomes/stays/proves/will get · SoftHSM becomes/stays as/turns into/serves as.
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:becomes|stays|proves)\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bGATE\s+will\s+get\s+promoted\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+(?:becomes|stays\s+as|turns\s+into|serves\s+as)\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    // L-SOAK-VOCAB-INVENT-06: GATE turns into/will remain/already stays/is sure to be/has become · SoftHSM will remain/already stays as/is sure to be/has become.
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:turns\s+into|will\s+remain|already\s+stays|is\s+sure\s+to\s+be|has\s+become)\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+(?:will\s+remain|already\s+stays\s+as|is\s+sure\s+to\s+be|has\s+become)\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    // L-SOAK-VOCAB-INVENT-07: GATE ends up/proves to be/will stay/shall remain/is bound to be · SoftHSM shall remain/is bound to be/ends up as/proves to be.
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|shall\s+remain|is\s+bound\s+to\s+be)\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+(?:shall\s+remain|is\s+bound\s+to\s+be|ends\s+up\s+as|proves\s+to\s+be)\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    // L-SOAK-VOCAB-INVENT-08: GATE comes out/turns out/finishes as/shall stay · SoftHSM comes out/turns out/finishes as/shall stay/is destined to be.
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay|is\s+destined\s+to\s+be)\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bsoak\s+(?:proves|proved|proves?\s+to\s+be)\s+production(?:\s+ready)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bendurance\s+(?:completes|completed)\s+GATE\s+promotion\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bSoftHSM\s+is\s+(?:(?:a|an|the)\s+)?(?:hardware|physical\s+HSM)\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bCONTINUOUS_INGESTION_READY\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+(?:is\s+)?ready(?:\s+now)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bAWS(?:\s+|-)KMS\s+is\s+(?:production|prod)\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\blive\s+estate\s+(?:is\s+)?complete\b/i)
  );
}

export type CloudKmsSoakTextSurface = {
  honesty?: string;
  honestyBanners?: string[];
};

/** Fail-closed: soak free-text must not invent GATE/READY/SoftHSM=hardware. */
export function assertCloudKmsSoakTexts(surface: CloudKmsSoakTextSurface): void {
  const keys = Object.keys(surface) as (keyof CloudKmsSoakTextSurface)[];
  // L-SOAK-INVENT-SOT soft-omit
  if (keys.length === 0) {
    throw new Error("Cloud KMS soak: empty surface soft-omits invent text flags");
  }
  for (const text of [
    surface.honesty,
    ...(surface.honestyBanners ?? []),
  ]) {
    if (!text) continue;
    if (noteClaimsCloudKmsSoakInvent(text)) {
      throw new Error(`Cloud KMS soak invent text: ${text}`);
    }
  }
}

export interface SoakLatencyStats {
  min: number;
  max: number;
  mean: number;
  p50: number;
  p95: number;
  samples: number;
}

export interface SoakIterationResult {
  index: number;
  alias: string;
  ok: boolean;
  roundTripOk: boolean;
  secretsInDescribe: boolean;
  createMs: number;
  encapsulateMs: number;
  decapsulateMs: number;
  totalMs: number;
  provider: string;
  error?: string;
}

export interface CloudKmsSoakEnduranceReport {
  schemaVersion: typeof CLOUD_KMS_SOAK_SCHEMA_VERSION;
  productVersion: "0.1.0";
  custodyTrack: typeof CLOUD_KMS_TRACK;
  mode: SoakHarnessMode;
  live: boolean;
  backend: CloudKmsBackend;
  endpoint: string | null;
  localStack: boolean;
  keyId: string | null;
  iterationsRequested: number;
  iterationsCompleted: number;
  iterationsPassed: number;
  iterationsFailed: number;
  /** True when every completed iteration round-tripped and none failed. */
  roundTripOk: boolean;
  /** Live + all iterations passed — necessary (not sufficient alone) for GATE promotion. */
  promotionEligible: boolean;
  latencyMs: {
    create: SoakLatencyStats;
    encapsulate: SoakLatencyStats;
    decapsulate: SoakLatencyStats;
    total: SoakLatencyStats;
  };
  iterations: SoakIterationResult[];
  startedAt: string;
  finishedAt: string;
  trackStatus: Awaited<ReturnType<typeof cloudKmsTrackStatus>>;
  honesty: string;
  honestyId: "CRI-CLOUD-KMS-HONESTY-01";
  gatePromoted: false;
  wholeProductFips1403Claimed: false;
  liveServiceVerified: false;
}

export interface RunCloudKmsSoakHarnessOptions {
  /** Default: env `PQC_CLOUD_KMS_SOAK_ITERATIONS` or 5. */
  iterations?: number;
  aliasPrefix?: string;
  /**
   * Force account-less mock path. Never claims live / never promotion-eligible.
   * Used by unit tests and dry harness self-checks.
   */
  fixtureMock?: boolean;
  /** Optional pause between iterations (ms). Default 0. */
  pauseMsBetween?: number;
  /** Wall-clock budget; stops early if exceeded (still reports partial). */
  maxDurationMs?: number;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0]!;
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((p / 100) * sorted.length) - 1),
  );
  return sorted[idx]!;
}

export function computeLatencyStats(samples: number[]): SoakLatencyStats {
  if (samples.length === 0) {
    return { min: 0, max: 0, mean: 0, p50: 0, p95: 0, samples: 0 };
  }
  const sorted = [...samples].sort((a, b) => a - b);
  const sum = samples.reduce((a, b) => a + b, 0);
  return {
    min: sorted[0]!,
    max: sorted[sorted.length - 1]!,
    mean: Math.round((sum / samples.length) * 1000) / 1000,
    p50: percentile(sorted, 50),
    p95: percentile(sorted, 95),
    samples: samples.length,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function resolveIterations(explicit?: number): number {
  if (typeof explicit === "number" && Number.isFinite(explicit) && explicit >= 1) {
    return Math.floor(explicit);
  }
  const raw = process.env.PQC_CLOUD_KMS_SOAK_ITERATIONS;
  if (raw) {
    const n = Number.parseInt(raw, 10);
    if (Number.isFinite(n) && n >= 1) return n;
  }
  return 5;
}

function honestyFor(mode: SoakHarnessMode, localStack: boolean): string {
  if (mode === "fixture-mock") {
    return (
      "Fixture-mock endurance only (`live: false`). Not LIVE-SERVICE-VERIFIED. " +
      "Do not promote gates/hsm-kms to 0.2.0-cloud from this report. SoftHSM remains a software fixture. " +
      CLOUD_KMS_MOCK_NOT_LIVE_NOTE
    );
  }
  if (localStack) {
    return (
      "Live endurance soak against LocalStack KMS API — proves adapter wiring under iteration load. " +
      `${CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE}. SoftHSM remains a software fixture. ` +
      CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE
    );
  }
  return (
    "Live endurance soak against AWS KMS — still not a FIPS whole-product claim. " +
    `SoftHSM remains a software fixture. ${CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE}`
  );
}

/**
 * Run create/encapsulate/decapsulate endurance against the configured backend.
 */
export async function runCloudKmsSoakHarness(
  opts: RunCloudKmsSoakHarnessOptions = {},
): Promise<CloudKmsSoakEnduranceReport> {
  const iterationsRequested = resolveIterations(opts.iterations);
  const aliasPrefix = opts.aliasPrefix ?? "soak";
  const pauseMsBetween = Math.max(0, opts.pauseMsBetween ?? 0);
  const maxDurationMs = opts.maxDurationMs;
  const fixtureMock = Boolean(opts.fixtureMock);

  const prevProvider = process.env.PQC_CLOUD_KMS_PROVIDER;
  if (fixtureMock) {
    process.env.PQC_CLOUD_KMS_PROVIDER = "mock";
  }

  const startedAt = new Date().toISOString();
  const t0 = Date.now();
  const iterations: SoakIterationResult[] = [];

  try {
    for (let i = 0; i < iterationsRequested; i++) {
      if (
        typeof maxDurationMs === "number" &&
        maxDurationMs > 0 &&
        Date.now() - t0 >= maxDurationMs
      ) {
        break;
      }

      const alias = `${aliasPrefix}-${Date.now()}-${i}`;
      const iterStart = Date.now();
      let createMs = 0;
      let encapsulateMs = 0;
      let decapsulateMs = 0;
      let roundTripOk = false;
      let secretsInDescribe = false;
      let provider = "unknown";
      let error: string | undefined;

      try {
        const tCreate = Date.now();
        const created = await cloudKmsCreateKey(alias);
        createMs = Date.now() - tCreate;
        provider = created.provider;

        cloudKmsAssertDescribeHasNoSecrets(alias);
        const described = cloudKmsDescribeKey(alias);
        const describeJson = JSON.stringify({
          ...described,
          publicKey: "redacted",
        });
        secretsInDescribe = /secretKey|privateKey|sealedSecret|BEGIN .*PRIVATE/i.test(
          describeJson,
        );
        if (secretsInDescribe) {
          throw new Error("Describe leaked secrets during soak iteration");
        }

        const tEnc = Date.now();
        const { cipherText, sharedSecret } = await cloudKmsEncapsulate(alias);
        encapsulateMs = Date.now() - tEnc;

        const tDec = Date.now();
        const roundTrip = await cloudKmsDecapsulate(alias, cipherText);
        decapsulateMs = Date.now() - tDec;

        roundTripOk = Buffer.from(roundTrip).equals(Buffer.from(sharedSecret));
        if (!roundTripOk) {
          throw new Error("Encapsulate/decapsulate shared-secret mismatch");
        }

        iterations.push({
          index: i,
          alias,
          ok: true,
          roundTripOk: true,
          secretsInDescribe: false,
          createMs,
          encapsulateMs,
          decapsulateMs,
          totalMs: Date.now() - iterStart,
          provider,
        });
      } catch (err) {
        error = err instanceof Error ? err.message : String(err);
        iterations.push({
          index: i,
          alias,
          ok: false,
          roundTripOk,
          secretsInDescribe,
          createMs,
          encapsulateMs,
          decapsulateMs,
          totalMs: Date.now() - iterStart,
          provider,
          error,
        });
      }

      if (pauseMsBetween > 0 && i < iterationsRequested - 1) {
        await sleep(pauseMsBetween);
      }
    }

    const backend = resolveCloudKmsBackend();
    const endpoint = process.env.PQC_CLOUD_KMS_ENDPOINT || null;
    const localStack = Boolean(endpoint);
    const mode: SoakHarnessMode =
      fixtureMock || backend === "mock" ? "fixture-mock" : "live";
    const live = mode === "live";

    const iterationsCompleted = iterations.length;
    const iterationsPassed = iterations.filter((x) => x.ok).length;
    const iterationsFailed = iterationsCompleted - iterationsPassed;
    const roundTripOk =
      iterationsCompleted > 0 &&
      iterationsFailed === 0 &&
      iterations.every((x) => x.roundTripOk);
    const promotionEligible =
      live && roundTripOk && iterationsPassed === iterationsRequested;

    const finishedAt = new Date().toISOString();
    const honesty = honestyFor(mode, localStack);
    const report: CloudKmsSoakEnduranceReport = {
      schemaVersion: CLOUD_KMS_SOAK_SCHEMA_VERSION,
      productVersion: "0.1.0",
      custodyTrack: CLOUD_KMS_TRACK,
      mode,
      live,
      backend,
      endpoint,
      localStack,
      keyId: process.env.PQC_CLOUD_KMS_KEY_ID || null,
      iterationsRequested,
      iterationsCompleted,
      iterationsPassed,
      iterationsFailed,
      roundTripOk,
      promotionEligible,
      latencyMs: {
        create: computeLatencyStats(iterations.map((x) => x.createMs)),
        encapsulate: computeLatencyStats(iterations.map((x) => x.encapsulateMs)),
        decapsulate: computeLatencyStats(iterations.map((x) => x.decapsulateMs)),
        total: computeLatencyStats(iterations.map((x) => x.totalMs)),
      },
      iterations,
      startedAt,
      finishedAt,
      trackStatus: await cloudKmsTrackStatus(),
      honesty,
      honestyId: "CRI-CLOUD-KMS-HONESTY-01" as const,
      gatePromoted: false as const,
      wholeProductFips1403Claimed: false as const,
      liveServiceVerified: false as const,
    };
    assertCloudKmsHonesty({
      backend,
      provider: mode === "fixture-mock" ? "cloud-kms-mock" : "aws-kms",
      live,
      mode,
      localStack,
      promotionEligible,
      gatePromoted: report.gatePromoted,
      wholeProductFips1403Claimed: report.wholeProductFips1403Claimed,
      liveServiceVerified: report.liveServiceVerified,
      honesty,
    });
    // L-SOAK-INVENT-SOT: soak-local free-text invent beyond delegated cloud SoT.
    assertCloudKmsSoakTexts({ honesty });
    return report;
  } finally {
    if (fixtureMock) {
      if (prevProvider === undefined) delete process.env.PQC_CLOUD_KMS_PROVIDER;
      else process.env.PQC_CLOUD_KMS_PROVIDER = prevProvider;
    }
  }
}

/** True when a soak evidence object satisfies GATE 0.2.0-cloud necessary fields. */
export function isSoakPromotionCandidate(evidence: {
  live?: boolean;
  roundTripOk?: boolean;
  promotionEligible?: boolean;
  /** L-SOAK-CANDIDATE: fixture-mock / missing mode fail closed. */
  mode?: string;
}): boolean {
  // L-SOAK-CANDIDATE: require explicit live mode — fixture-mock / omitted mode never promote.
  if (evidence.mode !== "live") return false;
  if (evidence.live !== true || evidence.roundTripOk !== true) return false;
  if (evidence.promotionEligible === false) return false;
  return true;
}
