/**
 * R10 honesty surface — OpenSSL probe (classical≠PQ / detect≠execute).
 */
import { NextResponse } from "next/server";
import {
  CRI_OPENSSL_HONESTY_ID,
  openSslHonestyBanners,
  probeOpenSsl,
} from "../../../../../core/providers/openssl-provider";

export async function GET() {
  try {
    const probe = probeOpenSsl();
    return NextResponse.json({
      apiId: "CRI-OPENSSL-HONESTY-API-01",
      surface: "openssl-probe",
      honestyId: CRI_OPENSSL_HONESTY_ID,
      honestyBanners: probe.honestyBanners.length
        ? probe.honestyBanners
        : openSslHonestyBanners(),
      probe,
      pqcBackend: probe.pqcBackend,
      fips1403ModuleValidated: probe.fips1403ModuleValidated,
      oqsDetectionChangesDispatch: probe.oqsDetectionChangesDispatch,
      oqsDetected: probe.oqsDetected,
      classicalOk: probe.classicalOk,
      limitations: [
        "OpenSSL classical path only for RSA/AES/X25519 in this probe",
        "PQC dispatch remains @noble/post-quantum unless PQC_OPENSSL_PQ_EXEC=1",
        "OQS detection ≠ execution; fips1403ModuleValidated always false here",
        "No whole-product FIPS 140-3; no GATE cloud promote; no remotes",
      ],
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
