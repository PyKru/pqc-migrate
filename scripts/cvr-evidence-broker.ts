#!/usr/bin/env tsx
/**
 * Evidence storage broker daemon.
 * Production: run as cvr-evidence (uid owning /var/lib/cvr-evidence).
 *
 *   CVR_EVIDENCE_ROOT=/var/lib/cvr-evidence \
 *   CVR_EVIDENCE_SOCK=/var/lib/cvr-evidence/run/broker.sock \
 *   CVR_BROKER_TOKEN=... \
 *   CVR_BROKER_MODE=production \
 *   CVR_BROKER_UID=996 \
 *   npx tsx scripts/cvr-evidence-broker.ts
 */
import { startEvidenceBroker } from "../cvr/evidence-broker";

const root =
  process.env.CVR_EVIDENCE_ROOT ??
  "/tmp/cvr-evidence-dev";
const sock =
  process.env.CVR_EVIDENCE_SOCK ?? `${root}/run/broker.sock`;
const token = process.env.CVR_BROKER_TOKEN;
const mode = (process.env.CVR_BROKER_MODE ?? "dev") as "production" | "dev";
const requiredBrokerUid = process.env.CVR_BROKER_UID
  ? Number(process.env.CVR_BROKER_UID)
  : undefined;

if (!token || token.length < 16) {
  console.error("CVR_BROKER_TOKEN must be set (≥16 chars)");
  process.exit(1);
}

const broker = startEvidenceBroker({
  rootDir: root,
  socketPath: sock,
  brokerToken: token,
  maxStageBytes: Number(process.env.CVR_EVIDENCE_MAX_BYTES ?? 32 * 1024 * 1024),
  mode,
  requiredBrokerUid,
});

console.log(
  JSON.stringify({
    event: "broker_started",
    socketPath: broker.socketPath,
    rootDir: root,
    uid: process.getuid?.(),
    mode,
  }),
);

function shutdown() {
  broker
    .close()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
