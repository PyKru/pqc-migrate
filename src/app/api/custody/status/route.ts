/**
 * R10 honesty surface — custody status (sealed HSM/KMS + SoftHSM + cloud-kms).
 * Software SIMULATED backends; never hardware / LIVE-SERVICE-VERIFIED / FIPS invent.
 */
import { NextResponse } from "next/server";
import { custodyStatusReport } from "../../../../../core/providers/custody-status";
import {
  CRI_SEALED_CUSTODY_HONESTY_ID,
  sealedCustodyHonestyBanners,
} from "../../../../../core/providers/sealed-custody-honesty";
import { softHsmHonestyBanners } from "../../../../../core/providers/softhsm-honesty";
import { cloudKmsHonestyBanners } from "../../../../../core/providers/cloud-kms-honesty";

export async function GET() {
  try {
    const report = custodyStatusReport();
    const honestyBanners = [
      ...sealedCustodyHonestyBanners(),
      ...softHsmHonestyBanners().slice(0, 1),
      ...cloudKmsHonestyBanners({ backend: report.cloudKms.backend }).slice(0, 1),
    ];
    return NextResponse.json({
      apiId: "CRI-CUSTODY-HONESTY-API-01",
      surface: "custody-status",
      honestyId: CRI_SEALED_CUSTODY_HONESTY_ID,
      honestyBanners,
      report,
      softHsm: report.softHsm,
      sealedHsm: report.sealedHsm,
      localSealedKms: report.localSealedKms,
      cloudKms: report.cloudKms,
      fipsPosture: report.fipsPosture,
      certTlsPolicy: report.certTlsPolicy,
      hardwareCloudRelease: report.hardwareCloudRelease,
      prioritizedAdapterPath: report.prioritizedAdapterPath,
      limitations: report.limitations,
      disclaimer: report.disclaimer,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}

export async function POST() {
  return GET();
}
