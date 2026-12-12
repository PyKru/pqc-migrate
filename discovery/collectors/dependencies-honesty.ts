/**
 * CRI-DISCOVERY-DEPENDENCIES-HONESTY-01 — R6 dependencies manifest≠runtime invent.
 *
 * Manifest rows never invent proof of runtime cryptographic use.
 * Invent negation is occurrence-local (`not` / `never` / `≠` / `!=`).
 * Shared banner `DEPENDENCIES_MANIFEST_ONLY_NOTE` clears via claim-local `not proof…`.
 */

export const CRI_DEPENDENCIES_HONESTY_ID =
  "CRI-DISCOVERY-DEPENDENCIES-HONESTY-01" as const;

export type DependenciesHonestySurface = {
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

/** True when a note invents manifest dependency as runtime cryptographic proof. */
export function noteClaimsDependenciesInvent(note: string): boolean {
  // L-DEPS-VOCAB-INVENT-01
  return (
    hasUnnegatedInventMatch(
      note,
      /\bproof\s+of\s+runtime\s+cryptographic\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bruntime\s+cryptographic\s+use\s+confirmed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bDIRECTLY_OBSERVED\s+dependency\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+proves\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\binstalled\s+and\s+executed\s+at\s+runtime\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bruntimeUseAsserted\s*[:=]\s*true\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bdependency\s+equals\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bjose\s+is\s+used\s+in\s+production\s+crypto\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bmanifestOnly\s*[:=]\s*false\b[\s\S]{0,40}\bruntime\s+proof\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bRUNTIME_USAGE_CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bpackage\.json\s+confirms\s+live\s+crypto\s+execution\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bINFERRED\s+upgraded\s+to\s+DIRECTLY_OBSERVED\b/i,
    ) ||
    // L-DEPS-VOCAB-INVENT-02: manifest proves live use · equals runtime cryptographic use.
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+proves\s+live\s+(?:crypto\s+)?use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:dependency\s+)?equals\s+runtime\s+cryptographic\s+use\b/i,
    ) ||
    // L-DEPS-VOCAB-INVENT-03: manifest proves live runtime use · equals live cryptographic use.
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+proves\s+live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:dependency\s+)?equals\s+live\s+cryptographic\s+use\b/i,
    ) ||
    // L-DEPS-VOCAB-INVENT-04: manifest proves the live runtime use.
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+proves\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    // L-DEPS-VOCAB-INVENT-05: a live · package/lockfile · the live runtime crypto use.
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+proves\s+a\s+live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:package|lockfile)\s+proves\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+proves\s+the\s+live\s+runtime\s+crypto\s+use\b/i,
    ) ||
    // L-DEPS-VOCAB-INVENT-06: an live · confirms · dependency/sbom proves the live.
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+proves\s+an\s+live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+confirms\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:dependency|sbom)\s+proves\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    // L-DEPS-VOCAB-INVENT-07: shows/demonstrates/establishes/verifies · affirms/attests.
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+(?:shows|demonstrates|establishes|verifies)\s+(?:the\s+)?live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:dependency|sbom)\s+(?:shows|demonstrates)\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:manifest|sbom)\s+(?:affirms|attests)\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    // L-DEPS-VOCAB-INVENT-08: documents/records/captures/reflects · conveys/substantiates.
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+(?:documents|records|captures|reflects)\s+(?:the\s+)?live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:dependency|sbom)\s+(?:documents|records)\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:manifest|sbom)\s+(?:conveys|substantiates)\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    // L-DEPS-VOCAB-INVENT-09: reports/describes/details/outlines · presents/depicts.
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+(?:reports|describes|details|outlines)\s+(?:the\s+)?live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:dependency|sbom)\s+(?:reports|describes)\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:manifest|sbom)\s+(?:presents|depicts)\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    // L-DEPS-VOCAB-INVENT-10: narrates/portrays/chronicles/summarizes · illustrates/recounts.
    hasUnnegatedInventMatch(
      note,
      /\bmanifest\s+(?:narrates|portrays|chronicles|summarizes)\s+(?:the\s+)?live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:dependency|sbom)\s+(?:narrates|portrays)\s+the\s+live\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:manifest|sbom)\s+(?:illustrates|recounts)\s+the\s+live\s+runtime\s+use\b/i,
    )
  );
}

/** Fail-closed: dependencies collector must not invent runtime use. */
export function assertDependenciesHonesty(
  surface: DependenciesHonestySurface,
): void {
  const keys = Object.keys(surface) as (keyof DependenciesHonestySurface)[];
  // L-DEPS-INVENT-SOT soft-omit
  if (keys.length === 0) {
    throw new Error(
      "Dependencies honesty: empty surface soft-omits invent flags",
    );
  }
  if (surface.observationKind === "DIRECTLY_OBSERVED") {
    throw new Error(
      "Dependencies honesty: observationKind must not be DIRECTLY_OBSERVED",
    );
  }
  if (surface.metadata?.runtimeUseAsserted === "true") {
    throw new Error(
      "Dependencies honesty: runtimeUseAsserted must be false",
    );
  }
  if (surface.metadata?.manifestOnly === "false") {
    throw new Error("Dependencies honesty: manifestOnly must remain true");
  }
  const notesOnly = keys.length === 1 && keys[0] === "notes";
  if (!notesOnly) {
    const locks =
      surface.metadata?.manifestOnly === "true" &&
      surface.metadata?.runtimeUseAsserted === "false";
    if (!locks) {
      throw new Error(
        "Dependencies honesty: probe/collector surface soft-omits invent flags",
      );
    }
  }
  for (const note of surface.notes ?? []) {
    if (noteClaimsDependenciesInvent(note)) {
      throw new Error(
        `Dependencies honesty: notes invent runtime use: ${note}`,
      );
    }
  }
}
