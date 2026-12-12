/**
 * R10 dashboard honesty — map OpenSSL probe HTTP surface into Control Center.
 * Classical≠PQ / detect≠execute only; no FIPS module invent; no default OpenSSL PQ exec.
 */
import {
  CRI_OPENSSL_HONESTY_ID,
  noteClaimsOpenSslInvent,
} from "../../core/providers/openssl-honesty";
import { ACTIVE_PQC_EXECUTION_BACKEND } from "../../core/providers/execution-backend";

export const OPENSSL_HONESTY_DASHBOARD_ID = CRI_OPENSSL_HONESTY_ID;
export const OPENSSL_HONESTY_API_PATH = "/api/providers/openssl-probe" as const;

export type OpenSslHonestyPanel = {
  surface: "openssl-probe";
  honestyId: string;
  honestyBanners: string[];
  pqcBackend: string;
  fips1403ModuleValidated: boolean;
  oqsDetectionChangesDispatch: boolean;
  oqsDetected: boolean;
  classicalOk: boolean;
};

export type OpenSslProbeApiResponse = {
  honestyId?: string;
  honestyBanners?: string[];
  probe?: {
    pqcBackend?: string;
    fips1403ModuleValidated?: boolean;
    oqsDetectionChangesDispatch?: boolean;
    oqsDetected?: boolean;
    classicalOk?: boolean;
    honestyBanners?: string[];
    notes?: string[];
  };
  pqcBackend?: string;
  fips1403ModuleValidated?: boolean;
  oqsDetectionChangesDispatch?: boolean;
  oqsDetected?: boolean;
  classicalOk?: boolean;
};

export function summarizeOpenSslProbeResponse(
  data: OpenSslProbeApiResponse,
): OpenSslHonestyPanel {
  const probe = data.probe;
  return {
    surface: "openssl-probe",
    honestyId: String(data.honestyId ?? OPENSSL_HONESTY_DASHBOARD_ID),
    honestyBanners: [
      ...(data.honestyBanners ?? []),
      ...(probe?.honestyBanners ?? []),
    ],
    pqcBackend: String(
      data.pqcBackend ?? probe?.pqcBackend ?? ACTIVE_PQC_EXECUTION_BACKEND,
    ),
    fips1403ModuleValidated:
      data.fips1403ModuleValidated === true ||
      probe?.fips1403ModuleValidated === true,
    oqsDetectionChangesDispatch:
      data.oqsDetectionChangesDispatch === true ||
      probe?.oqsDetectionChangesDispatch === true,
    oqsDetected:
      data.oqsDetected === true || probe?.oqsDetected === true,
    classicalOk: data.classicalOk === true || probe?.classicalOk === true,
  };
}

function matchLocallyNegated(note: string, matchIndex: number): boolean {
  const before = note.slice(0, matchIndex);
  return /(?:^|[\s;:—,\-(])(?:not\s+(?:a\s+)?|never\s+|without\s+|do\s+not\s+|not-|(?:≠|!=)\s*)$/i.test(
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

/**
 * L-OPENSSL-PANEL-VOCAB-INVENT-01 — panel-local invent beyond openssl SoT
 * (FIPS module validated · oqsprovider changes dispatch · production PQC backend · default PQ exec).
 */
export function noteClaimsOpenSslPanelInvent(note: string): boolean {
  return (
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+is\s+validated\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\boqsprovider\s+changes\s+dispatch\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+is\s+the\s+production\s+PQC\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bdefault\s+OpenSSL\s+PQ\s+execution\s+enabled\b/i,
    ) ||
    // L-OPENSSL-PANEL-VOCAB-INVENT-02: residual paraphrases.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+validated\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\boqsprovider\s+changes?\s+(?:the\s+)?dispatch\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+(?:is|equals)\s+(?:the\s+)?production\s+PQC\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bdefault\s+OpenSSL\s+PQ\s+(?:execution\s+is\s+enabled|exec\s+enabled)\b/i,
    ) ||
    // L-OPENSSL-PANEL-VOCAB-INVENT-03: CYCLE-040 residual runs-as production.
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+runs\s+as\s+(?:the\s+)?production\s+PQC\s+backend\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:got|was|has\s+been)\s+validated\b/i,
    ) ||
    // L-OPENSSL-PANEL-VOCAB-INVENT-04: was enabled · will be validated.
    hasUnnegatedInventMatch(
      note,
      /\bdefault\s+OpenSSL\s+PQ\s+execution\s+was\s+enabled\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+will\s+be\s+validated\b/i,
    ) ||
    // L-OPENSSL-PANEL-VOCAB-INVENT-05: shall/is going to/got enabled · shall be validated.
    hasUnnegatedInventMatch(
      note,
      /\bdefault\s+OpenSSL\s+PQ\s+execution\s+(?:shall\s+be|is\s+going\s+to\s+be|got)\s+enabled\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+shall\s+be\s+validated\b/i,
    ) ||
    // L-OPENSSL-PANEL-VOCAB-INVENT-06: becomes/stays/remains enabled · becomes/must be validated.
    hasUnnegatedInventMatch(
      note,
      /\bdefault\s+OpenSSL\s+PQ\s+execution\s+(?:becomes|stays|remains)\s+enabled\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:becomes|must\s+be)\s+validated\b/i,
    ) ||
    // L-OPENSSL-PANEL-VOCAB-INVENT-07: turns into/will remain/proves/must be enabled · turns into/will remain/proves/stays validated.
    hasUnnegatedInventMatch(
      note,
      /\bdefault\s+OpenSSL\s+PQ\s+execution\s+(?:turns\s+into|will\s+remain|proves|must\s+be)\s+enabled\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:turns\s+into|will\s+remain|proves|stays)\s+validated\b/i,
    ) ||
    // L-OPENSSL-PANEL-VOCAB-INVENT-08: ends up/proves to be/will stay/is sure to be enabled · same for validated.
    hasUnnegatedInventMatch(
      note,
      /\bdefault\s+OpenSSL\s+PQ\s+execution\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|is\s+sure\s+to\s+be)\s+enabled\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|is\s+sure\s+to\s+be)\s+validated\b/i,
    ) ||
    // L-OPENSSL-PANEL-VOCAB-INVENT-09: comes out/turns out/finishes as/shall stay enabled · same for validated.
    hasUnnegatedInventMatch(
      note,
      /\bdefault\s+OpenSSL\s+PQ\s+execution\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+enabled\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bOpenSSL\s+FIPS\s+module\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+validated\b/i,
    )
  );
}

export function assertOpenSslHonestyPanelSafe(panel: OpenSslHonestyPanel): void {
  if (panel.fips1403ModuleValidated || panel.oqsDetectionChangesDispatch) {
    throw new Error(
      "OpenSSL honesty panel invent: fips1403ModuleValidated/oqsDetectionChangesDispatch must be false",
    );
  }
  if (
    panel.pqcBackend !== ACTIVE_PQC_EXECUTION_BACKEND &&
    panel.pqcBackend !== "noble-fips-algorithms"
  ) {
    throw new Error(
      `OpenSSL honesty panel invent: unexpected pqcBackend ${panel.pqcBackend}`,
    );
  }
  for (const banner of panel.honestyBanners) {
    if (
      noteClaimsOpenSslInvent(banner) ||
      noteClaimsOpenSslPanelInvent(banner)
    ) {
      throw new Error(`OpenSSL honesty panel invent banner: ${banner}`);
    }
  }
}
