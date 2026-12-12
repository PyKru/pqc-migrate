/**
 * CRI-TLS-DECLARED-HONESTY-01 — R6 TLS declared-config honesty.
 *
 * `tls-config`, `apache-tls`, and `kubernetes-tls` parse filesystem manifests
 * only: declared config ≠ negotiated handshake; filesystem K8s Secrets ≠ live
 * cluster API; path refs are not opened.
 *
 * Invent negation is **occurrence-local** (L-TLS-SAME-CLAIM-NEGATION-MASK):
 * an earlier `not …` / `≠ …` of the same claim family must not clear a later
 * inventing clause in the same note.
 */

export const CRI_TLS_DECLARED_HONESTY_ID =
  "CRI-TLS-DECLARED-HONESTY-01" as const;

export const TLS_DECLARED_CONFIG_ONLY_NOTE =
  "Declared TLS configuration only — not negotiated handshake crypto, not live cluster inventory" as const;

export const TLS_FILESYSTEM_K8S_ONLY_NOTE =
  "Filesystem kubernetes.io/tls Secret manifest only — not live Kubernetes API inventory" as const;

export const TLS_PATH_REFS_NOT_OPENED_NOTE =
  "Certificate/key path refs are declared only — paths are not opened" as const;

export type TlsDeclaredCollectorId =
  | "tls-config"
  | "apache-tls"
  | "kubernetes-tls";

export const TLS_DECLARED_COLLECTOR_IDS: readonly TlsDeclaredCollectorId[] = [
  "tls-config",
  "apache-tls",
  "kubernetes-tls",
] as const;

export type TlsDeclaredHonestyMetadata = {
  declaredConfigOnly: "true";
  negotiatedTlsAsserted: "false";
  liveK8sApiAsserted: "false";
  certOrKeyPathsOpened: "false";
  runtimeUseAsserted: "false";
};

export function tlsDeclaredHonestyMetadata(): TlsDeclaredHonestyMetadata {
  return {
    declaredConfigOnly: "true",
    negotiatedTlsAsserted: "false",
    liveK8sApiAsserted: "false",
    certOrKeyPathsOpened: "false",
    runtimeUseAsserted: "false",
  };
}

export function tlsDeclaredHonestyNotes(
  collectorId: TlsDeclaredCollectorId,
): string[] {
  if (collectorId === "kubernetes-tls") {
    return [TLS_FILESYSTEM_K8S_ONLY_NOTE, TLS_DECLARED_CONFIG_ONLY_NOTE];
  }
  return [TLS_DECLARED_CONFIG_ONLY_NOTE, TLS_PATH_REFS_NOT_OPENED_NOTE];
}

/**
 * True when the invent match at `matchIndex` is immediately preceded by
 * claim-local `not` / `not a` / `never` / `without` / `≠` / `!=` / hyphenated
 * `not-` (occurrence-local only; L-TLS-ALT-NEGATION-VOCAB).
 */
function matchLocallyNegated(note: string, matchIndex: number): boolean {
  const before = note.slice(0, matchIndex);
  return /(?:^|[\s;:—,\-(])(?:not\s+(?:a\s+)?|never\s+|without\s+|not-|(?:≠|!=)\s*)$/i.test(
    before,
  );
}

/** True when any regex match in `note` is an unnegated invent occurrence. */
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
 * True when a note invents negotiated TLS / live K8s / opened keys / hardware HSM.
 * Shared honesty banners are non-invent by identity.
 */
export function noteClaimsTlsDeclaredInvent(note: string): boolean {
  if (
    note === TLS_DECLARED_CONFIG_ONLY_NOTE ||
    note === TLS_FILESYSTEM_K8S_ONLY_NOTE ||
    note === TLS_PATH_REFS_NOT_OPENED_NOTE
  ) {
    return false;
  }

  if (hasUnnegatedInventMatch(note, /\bDIRECTLY_OBSERVED\b/i)) {
    return true;
  }

  if (
    hasUnnegatedInventMatch(note, /\b(?:is|as)\s+negotiated\b/i) ||
    hasUnnegatedInventMatch(note, /\bnegotiated\s+handshake\b/i) ||
    hasUnnegatedInventMatch(note, /\bnegotiated\s+TLS\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+was\s+(?:(?:successfully|fully)\s+)?negotiated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+has\s+been\s+(?:(?:successfully|fully)\s+)?negotiated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:successfully|fully)\s+negotiated\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-4: negotiation/handshake succeeded|completed.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+(?:succeeded|completed)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+(?:succeeded|completed)(?:\s+successfully)?\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-5: has succeeded/completed · finished · word-order.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+has\s+(?:succeeded|completed)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+has\s+(?:succeeded|completed)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+successfully\s+completed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+finished\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+finished(?:\s+successfully)?\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-6: truncated succeed · has/was finished · these/those.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+has\s+finished(?:\s+successfully)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+has\s+finished(?:\s+successfully)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+was\s+finished(?:\s+successfully)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+was\s+finished(?:\s+successfully)?\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-7: succeeds · did/got finish(ed) · plural certificate files.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+succeeds\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+succeeds\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+did\s+finish(?:\s+successfully)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+did\s+finish(?:\s+successfully)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+got\s+finished(?:\s+successfully)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+got\s+finished(?:\s+successfully)?\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-8: does succeed/finish · has got finished.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+does\s+(?:succeed|finish)(?:\s+successfully)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+does\s+(?:succeed|finish)(?:\s+successfully)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+handshake\s+has\s+got\s+finished(?:\s+successfully)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+negotiation\s+has\s+got\s+finished(?:\s+successfully)?\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-9: will succeed|finish.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+will\s+(?:succeed|finish)(?:\s+successfully)?\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-10: is going to succeed · shall succeed|finish.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+is\s+going\s+to\s+(?:succeed|finish)(?:\s+successfully)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+shall\s+(?:succeed|finish)(?:\s+successfully)?\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-11: remains successful · about to/must succeed · will complete.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+remains\s+successful\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+is\s+about\s+to\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+must\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+will\s+complete(?:\s+successfully)?\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-12: becomes/stays successful · sure to/guaranteed · will have succeeded.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+(?:becomes|stays)\s+successful\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+is\s+sure\s+to\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+is\s+guaranteed\s+to\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+will\s+have\s+succeeded\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-13: turns into/will remain/proves/must be successful · bound to/certain to · shall have succeeded.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+(?:turns\s+into|will\s+remain|proves|must\s+be)\s+successful\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+is\s+bound\s+to\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+is\s+certain\s+to\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+shall\s+have\s+succeeded\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-14: ends up/proves to be/will stay/is sure to be successful · destined to/expected to · must have succeeded.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|is\s+sure\s+to\s+be)\s+successful\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+is\s+destined\s+to\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+is\s+expected\s+to\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+must\s+have\s+succeeded\b/i,
    ) ||
    // L-TLS-VOCAB-NEARMISS-15: comes out/turns out/finishes as/shall stay successful · poised to/primed to · ought to have succeeded.
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+successful\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+is\s+poised\s+to\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+is\s+primed\s+to\s+succeed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bTLS\s+(?:negotiation|handshake)\s+ought\s+to\s+have\s+succeeded\b/i,
    )
  ) {
    return true;
  }

  if (
    hasUnnegatedInventMatch(
      note,
      /\b(?:is|as)\s+live\s+(?:Kubernetes(?:\s+API)?|cluster)\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\blive\s+Kubernetes\s+API\b/i) ||
    hasUnnegatedInventMatch(note, /\blive\s+K8s\s+API\b/i) ||
    hasUnnegatedInventMatch(note, /\blive\s+cluster\s+inventory\b/i)
  ) {
    return true;
  }

  if (
    hasUnnegatedInventMatch(
      note,
      /\b(?:opened|decoded)\s+(?:the\s+)?(?:private[- ]?key|tls\.key)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bprivate[- ]?key\s+(?:opened|decoded)\b/i,
    ) ||
    // Cert-file invent: optional article/possessive (+ ones/yours/this/that/these/those).
    // L-TLS-VOCAB-NEARMISS-7/8: plural certificate(s)/cert files retained.
    hasUnnegatedInventMatch(
      note,
      /\bopened\s+(?:(?:the|a|an|our|my|their|your|its|his|her|ones|yours|this|that|these|those)\s+)?(?:certs?|certificates?)\s+files?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:certs?|certificate)\s+file\s+was\s+opened\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bcert(?:ificate)?\/key\s+paths?\s+opened\b/i,
    )
  ) {
    return true;
  }

  if (
    hasUnnegatedInventMatch(note, /\bHARDWARE-VERIFIED\b/i) ||
    hasUnnegatedInventMatch(note, /\b(?:physical HSM|hardware module)\b/i) ||
    hasUnnegatedInventMatch(note, /\bis\s+hardware[- ]backed\b/i)
  ) {
    return true;
  }

  return false;
}

export type TlsDeclaredHonestySurface = {
  collectorId?: TlsDeclaredCollectorId | string;
  observationKind?: string;
  discoverySources?: string[];
  metadata?: Record<string, string | undefined>;
  notes?: string[];
};

export function isTlsDeclaredCollectorSource(
  sources: string[] | undefined,
): boolean {
  if (!sources?.length) return false;
  return sources.some((s) =>
    (TLS_DECLARED_COLLECTOR_IDS as readonly string[]).includes(s),
  );
}

/** Fail-closed: TLS declared collectors must not invent negotiated/live/opened/HSM. */
export function assertTlsDeclaredHonesty(
  surface: TlsDeclaredHonestySurface,
): void {
  const keys = Object.keys(surface) as (keyof TlsDeclaredHonestySurface)[];
  // L-TLS-ASSERT-SOFT-OMIT: empty `{}` must not soft-pass invent locks.
  if (keys.length === 0) {
    throw new Error(
      "TLS declared honesty: empty surface soft-omits invent flags",
    );
  }

  const sources = surface.discoverySources ?? [];
  const collector =
    surface.collectorId ??
    sources.find((s) =>
      (TLS_DECLARED_COLLECTOR_IDS as readonly string[]).includes(s),
    );
  if (
    !collector ||
    !(TLS_DECLARED_COLLECTOR_IDS as readonly string[]).includes(collector)
  ) {
    return;
  }

  if (surface.observationKind === "DIRECTLY_OBSERVED") {
    throw new Error(
      "TLS declared honesty: observationKind must not be DIRECTLY_OBSERVED",
    );
  }
  if (surface.metadata?.declaredConfigOnly === "false") {
    throw new Error(
      "TLS declared honesty: declaredConfigOnly must remain true",
    );
  }
  if (surface.metadata?.negotiatedTlsAsserted === "true") {
    throw new Error(
      "TLS declared honesty: negotiatedTlsAsserted must be false",
    );
  }
  if (surface.metadata?.liveK8sApiAsserted === "true") {
    throw new Error("TLS declared honesty: liveK8sApiAsserted must be false");
  }
  if (surface.metadata?.certOrKeyPathsOpened === "true") {
    throw new Error(
      "TLS declared honesty: certOrKeyPathsOpened must be false",
    );
  }
  if (surface.metadata?.runtimeUseAsserted === "true") {
    throw new Error("TLS declared honesty: runtimeUseAsserted must be false");
  }

  const identityOnly = keys.every(
    (k) =>
      k === "notes" ||
      k === "collectorId" ||
      k === "discoverySources",
  );
  const notesOnly = identityOnly && keys.includes("notes");
  // Probe/collector surfaces require invent metadata locks explicitly false.
  if (!notesOnly) {
    const locks =
      surface.metadata?.declaredConfigOnly === "true" &&
      surface.metadata?.negotiatedTlsAsserted === "false" &&
      surface.metadata?.liveK8sApiAsserted === "false" &&
      surface.metadata?.certOrKeyPathsOpened === "false";
    if (!locks) {
      throw new Error(
        "TLS declared honesty: probe/collector surface soft-omits invent flags",
      );
    }
  }

  for (const note of surface.notes ?? []) {
    if (noteClaimsTlsDeclaredInvent(note)) {
      throw new Error(
        `TLS declared honesty: notes invent negotiated/live/opened/HSM: ${note}`,
      );
    }
  }
}

/** Assert every TLS-declared asset in an inventory stays honest. */
export function assertTlsDeclaredInventoryHonesty(inventory: {
  assets: Array<{
    observationKind?: string;
    discoverySources?: string[];
    metadata?: Record<string, string | undefined>;
    evidence?: Array<{ notes?: string[]; observationKind?: string }>;
  }>;
}): void {
  for (const asset of inventory.assets) {
    if (!isTlsDeclaredCollectorSource(asset.discoverySources)) continue;
    const notes = asset.evidence?.flatMap((e) => e.notes ?? []) ?? [];
    assertTlsDeclaredHonesty({
      discoverySources: asset.discoverySources,
      observationKind: asset.observationKind,
      metadata: asset.metadata,
      notes,
    });
    for (const ev of asset.evidence ?? []) {
      if (ev.observationKind === "DIRECTLY_OBSERVED") {
        throw new Error(
          "TLS declared honesty: evidence observationKind must not be DIRECTLY_OBSERVED",
        );
      }
    }
  }
}
