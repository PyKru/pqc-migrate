import { digestCanonical, newCvrId } from "./ids";
import type { DecisionHistoryEntry, CvrId } from "./types";

export function appendHistoryEntry(input: {
  caseId: CvrId;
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
  const entryDigest = digestCanonical({
    entryId,
    recordedAt,
    kind: input.kind,
    summary: input.summary,
    payloadDigest,
    prevEntryDigest: prevEntryDigest ?? null,
  });
  return {
    entryId,
    caseId: input.caseId,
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
  for (let i = 0; i < history.length; i++) {
    const e = history[i]!;
    if ((e.prevEntryDigest ?? undefined) !== prev) {
      return {
        ok: false,
        detail: `history chain break at index ${i}: prev mismatch`,
      };
    }
    const expect = digestCanonical({
      entryId: e.entryId,
      recordedAt: e.recordedAt,
      kind: e.kind,
      summary: e.summary,
      payloadDigest: e.payloadDigest,
      prevEntryDigest: e.prevEntryDigest ?? null,
    });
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
