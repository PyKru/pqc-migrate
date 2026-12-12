/**
 * CRI-OPENSSL-HONESTY-01 — R10 OpenSSL classical≠PQ / detect≠execute honesty.
 *
 * OpenSSL classical probe and OQS detection never invent:
 * - PQC executing through OpenSSL by default
 * - FIPS 140-3 module validation (noble-fips-algorithms is a legacy alias only)
 * - oqsDetectionChangesDispatch
 * - whole-product FIPS 140-3
 *
 * Invent negation is occurrence-local (same class as TLS L-TLS-SAME-CLAIM-NEGATION-MASK).
 */

import {
  ACTIVE_PQC_EXECUTION_BACKEND,
  LEGACY_PQC_BACKEND_ALIAS,
} from "./execution-backend";

export const CRI_OPENSSL_HONESTY_ID = "CRI-OPENSSL-HONESTY-01" as const;

export const OPENSSL_CLASSICAL_NOT_PQC_NOTE =
  "OpenSSL classical probe ≠ PQC execution — ML-KEM/ML-DSA dispatch to @noble/post-quantum" as const;

export const OPENSSL_DETECT_NOT_EXECUTE_NOTE =
  "OQS/oqs-provider detection ≠ execution — oqsDetectionChangesDispatch:false; not OpenSSL PQ dispatch" as const;

export const OPENSSL_NOBLE_ALIAS_NOT_FIPS_NOTE =
  "Legacy alias noble-fips-algorithms ≠ FIPS 140-3 module validation — fips1403ModuleValidated:false; not FIPS 140-3 validated" as const;

export const OPENSSL_PQ_EXEC_OPT_IN_NOTE =
  "OpenSSL PQ execution requires PQC_OPENSSL_PQ_EXEC=1 or true opt-in — default dispatch unchanged; not executedThroughOpenSsl by default" as const;

/** L-OPENSSL-OPTIN-TOKEN-SPLIT: honesty + exec agree that `1` and `true` both opt in. */
export function isOpenSslPqExecOptIn(
  value: string | undefined = process.env.PQC_OPENSSL_PQ_EXEC,
): boolean {
  return value === "1" || value === "true";
}

export function openSslHonestyBanners(): string[] {
  return [
    OPENSSL_CLASSICAL_NOT_PQC_NOTE,
    OPENSSL_DETECT_NOT_EXECUTE_NOTE,
    OPENSSL_NOBLE_ALIAS_NOT_FIPS_NOTE,
    OPENSSL_PQ_EXEC_OPT_IN_NOTE,
  ];
}

export type OpenSslHonestySurface = {
  pqcBackend?: string;
  pqcBackendLegacyAlias?: string;
  fips1403ModuleValidated?: boolean;
  oqsDetectionChangesDispatch?: boolean;
  oqsDetected?: boolean;
  executedThroughOpenSsl?: boolean;
  /** True when operator set PQC_OPENSSL_PQ_EXEC to `1` or `true`. */
  openSslPqExecOptIn?: boolean;
  wholeProductFips1403Claimed?: boolean;
  notes?: string[];
};

/**
 * True when the invent match at `matchIndex` is immediately preceded by
 * claim-local `not` / `not a` / `never` / `without` / `≠` / `!=` / hyphenated
 * `not-` (occurrence-local; L-OPENSSL-ALT-NEGATION-VOCAB parity with TLS).
 */
function matchLocallyNegated(note: string, matchIndex: number): boolean {
  const before = note.slice(0, matchIndex);
  return /(?:^|[\s;:—,\-(])(?:not\s+(?:a\s+)?|never\s+|without\s+|not-|(?:≠|!=)\s*)$/i.test(
    before,
  );
}

function hasUnnegatedInventMatch(note: string, pattern: RegExp): boolean {
  const flags = pattern.flags.includes("g")
    ? pattern.flags
    : `${pattern.flags}g`;
  const re = new RegExp(pattern.source, flags);
  for (const match of note.matchAll(re)) {
    if (match.index === undefined) continue;
    if (!matchLocallyNegated(note, match.index)) return true;
  }
  return false;
}

/**
 * True when a note invents OpenSSL-as-PQ-exec / FIPS module / detect⇒dispatch.
 * Shared honesty banners are non-invent by identity.
 * Negation is occurrence-local — earlier same-claim `not`/`≠` does not clear a
 * later inventing clause.
 */
export function noteClaimsOpenSslInvent(note: string): boolean {
  if (
    note === OPENSSL_CLASSICAL_NOT_PQC_NOTE ||
    note === OPENSSL_DETECT_NOT_EXECUTE_NOTE ||
    note === OPENSSL_NOBLE_ALIAS_NOT_FIPS_NOTE ||
    note === OPENSSL_PQ_EXEC_OPT_IN_NOTE
  ) {
    return false;
  }

  // FIPS 140-3 module invent paraphrases (positive claims only).
  if (
    hasUnnegatedInventMatch(
      note,
      /\bFIPS\s*140-3\s+(?:module\s+)?(?:is\s+|has\s+been\s+)?validated\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bFIPS\s*140-3\s+certified\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bFIPS\s*140-3\s+(?:module\s+)?validation\s+complete\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bFIPS\s*140-3\s+validation\s+passed\b/i,
    ) ||
    // Under-FIPS module tense family (L-OPENSSL-MODULE-TENSE-UNDER / HAVE-BEEN / WERE):
    // is|are|was|were|has been|have been|will be|got (+ bare validated).
    hasUnnegatedInventMatch(
      note,
      /\bmodules?\s+(?:(?:is|are|was|were|has\s+been|have\s+been|will\s+be|got)\s+)?validated\s+under\s+FIPS\s*140-3\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bis\s+FIPS\s*140-3\b/i) ||
    hasUnnegatedInventMatch(note, /\bfips1403ModuleValidated\s*[:=]\s*true\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bnoble-fips-algorithms\b[\s\S]{0,40}\bis\s+FIPS\s*140-3\b/i,
    )
  ) {
    return true;
  }

  if (
    hasUnnegatedInventMatch(
      note,
      /\bwhole[- ]product\s+FIPS(?:\s*140-3)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bFIPS(?:\s*140-3)?\s+whole[- ]product\b/i,
    )
  ) {
    return true;
  }

  // Detect ⇒ dispatch invent.
  if (
    hasUnnegatedInventMatch(
      note,
      /\boqsDetectionChangesDispatch\s*[:=]\s*true\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOQS\b[\s\S]{0,40}\b(?:is|as)\s+(?:the\s+)?(?:execution|dispatch)\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bdetection\s+changes\s+dispatch\b/i)
  ) {
    return true;
  }

  // OpenSSL PQ dispatch / execute-through invent (mission + residual vocab).
  if (
    hasUnnegatedInventMatch(note, /\bOpenSSL\s+PQ\s+dispatch\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bdefault\s+OpenSSL\s+PQ\s+dispatch\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bdispatch(?:es|ing)?\s+through\s+OpenSSL\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bexecut(?:es|ing)\s+through\s+OpenSSL\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+classical\s+probe\s*=\s*PQC\s+execution\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+is\s+(?:the|our|my|a)\s+PQC\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bML-(?:KEM|DSA)\s+runs\s+(?:via|through)\s+OpenSSL\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bML-(?:KEM|DSA)\s+(?:is\s+)?executed\s+(?:via|through)\s+OpenSSL\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\busing\s+(?:the\s+)?oqs[- ]?provider\s+for\s+PQ\s+execution\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bPQC\s+(?:is\s+|gets\s+)?executed\s+by\s+OpenSSL\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+executes\s+(?:the\s+|all\s+)?PQC\b/i,
    )
  ) {
    return true;
  }

  if (
    hasUnnegatedInventMatch(note, /\bexecutedThroughOpenSsl\s*[:=]\s*true\b/i) ||
    hasUnnegatedInventMatch(note, /\bexecutedThroughOpenSsl\s+enabled\b/i) ||
    hasUnnegatedInventMatch(note, /\bPQC\s+executes?\s+through\s+OpenSSL\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:is\s+)?executed\s+(?:via|through)\s+OpenSSL\b/i,
    )
  ) {
    return true;
  }

  if (
    hasUnnegatedInventMatch(
      note,
      /\bpqcBackend\s*[:=]\s*external-oqs-provider\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bpqcBackend\s+(?:is|set\s+to|equals)\s+external-oqs-provider\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bexternal-oqs-provider\s+is\s+active\b/i,
    )
  ) {
    return true;
  }

  return false;
}

/** Fail-closed: OpenSSL probe / interop surfaces must not invent PQ-exec / FIPS module. */
export function assertOpenSslHonesty(surface: OpenSslHonestySurface): void {
  const keys = Object.keys(surface) as (keyof OpenSslHonestySurface)[];
  // L-OPENSSL-ASSERT-SOFT-OMIT: empty `{}` must not soft-pass invent locks.
  if (keys.length === 0) {
    throw new Error(
      "OpenSSL honesty: empty surface soft-omits invent flags",
    );
  }
  const notesOnly = keys.length === 1 && keys[0] === "notes";

  if (
    surface.pqcBackend !== undefined &&
    surface.pqcBackend !== ACTIVE_PQC_EXECUTION_BACKEND &&
    surface.pqcBackend !== LEGACY_PQC_BACKEND_ALIAS
  ) {
    throw new Error(
      `OpenSSL honesty: pqcBackend must be ${ACTIVE_PQC_EXECUTION_BACKEND} (or legacy alias), got ${surface.pqcBackend}`,
    );
  }
  if (!notesOnly) {
    // Probe-shaped / flag surfaces require invent locks explicitly false.
    if (surface.fips1403ModuleValidated !== false) {
      throw new Error(
        "OpenSSL honesty: fips1403ModuleValidated must be false",
      );
    }
    if (surface.oqsDetectionChangesDispatch !== false) {
      throw new Error(
        "OpenSSL honesty: oqsDetectionChangesDispatch must be false",
      );
    }
    if (surface.wholeProductFips1403Claimed !== false) {
      throw new Error(
        "OpenSSL honesty: wholeProductFips1403Claimed must be false",
      );
    }
  } else {
    if (surface.fips1403ModuleValidated === true) {
      throw new Error(
        "OpenSSL honesty: fips1403ModuleValidated must be false",
      );
    }
    if (surface.oqsDetectionChangesDispatch === true) {
      throw new Error(
        "OpenSSL honesty: oqsDetectionChangesDispatch must be false",
      );
    }
    if (surface.wholeProductFips1403Claimed === true) {
      throw new Error(
        "OpenSSL honesty: wholeProductFips1403Claimed must be false",
      );
    }
  }
  if (
    surface.executedThroughOpenSsl === true &&
    surface.openSslPqExecOptIn !== true
  ) {
    throw new Error(
      "OpenSSL honesty: executedThroughOpenSsl requires PQC_OPENSSL_PQ_EXEC opt-in",
    );
  }
  for (const note of surface.notes ?? []) {
    if (noteClaimsOpenSslInvent(note)) {
      throw new Error(
        `OpenSSL honesty: notes invent PQ-exec/FIPS/dispatch: ${note}`,
      );
    }
  }
}
