import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";

export interface AuditEvent {
  at: string;
  id: string;
  correlationId: string;
  actor?: string;
  action: string;
  dryRun: boolean;
  authorized: boolean;
  detail: string;
  meta?: Record<string, string | number | boolean>;
}

const memory: AuditEvent[] = [];
let activeCorrelationId: string = randomUUID();

export function beginAuditCorrelation(correlationId?: string): string {
  activeCorrelationId = correlationId ?? randomUUID();
  return activeCorrelationId;
}

export function currentAuditCorrelation(): string {
  return activeCorrelationId;
}

export function clearAuditTrail() {
  memory.length = 0;
}

export function auditEvent(
  event: Omit<AuditEvent, "at" | "id" | "correlationId"> & {
    at?: string;
    id?: string;
    correlationId?: string;
  },
): AuditEvent {
  const full: AuditEvent = {
    at: event.at ?? new Date().toISOString(),
    id: event.id ?? randomUUID(),
    correlationId: event.correlationId ?? activeCorrelationId,
    actor: event.actor,
    action: event.action,
    dryRun: event.dryRun,
    authorized: event.authorized,
    detail: event.detail,
    meta: event.meta,
  };
  memory.unshift(full);
  if (memory.length > 2000) memory.length = 2000;
  return full;
}

export function getAuditTrail(limit = 50): AuditEvent[] {
  return memory.slice(0, limit);
}

export function getAuditByCorrelation(correlationId: string): AuditEvent[] {
  return memory.filter((e) => e.correlationId === correlationId).reverse();
}

export function persistAuditTrail(filePath: string) {
  const abs = path.resolve(filePath);
  mkdirSync(path.dirname(abs), { recursive: true });
  for (const ev of [...memory].reverse()) {
    appendFileSync(abs, JSON.stringify(ev) + "\n");
  }
  return abs;
}

export function exportAuditBundle(dir: string) {
  const abs = path.resolve(dir);
  mkdirSync(abs, { recursive: true, mode: 0o700 });
  const events = [...memory].reverse();
  const ndjson = path.join(abs, "audit-events.ndjson");
  writeFileSync(
    ndjson,
    events.map((e) => JSON.stringify(e)).join("\n") + (events.length ? "\n" : ""),
    { mode: 0o600 },
  );
  const digest = createHash("sha256")
    .update(events.map((e) => e.id).join("|"))
    .digest("hex");
  const manifest = {
    productVersion: "0.1.0",
    exportedAt: new Date().toISOString(),
    eventCount: events.length,
    correlationIds: [...new Set(events.map((e) => e.correlationId))],
    digestSha256: digest,
  };
  writeFileSync(
    path.join(abs, "manifest.json"),
    JSON.stringify(manifest, null, 2),
    { mode: 0o600 },
  );
  return { dir: abs, ...manifest };
}

export function loadAuditBundle(dir: string): {
  events: AuditEvent[];
  manifest: { digestSha256: string; eventCount: number };
} {
  const abs = path.resolve(dir);
  const manifest = JSON.parse(
    readFileSync(path.join(abs, "manifest.json"), "utf8"),
  ) as { digestSha256: string; eventCount: number };
  const lines = readFileSync(path.join(abs, "audit-events.ndjson"), "utf8")
    .split("\n")
    .filter(Boolean);
  const events = lines.map((l) => JSON.parse(l) as AuditEvent);
  return { events, manifest };
}
