/**
 * R10 dashboard honesty helpers — map custody HTTP surface into Control Center panels.
 * Local sealed / SoftHSM / cloud-kms-mock honesty only; no remotes; no FIPS invent.
 */
import type { CustodyStatusReport } from "../../core/providers/custody-status";

export const CUSTODY_HONESTY_DASHBOARD_ID =
  "CRI-CUSTODY-HONESTY-DASHBOARD-01" as const;

export const CUSTODY_HONESTY_API_PATH = "/api/custody/status" as const;

export type CustodyHonestyPanel = {
  surface: "custody-status";
  honestyId: string;
  honestyBanners: string[];
  softHsmHardwareBacked: false;
  sealedHsmHardwareBacked: false;
  localSealedKmsLive: false;
  cloudKmsLiveServiceVerified: false;
  cloudKmsGatePromoted: false;
  wholeProductFips1403Claimed: false;
  autoReplaceProductionCerts: false;
  hardwareCloudRelease: string;
  prioritizedAdapterStatus: string;
};

export type CustodyStatusApiResponse = {
  honestyId?: string;
  honestyBanners?: string[];
  report?: CustodyStatusReport;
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
      data.honestyId ?? report?.sealedHsm.honestyId ?? CUSTODY_HONESTY_DASHBOARD_ID,
    ),
    honestyBanners: [
      ...(data.honestyBanners ?? []),
      ...(report?.sealedHsm.notes ?? []),
      ...(report?.localSealedKms.notes ?? []).slice(0, 2),
    ],
    softHsmHardwareBacked: false,
    sealedHsmHardwareBacked: false,
    localSealedKmsLive: false,
    cloudKmsLiveServiceVerified: false,
    cloudKmsGatePromoted: false,
    wholeProductFips1403Claimed: false,
    autoReplaceProductionCerts: false,
    hardwareCloudRelease: String(
      data.hardwareCloudRelease ?? report?.hardwareCloudRelease ?? "not-released",
    ),
    prioritizedAdapterStatus: String(
      data.prioritizedAdapterPath?.status ??
        report?.prioritizedAdapterPath.status ??
        "scaffolded-mock",
    ),
  };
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
}
