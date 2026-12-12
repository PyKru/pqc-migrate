/**
 * CRI-DISCOVERY-SOURCE-CODE-HONESTY-01 — R6 source-code static≠runtime invent.
 *
 * Static pattern matches never invent proof of runtime cryptographic use.
 * Invent negation is occurrence-local (`not` / `never` / `≠` / `!=`).
 * Shared banner `SOURCE_STATIC_ONLY_NOTE` clears via claim-local `not proof…`.
 */

export const CRI_SOURCE_CODE_HONESTY_ID =
  "CRI-DISCOVERY-SOURCE-CODE-HONESTY-01" as const;

export type SourceCodeHonestySurface = {
  observationKind?: string;
  notes?: string[];
  metadata?: Record<string, string | undefined>;
};

function matchLocallyNegated(note: string, matchIndex: number): boolean {
  const before = note.slice(0, matchIndex);
  return /(?:^|[\s;:—,\-(])(?:not\s+(?:a\s+)?|never\s+|without\s+|not-|(?:≠|!=)\s*)$/i.test(
    before,
  );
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

/** True when a note invents static analysis as runtime cryptographic proof. */
export function noteClaimsSourceCodeInvent(note: string): boolean {
  // L-SOURCE-VOCAB-INVENT-01
  return (
    hasUnnegatedInventMatch(
      note,
      /\bproof\s+of\s+runtime\s+cryptographic\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bruntime\s+cryptographic\s+use\s+confirmed\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bDIRECTLY_OBSERVED\s+runtime\s+use\b/i) ||
    hasUnnegatedInventMatch(note, /\bruntimeUseAsserted\s*[:=]\s*true\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\blive\s+execution\s+of\s+ML-KEM\s+observed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bstatic\s+analysis\s+proves\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bAPI\s+call\s+confirms\s+production\s+crypto\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bsource\s+match\s+equals\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bRUNTIME_USAGE_CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bthis\s+is\s+proof\s+of\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bruntime\s+estate\s+completeness\s+from\s+source\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bobserved\s+live\s+RSA-SHA256\s+execution\b/i,
    ) ||
    // L-SOURCE-VOCAB-INVENT-02: proves runtime · runtime use confirmed paraphrases.
    hasUnnegatedInventMatch(
      note,
      /\bproves\s+runtime\s+cryptographic\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bruntime\s+use\s+confirmed\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:this|source)\s+proves\s+runtime\s+(?:cryptographic\s+)?use\b/i,
    ) ||
    // L-SOURCE-VOCAB-INVENT-03: proves live runtime · runtime usage confirmed.
    hasUnnegatedInventMatch(
      note,
      /\bproves\s+live\s+runtime\s+cryptographic\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bruntime\s+usage\s+confirmed\b/i) ||
    // L-SOURCE-VOCAB-INVENT-04: proves live runtime crypto use.
    hasUnnegatedInventMatch(note, /\bproves\s+live\s+runtime\s+crypto\s+use\b/i) ||
    // L-SOURCE-VOCAB-INVENT-05: proves the live · asserts/demonstrates/shows · proves live runtime use.
    hasUnnegatedInventMatch(
      note,
      /\bproves\s+the\s+live\s+runtime\s+crypto\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:asserts|demonstrates|shows)\s+live\s+runtime\s+crypto\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bproves\s+live\s+runtime\s+use\b/i) ||
    // L-SOURCE-VOCAB-INVENT-06: confirms/verifies/establishes · proves the/an live.
    hasUnnegatedInventMatch(
      note,
      /\b(?:confirms|verifies|establishes)\s+live\s+runtime\s+crypto\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bproves\s+(?:the|an)\s+live\s+runtime\s+(?:crypto\s+)?use\b/i,
    ) ||
    // L-SOURCE-VOCAB-INVENT-07: affirms/attests/certifies/indicates/reveals · evidences the/an.
    hasUnnegatedInventMatch(
      note,
      /\b(?:affirms|attests|certifies|indicates|reveals)\s+live\s+runtime\s+crypto\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bevidences\s+(?:the|an)\s+live\s+runtime\s+(?:crypto\s+)?use\b/i,
    ) ||
    // L-SOURCE-VOCAB-INVENT-08: documents/records/captures/reflects/substantiates · conveys the/an.
    hasUnnegatedInventMatch(
      note,
      /\b(?:documents|records|captures|reflects|substantiates)\s+live\s+runtime\s+crypto\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bconveys\s+(?:the|an)\s+live\s+runtime\s+(?:crypto\s+)?use\b/i,
    ) ||
    // L-SOURCE-VOCAB-INVENT-09: reports/describes/details/outlines/depicts · presents the/an.
    hasUnnegatedInventMatch(
      note,
      /\b(?:reports|describes|details|outlines|depicts)\s+live\s+runtime\s+crypto\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bpresents\s+(?:the|an)\s+live\s+runtime\s+(?:crypto\s+)?use\b/i,
    ) ||
    // L-SOURCE-VOCAB-INVENT-10: narrates/portrays/chronicles/summarizes/illustrates · recounts the/an.
    hasUnnegatedInventMatch(
      note,
      /\b(?:narrates|portrays|chronicles|summarizes|illustrates)\s+live\s+runtime\s+crypto\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\brecounts\s+(?:the|an)\s+live\s+runtime\s+(?:crypto\s+)?use\b/i,
    )
  );
}

/** Fail-closed: source-code collector must not invent runtime use. */
export function assertSourceCodeHonesty(
  surface: SourceCodeHonestySurface,
): void {
  const keys = Object.keys(surface) as (keyof SourceCodeHonestySurface)[];
  // L-SOURCE-INVENT-SOT soft-omit
  if (keys.length === 0) {
    throw new Error(
      "Source-code honesty: empty surface soft-omits invent flags",
    );
  }
  if (surface.observationKind === "DIRECTLY_OBSERVED") {
    throw new Error(
      "Source-code honesty: observationKind must not be DIRECTLY_OBSERVED",
    );
  }
  if (surface.metadata?.runtimeUseAsserted === "true") {
    throw new Error("Source-code honesty: runtimeUseAsserted must be false");
  }
  if (surface.metadata?.staticAnalysisOnly === "false") {
    throw new Error("Source-code honesty: staticAnalysisOnly must remain true");
  }
  const notesOnly = keys.length === 1 && keys[0] === "notes";
  if (!notesOnly) {
    const locks =
      surface.metadata?.staticAnalysisOnly === "true" &&
      surface.metadata?.runtimeUseAsserted === "false";
    if (!locks) {
      throw new Error(
        "Source-code honesty: probe/collector surface soft-omits invent flags",
      );
    }
  }
  for (const note of surface.notes ?? []) {
    if (noteClaimsSourceCodeInvent(note)) {
      throw new Error(
        `Source-code honesty: notes invent runtime use: ${note}`,
      );
    }
  }
}
