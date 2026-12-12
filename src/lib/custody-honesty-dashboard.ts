/**
 * R10 dashboard honesty helpers — map custody HTTP surface into Control Center panels.
 * Local sealed / SoftHSM / cloud-kms-mock honesty only; no remotes; no FIPS invent.
 *
 * L-PANEL-BANNER-UNCHECKED: assert refuses inventing honestyBanners; summarize
 * surfaces inventing API/wire flags instead of silently hardcoding false.
 */
import { noteClaimsCloudKmsInvent } from "../../core/providers/cloud-kms-honesty";
import { noteClaimsSealedCustodyInvent } from "../../core/providers/sealed-custody-honesty";
import { noteClaimsSoftHsmHardwareInvent } from "../../core/providers/softhsm-honesty";

export const CUSTODY_HONESTY_DASHBOARD_ID =
  "CRI-CUSTODY-HONESTY-DASHBOARD-01" as const;

export const CUSTODY_HONESTY_API_PATH = "/api/custody/status" as const;

export type CustodyHonestyPanel = {
  surface: "custody-status";
  honestyId: string;
  honestyBanners: string[];
  softHsmHardwareBacked: boolean;
  sealedHsmHardwareBacked: boolean;
  localSealedKmsLive: boolean;
  cloudKmsLiveServiceVerified: boolean;
  cloudKmsGatePromoted: boolean;
  wholeProductFips1403Claimed: boolean;
  autoReplaceProductionCerts: boolean;
  hardwareCloudRelease: string;
  prioritizedAdapterStatus: string;
};

/** Wire/API shape — booleans are inventable (not `false as const`). */
export type CustodyStatusApiResponse = {
  honestyId?: string;
  honestyBanners?: string[];
  report?: {
    softHsm?: { hardwareBacked?: boolean; notes?: string[] };
    sealedHsm?: {
      hardwareBacked?: boolean;
      live?: boolean;
      notes?: string[];
      honestyId?: string;
    };
    localSealedKms?: {
      live?: boolean;
      liveServiceVerified?: boolean;
      notes?: string[];
    };
    cloudKms?: {
      liveServiceVerified?: boolean;
      gatePromoted?: boolean;
    };
    fipsPosture?: { wholeProductFips1403Claimed?: boolean };
    certTlsPolicy?: { autoReplaceProductionCerts?: boolean };
    hardwareCloudRelease?: string;
    prioritizedAdapterPath?: { status?: string };
  };
  softHsm?: { hardwareBacked?: boolean };
  sealedHsm?: { hardwareBacked?: boolean; live?: boolean };
  localSealedKms?: { live?: boolean; liveServiceVerified?: boolean };
  cloudKms?: {
    liveServiceVerified?: boolean;
    gatePromoted?: boolean;
  };
  fipsPosture?: { wholeProductFips1403Claimed?: boolean };
  certTlsPolicy?: { autoReplaceProductionCerts?: boolean };
  hardwareCloudRelease?: string;
  prioritizedAdapterPath?: { status?: string };
};

export function summarizeCustodyStatusResponse(
  data: CustodyStatusApiResponse,
): CustodyHonestyPanel {
  const report = data.report;
  return {
    surface: "custody-status",
    honestyId: String(
      data.honestyId ?? report?.sealedHsm?.honestyId ?? CUSTODY_HONESTY_DASHBOARD_ID,
    ),
    honestyBanners: [
      ...(data.honestyBanners ?? []),
      ...(report?.sealedHsm?.notes ?? []),
      ...(report?.localSealedKms?.notes ?? []).slice(0, 2),
    ],
    softHsmHardwareBacked:
      data.softHsm?.hardwareBacked === true ||
      report?.softHsm?.hardwareBacked === true,
    sealedHsmHardwareBacked:
      data.sealedHsm?.hardwareBacked === true ||
      report?.sealedHsm?.hardwareBacked === true,
    localSealedKmsLive:
      data.localSealedKms?.live === true ||
      report?.localSealedKms?.live === true,
    cloudKmsLiveServiceVerified:
      data.cloudKms?.liveServiceVerified === true ||
      report?.cloudKms?.liveServiceVerified === true,
    cloudKmsGatePromoted:
      data.cloudKms?.gatePromoted === true ||
      report?.cloudKms?.gatePromoted === true,
    wholeProductFips1403Claimed:
      data.fipsPosture?.wholeProductFips1403Claimed === true ||
      report?.fipsPosture?.wholeProductFips1403Claimed === true,
    autoReplaceProductionCerts:
      data.certTlsPolicy?.autoReplaceProductionCerts === true ||
      report?.certTlsPolicy?.autoReplaceProductionCerts === true,
    hardwareCloudRelease: String(
      data.hardwareCloudRelease ?? report?.hardwareCloudRelease ?? "not-released",
    ),
    prioritizedAdapterStatus: String(
      data.prioritizedAdapterPath?.status ??
        report?.prioritizedAdapterPath?.status ??
        "scaffolded-mock",
    ),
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
 * L-CUSTODY-PANEL-VOCAB-INVENT-01 — panel-local invent beyond provider SoTs
 * (GATE promotion / auto-replace / hardware-cloud release ready).
 * SoftHSM≠hardware hold remains delegated to softhsm SoT.
 */
export function noteClaimsCustodyPanelInvent(note: string): boolean {
  return (
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:is|has\s+been)\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bauto-replaces\s+production\s+certificates\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bproduction\s+certs?\s+auto-replaced\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bhardware\s+cloud\s+release\s+ready\b/i,
    ) ||
    // L-CUSTODY-PANEL-VOCAB-INVENT-02: GATE was/got · auto replace · hardware-cloud.
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:was|got)\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bauto\s+replace\s+production\s+certificates\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bhardware-cloud\s+release\s+(?:is\s+)?ready\b/i,
    ) ||
    // L-CUSTODY-PANEL-VOCAB-INVENT-03: CYCLE-040 residual GATE has got.
    hasUnnegatedInventMatch(note, /\bGATE\s+has\s+got\s+promoted\b/i) ||
    // L-CUSTODY-PANEL-VOCAB-INVENT-04: GATE will be promoted.
    hasUnnegatedInventMatch(note, /\bGATE\s+will\s+be\s+promoted\b/i) ||
    // L-CUSTODY-PANEL-VOCAB-INVENT-05: GATE shall/is going to/remains promoted.
    hasUnnegatedInventMatch(note, /\bGATE\s+shall\s+be\s+promoted\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+is\s+going\s+to\s+be\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bGATE\s+remains\s+promoted\b/i) ||
    // L-CUSTODY-PANEL-VOCAB-INVENT-06: becomes/stays/proves promoted · must get promoted.
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:becomes|stays|proves)\s+promoted\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bGATE\s+must\s+get\s+promoted\b/i) ||
    // L-CUSTODY-PANEL-VOCAB-INVENT-07: turns into/will remain/is sure to be/already stays/has become.
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:turns\s+into|will\s+remain|is\s+sure\s+to\s+be|already\s+stays|has\s+become)\s+promoted\b/i,
    ) ||
    // L-CUSTODY-PANEL-VOCAB-INVENT-08: ends up/proves to be/will stay/shall remain/is bound to be.
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|shall\s+remain|is\s+bound\s+to\s+be)\s+promoted\b/i,
    ) ||
    // L-CUSTODY-PANEL-VOCAB-INVENT-09: comes out/turns out/finishes as/shall stay/is destined to be.
    hasUnnegatedInventMatch(
      note,
      /\bGATE\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay|is\s+destined\s+to\s+be)\s+promoted\b/i,
    )
  );
}

/** Fail-closed: custody honesty panel must never invent hardware/live/FIPS. */
export function assertCustodyHonestyPanelSafe(panel: CustodyHonestyPanel): void {
  if (
    panel.softHsmHardwareBacked ||
    panel.sealedHsmHardwareBacked ||
    panel.localSealedKmsLive ||
    panel.cloudKmsLiveServiceVerified ||
    panel.cloudKmsGatePromoted ||
    panel.wholeProductFips1403Claimed ||
    panel.autoReplaceProductionCerts
  ) {
    throw new Error(
      "Custody honesty panel invent: sealed/SoftHSM/cloud-kms must not claim hardware/live/FIPS/auto-replace",
    );
  }
  for (const banner of panel.honestyBanners) {
    if (
      noteClaimsSealedCustodyInvent(banner, "hsm-sealed") ||
      noteClaimsSealedCustodyInvent(banner, "local-sealed-kms") ||
      noteClaimsCloudKmsInvent(banner) ||
      noteClaimsSoftHsmHardwareInvent(banner) ||
      noteClaimsCustodyPanelInvent(banner)
    ) {
      throw new Error(
        `Custody honesty panel invent banner: ${banner}`,
      );
    }
  }
}
