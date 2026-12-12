/**
 * CRI-DISCOVERY-PASSIVE-NETWORK-HONESTY-01 — R6 passive telemetry≠live invent.
 *
 * Local passive telemetry never invents live capture / decryption / runtime proof.
 * Invent negation is occurrence-local (`not` / `never` / `≠` / `!=`).
 * Shared banner `PASSIVE_TELEMETRY_ONLY_NOTE` clears via claim-local `not live…`.
 */

export const CRI_PASSIVE_NETWORK_HONESTY_ID =
  "CRI-DISCOVERY-PASSIVE-NETWORK-HONESTY-01" as const;

export type PassiveNetworkHonestySurface = {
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

/** True when a note invents passive telemetry as live capture / runtime proof. */
export function noteClaimsPassiveNetworkInvent(note: string): boolean {
  // L-PASSIVE-VOCAB-INVENT-01
  return (
    hasUnnegatedInventMatch(note, /\blive\s+capture\s+completed\b/i) ||
    hasUnnegatedInventMatch(note, /\bliveCapture\s*[:=]\s*true\b/i) ||
    hasUnnegatedInventMatch(note, /\bDIRECTLY_OBSERVED\s+from\s+wire\b/i) ||
    hasUnnegatedInventMatch(note, /\bcomplete\s+network\s+inventory\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bruntime\s+cryptographic\s+use\s+confirmed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bpassive\s+telemetry\s+equals\s+live\s+capture\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bnegotiated\s+handshake\s+from\s+live\s+capture\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bestate-complete\s+TLS\s+inventory\b/i) ||
    hasUnnegatedInventMatch(note, /\bruntimeUseAsserted\s*[:=]\s*true\b/i) ||
    hasUnnegatedInventMatch(note, /\bdecrypted\s+session\s+observed\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\blive\s+packet\s+capture\s+proves\s+runtime\s+use\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bpassiveOnly\s*[:=]\s*false\b[\s\S]{0,40}\blive\s+capture\b/i,
    ) ||
    // L-PASSIVE-VOCAB-INVENT-02: live capture done/finished · wire capture completed.
    hasUnnegatedInventMatch(note, /\blive\s+capture\s+(?:done|finished)\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:passive\s+)?wire\s+capture\s+completed\b/i,
    ) ||
    // L-PASSIVE-VOCAB-INVENT-03: live capture complete · wire capture finished.
    hasUnnegatedInventMatch(note, /\blive\s+capture\s+complete\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:passive\s+)?wire\s+capture\s+finished\b/i,
    ) ||
    // L-PASSIVE-VOCAB-INVENT-04: live capture is complete · wire capture is finished.
    hasUnnegatedInventMatch(note, /\blive\s+capture\s+is\s+complete\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:passive\s+)?wire\s+capture\s+is\s+finished\b/i,
    ) ||
    // L-PASSIVE-VOCAB-INVENT-05: remains/got/shall be complete · remains/got finished.
    hasUnnegatedInventMatch(
      note,
      /\blive\s+capture\s+(?:remains|got|shall\s+be)\s+complete\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:passive\s+)?wire\s+capture\s+(?:remains|got)\s+finished\b/i,
    ) ||
    // L-PASSIVE-VOCAB-INVENT-06: stays/becomes/must be complete · stays/becomes finished.
    hasUnnegatedInventMatch(
      note,
      /\blive\s+capture\s+(?:stays|becomes|must\s+be)\s+complete\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:passive\s+)?wire\s+capture\s+(?:stays|becomes)\s+finished\b/i,
    ) ||
    // L-PASSIVE-VOCAB-INVENT-07: will remain/proves/turns into/already is complete · will remain/proves/turns into/must be finished.
    hasUnnegatedInventMatch(
      note,
      /\blive\s+capture\s+(?:will\s+remain|proves|turns\s+into|already\s+is)\s+complete\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:passive\s+)?wire\s+capture\s+(?:will\s+remain|proves|turns\s+into|must\s+be)\s+finished\b/i,
    ) ||
    // L-PASSIVE-VOCAB-INVENT-08: ends up/proves to be/will stay/is sure to be complete · same for finished.
    hasUnnegatedInventMatch(
      note,
      /\blive\s+capture\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|is\s+sure\s+to\s+be)\s+complete\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:passive\s+)?wire\s+capture\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|is\s+sure\s+to\s+be)\s+finished\b/i,
    ) ||
    // L-PASSIVE-VOCAB-INVENT-09: comes out/turns out/finishes as/shall stay complete · same for finished.
    hasUnnegatedInventMatch(
      note,
      /\blive\s+capture\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+complete\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:passive\s+)?wire\s+capture\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+finished\b/i,
    )
  );
}

/** Fail-closed: passive-network collector must not invent live capture. */
export function assertPassiveNetworkHonesty(
  surface: PassiveNetworkHonestySurface,
): void {
  const keys = Object.keys(surface) as (keyof PassiveNetworkHonestySurface)[];
  // L-PASSIVE-INVENT-SOT soft-omit
  if (keys.length === 0) {
    throw new Error(
      "Passive-network honesty: empty surface soft-omits invent flags",
    );
  }
  if (surface.observationKind === "DIRECTLY_OBSERVED") {
    throw new Error(
      "Passive-network honesty: observationKind must not be DIRECTLY_OBSERVED",
    );
  }
  if (surface.metadata?.runtimeUseAsserted === "true") {
    throw new Error(
      "Passive-network honesty: runtimeUseAsserted must be false",
    );
  }
  if (surface.metadata?.liveCapture === "true") {
    throw new Error("Passive-network honesty: liveCapture must be false");
  }
  if (surface.metadata?.passiveOnly === "false") {
    throw new Error("Passive-network honesty: passiveOnly must remain true");
  }
  const notesOnly = keys.length === 1 && keys[0] === "notes";
  if (!notesOnly) {
    const locks =
      surface.metadata?.passiveOnly === "true" &&
      surface.metadata?.liveCapture === "false" &&
      surface.metadata?.runtimeUseAsserted === "false";
    if (!locks) {
      throw new Error(
        "Passive-network honesty: probe/collector surface soft-omits invent flags",
      );
    }
  }
  for (const note of surface.notes ?? []) {
    if (noteClaimsPassiveNetworkInvent(note)) {
      throw new Error(
        `Passive-network honesty: notes invent live/runtime: ${note}`,
      );
    }
  }
}
