/**
 * Broker request authentication.
 *
 * SoT after CRI-TRANSFORM-01-B71 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/evidence-broker/auth.ts` (compat re-export retained).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
 *
 * Primary OS boundary: evidence directory ownership/permissions (cvr-evidence).
 * IPC auth: HMAC over request with broker token (not a caller-supplied identity string
 * used as the identity claim — the token proves possession of the deployment secret).
 *
 * Residual: any process that can read the broker token can call IPC. Same-UID
 * evidence mutation is still denied by filesystem ACLs when store is owned by
 * cvr-evidence with mode 0700.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export function signBrokerRequest(
  token: string,
  body: string,
  ts: string,
): string {
  return createHmac("sha256", token).update(`${ts}\n${body}`).digest("hex");
}

export function verifyBrokerRequest(
  token: string,
  body: string,
  ts: string,
  mac: string,
  maxSkewMs = 60_000,
): boolean {
  const t = Number(ts);
  if (!Number.isFinite(t) || Math.abs(Date.now() - t) > maxSkewMs) return false;
  const expected = signBrokerRequest(token, body, ts);
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(mac));
  } catch {
    return false;
  }
}
