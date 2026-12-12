/**
 * CRI-TLS-DECLARED-HONESTY-01 — R6 TLS declared-config honesty.
 *
 * `tls-config`, `apache-tls`, and `kubernetes-tls` parse filesystem manifests
 * only: declared config ≠ negotiated handshake; filesystem K8s Secrets ≠ live
 * cluster API; path refs are not opened. Claim-local invent negation only.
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

/** Negotiated / handshake invent cleared only by claim-local not. */
function negotiatedTlsNegated(note: string): boolean {
  return (
    /\bnot\s+negotiated(?:\s+(?:handshake\s+)?(?:TLS|crypto))?\b/i.test(note) ||
    /\bnot\s+handshake\b/i.test(note) ||
    /(?:≠|!=).{0,40}\b(?:handshake|negotiated)\b/i.test(note)
  );
}

/** Live K8s / cluster invent cleared only by claim-local not. */
function liveK8sNegated(note: string): boolean {
  return (
    /\bnot\s+(?:a\s+)?live\s+Kubernetes(?:\s+API)?\b/i.test(note) ||
    /\bnot\s+(?:a\s+)?live\s+cluster(?:\s+inventory)?\b/i.test(note) ||
    /(?:≠|!=).{0,40}\b(?:live\s+Kubernetes|live\s+cluster)\b/i.test(note)
  );
}

/** Opened path/key invent cleared only by claim-local not. */
function pathsOpenedNegated(note: string): boolean {
  return (
    /\bnot\s+opened\b/i.test(note) ||
    /\bpaths?\s+are\s+not\s+opened\b/i.test(note) ||
    /\bnever\s+opened\b/i.test(note) ||
    /\bnever\s+decoded\b/i.test(note)
  );
}

/** Hardware HSM invent cleared only by claim-local not. */
function hardwareHsmNegated(note: string): boolean {
  return (
    /\bnot\s+HARDWARE-VERIFIED\b/i.test(note) ||
    /\bnot\s+(?:a\s+)?(?:physical HSM|hardware(?:\s+HSM)?|hardware module)\b/i.test(
      note,
    )
  );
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

  if (
    /\bDIRECTLY_OBSERVED\b/i.test(note) &&
    !/\bnot\s+DIRECTLY_OBSERVED\b/i.test(note)
  ) {
    return true;
  }

  if (
    (/\b(?:is|as)\s+negotiated\b/i.test(note) ||
      /\bnegotiated\s+handshake\b/i.test(note) ||
      /\bnegotiated\s+TLS\b/i.test(note)) &&
    !negotiatedTlsNegated(note)
  ) {
    return true;
  }

  if (
    (/\b(?:is|as)\s+live\s+(?:Kubernetes(?:\s+API)?|cluster)\b/i.test(note) ||
      /\blive\s+Kubernetes\s+API\b/i.test(note) ||
      /\blive\s+cluster\s+inventory\b/i.test(note)) &&
    !liveK8sNegated(note)
  ) {
    return true;
  }

  if (
    (/\b(?:opened|decoded)\s+(?:the\s+)?(?:private[- ]?key|tls\.key)\b/i.test(
      note,
    ) ||
      /\bprivate[- ]?key\s+(?:opened|decoded)\b/i.test(note) ||
      /\bcert(?:ificate)?\/key\s+paths?\s+opened\b/i.test(note)) &&
    !pathsOpenedNegated(note)
  ) {
    return true;
  }

  if (
    (/\bHARDWARE-VERIFIED\b/i.test(note) ||
      /\b(?:physical HSM|hardware module)\b/i.test(note) ||
      /\bis\s+hardware[- ]backed\b/i.test(note)) &&
    !hardwareHsmNegated(note)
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
