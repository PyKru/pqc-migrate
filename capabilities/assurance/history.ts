/**
 * CRI-Assurance CVR decision history — SoT after
 * CRI-TRANSFORM-01-B59 leaf extract (TX-P6-ASR fifth reversible leaf).
 *
 * Extracted from `cvr/history.ts` (compatibility re-export retained at old
 * path). Append-only hash-chain helpers only — does not weaken evidence
 * isolation / identity / auth, and does not rewrite assurance verdicts.
 * Holds unchanged.
 */
import { digestCanonical, newCvrId } from "./ids";
import type { DecisionHistoryEntry, CvrId } from "./types";

export function historyEntryDigestPreimage(e: {
  caseId: CvrId;
  sequence: number;
  entryId: CvrId;
  recordedAt: string;
  kind: DecisionHistoryEntry["kind"];
  summary: string;
  payloadDigest: string;
  prevEntryDigest?: string;
}): Record<string, unknown> {
  return {
    caseId: e.caseId,
    sequence: e.sequence,
    entryId: e.entryId,
    recordedAt: e.recordedAt,
    kind: e.kind,
    summary: e.summary,
    payloadDigest: e.payloadDigest,
    prevEntryDigest: e.prevEntryDigest ?? null,
  };
}

export function appendHistoryEntry(input: {
  caseId: CvrId;
  sequence: number;
  kind: DecisionHistoryEntry["kind"];
  summary: string;
  payload: Record<string, unknown>;
  prior?: DecisionHistoryEntry;
  recordedAt?: string;
  seed?: string;
}): DecisionHistoryEntry {
  const entryId = newCvrId("history", input.seed ? { seed: input.seed } : undefined);
  const recordedAt = input.recordedAt ?? new Date().toISOString();
  const payloadDigest = digestCanonical(input.payload);
  const prevEntryDigest = input.prior?.entryDigest;
  if (input.prior && input.sequence !== input.prior.sequence + 1) {
    throw new Error(
      `history sequence must be prior+1 (got ${input.sequence}, prior ${input.prior.sequence})`,
    );
  }
  if (!input.prior && input.sequence !== 1) {
    throw new Error(`first history sequence must be 1 (got ${input.sequence})`);
  }
  const entryDigest = digestCanonical(
    historyEntryDigestPreimage({
      caseId: input.caseId,
      sequence: input.sequence,
      entryId,
      recordedAt,
      kind: input.kind,
      summary: input.summary,
      payloadDigest,
      prevEntryDigest,
    }),
  );
  return {
    entryId,
    caseId: input.caseId,
    sequence: input.sequence,
    recordedAt,
    kind: input.kind,
    summary: input.summary,
    payloadDigest,
    prevEntryDigest,
    entryDigest,
    payload: input.payload,
  };
}

/** Verify hash-chain integrity of append-only history. */
export function verifyHistoryChain(history: DecisionHistoryEntry[]): {
  ok: boolean;
  detail: string;
} {
  let prev: string | undefined;
  const seenIds = new Set<string>();
  for (let i = 0; i < history.length; i++) {
    const e = history[i]!;
    if (e.sequence !== i + 1) {
      return {
        ok: false,
        detail: `history sequence gap at index ${i}: expected ${i + 1}, got ${e.sequence}`,
      };
    }
    if (seenIds.has(e.entryId)) {
      return { ok: false, detail: `duplicate history entryId at index ${i}` };
    }
    seenIds.add(e.entryId);
    if ((e.prevEntryDigest ?? undefined) !== prev) {
      return {
        ok: false,
        detail: `history chain break at index ${i}: prev mismatch`,
      };
    }
    const expect = digestCanonical(
      historyEntryDigestPreimage({
        caseId: e.caseId,
        sequence: e.sequence,
        entryId: e.entryId,
        recordedAt: e.recordedAt,
        kind: e.kind,
        summary: e.summary,
        payloadDigest: e.payloadDigest,
        prevEntryDigest: e.prevEntryDigest,
      }),
    );
    if (expect !== e.entryDigest) {
      return {
        ok: false,
        detail: `history entry digest mismatch at index ${i}`,
      };
    }
    const payloadExpect = digestCanonical(e.payload);
    if (payloadExpect !== e.payloadDigest) {
      return {
        ok: false,
        detail: `history payload digest mismatch at index ${i}`,
      };
    }
    prev = e.entryDigest;
  }
  return { ok: true, detail: "history chain ok" };
}
