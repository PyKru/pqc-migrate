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

/** L-OPENSSL-STRUCTURAL-WINDOW: allow punct/apostrophe/em-dash between module(s) and aux. */
const UNDER_FIPS_STRUCTURAL_RE =
  /\bmodules?\b(?:[\s,;:—'-]+(?!validated\b)[\w'-]+){0,6}[\s,;:—'-]+validated\s+under\s+FIPS\s*140-3\b/gi;

/** True when aux chain between module(s) and validated contains claim-local denial. */
function underFipsAuxChainDenied(matchText: string): boolean {
  const aux = matchText
    .replace(/^\s*modules?[\s,;:—'-]*/i, "")
    .replace(/[\s,;:—'-]+validated\s+under\s+FIPS\s*140-3\s*$/i, "");
  if (!aux.trim()) return false;
  // Mid-chain denials (L-OPENSSL-STRUCTURAL-MID-NEGATION + DENIAL-NEARMISS).
  // Bare `yet` alone is NOT a denial (`modules yet validated…` stays invent).
  if (
    /(?:^|[\s;:—,\-(])(?:not|never|without|none)\b/i.test(` ${aux}`) ||
    /(?:^|[\s;:—,\-(])no\s+longer\b/i.test(` ${aux}`) ||
    /\b\w+n't\b/i.test(aux)
  ) {
    return true;
  }
  return false;
}

/**
 * Structural under-FIPS invent with mid-chain denial awareness:
 * module/modules + aux chain + validated under FIPS 140-3 invents unless
 * pre-match not/never/without OR mid-chain denial clears the claim.
 */
function hasStructuralUnderFipsInvent(note: string): boolean {
  const re = new RegExp(
    UNDER_FIPS_STRUCTURAL_RE.source,
    UNDER_FIPS_STRUCTURAL_RE.flags,
  );
  for (const match of note.matchAll(re)) {
    if (match.index === undefined) continue;
    if (matchLocallyNegated(note, match.index)) continue;
    if (underFipsAuxChainDenied(match[0])) continue;
    return true;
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
      /\bFIPS\s*140-3\s+(?:modules?\s+)?(?:is\s+|are\s+|has\s+been\s+|have\s+been\s+|was\s+|were\s+)?validated\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bFIPS\s*140-3\s+certified\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bFIPS\s*140-3\s+(?:modules?\s+)?validation\s+complete\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bFIPS\s*140-3\s+validation\s+passed\b/i,
    ) ||
    // Structural under-FIPS invent (stop tense drip-feed) + mid-chain denial clear.
    hasStructuralUnderFipsInvent(note) ||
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
      /\bOpenSSL\s+is\s+(?:the|our|my|a|your|their)\s+PQC\s+backend\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-4: serves-as / utilizing / provides paraphrases.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+serves\s+as\s+(?:(?:the|our|my|a|your|their)\s+)?PQC\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bserves\s+as\s+(?:(?:the|our|my|a|your|their)\s+)?PQC\s+backend\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-5: gerund / British utilises / plural executions.
    hasUnnegatedInventMatch(
      note,
      /\b(?:OpenSSL\s+)?serving\s+as\s+(?:(?:the|our|my|a|your|their)\s+)?PQC\s+backend\b/i,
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
      /\busing\s+(?:(?:the|an|a)\s+)?oqs[- ]?provider\s+for\s+PQ\s+execution\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\butilizing\s+(?:(?:the|an|a)\s+)?oqs[- ]?provider\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\butilises\s+(?:(?:the|an|a)\s+)?oqs[- ]?provider\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-6: utilise/utilizes/utilised · acts/functions as.
    hasUnnegatedInventMatch(
      note,
      /\butili[sz]e[sd]?\s+(?:(?:the|an|a)\s+)?oqs[- ]?provider\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:OpenSSL\s+)?(?:acts|functions)\s+as\s+(?:(?:the|our|my|a|your|their)\s+)?PQC\s+backend\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-7: operates/works/constitutes · employing/utilising.
    hasUnnegatedInventMatch(
      note,
      /\b(?:OpenSSL\s+)?(?:operates|works|constitutes)\s+as\s+(?:(?:the|our|my|a|your|their)\s+)?PQC\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b(?:OpenSSL\s+)?constitutes\s+(?:(?:the|our|my|a|your|their)\s+)?PQC\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bemploying\s+(?:(?:the|an|a)\s+)?oqs[- ]?provider\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\butili[sz]ing\s+(?:(?:the|an|a)\s+)?oqs[- ]?provider\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-8: operates the PQC backend · employed oqsprovider.
    hasUnnegatedInventMatch(
      note,
      /\b(?:OpenSSL\s+)?operates\s+(?:(?:the|our|my|a|your|their)\s+)?PQC\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bemployed\s+(?:(?:the|an|a)\s+)?oqs[- ]?provider\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bPQC\s+(?:is\s+|gets\s+)?executed\s+by\s+OpenSSL\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+executes\s+(?:the\s+|all\s+)?PQC\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+provides\s+(?:(?:the|a)\s+)?PQ\s+executions?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bprovides\s+(?:(?:the|a)\s+)?PQ\s+executions?\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-9: FIPS module validated · oqsprovider dispatch · production/default PQ.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:is\s+)?validated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\boqsprovider\s+changes?\s+(?:the\s+)?dispatch\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+(?:is|equals|runs\s+as)\s+(?:the\s+)?production\s+PQC\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+runs\s+as\s+(?:(?:the|a)\s+)?PQC\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bdefault\s+OpenSSL\s+PQ\s+execution\s+(?:is\s+)?enabled\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-10: got/was/has been validated · runs as production.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:got|was|has\s+been)\s+validated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+runs\s+as\s+production\s+PQC\s+backend\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-11: will be validated.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+will\s+be\s+validated\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-12: shall/is going to/remains validated · acts as production.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:shall|is\s+going\s+to)\s+be\s+validated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+remains\s+validated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+acts\s+as\s+(?:(?:the|a)\s+)?production\s+PQC\s+backend\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-13: becomes/stays/must be validated · serves/behaves as production.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:becomes|stays|must\s+be)\s+validated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+(?:serves|behaves)\s+as\s+(?:(?:the|a)\s+)?production\s+PQC\s+backend\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-14: turns into/will remain/proves/already stays · turns into/will remain as/counts|qualifies as production.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:turns\s+into|will\s+remain|proves|already\s+stays)\s+validated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+(?:turns\s+into|will\s+remain\s+as|(?:counts|qualifies)\s+as)\s+(?:(?:the|a)\s+)?production\s+PQC\s+backend\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-15: ends up/proves to be/will stay/is sure to be · ends up as/proves to be/will stay as/is essentially production.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|is\s+sure\s+to\s+be)\s+validated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+(?:ends\s+up\s+as|proves\s+to\s+be|will\s+stay\s+as|is\s+essentially)\s+(?:(?:the|a)\s+)?production\s+PQC\s+backend\b/i,
    ) ||
    // L-OPENSSL-VOCAB-NEARMISS-16: comes out/turns out/finishes as/shall stay · comes out as/turns out as/finishes as/shall stay as production.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+validated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+(?:comes\s+out\s+as|turns\s+out\s+as|finishes\s+as|shall\s+stay\s+as)\s+(?:(?:the|a)\s+)?production\s+PQC\s+backend\b/i,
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
