import { appendFileSync, mkdirSync } from "node:fs";
import path from "node:path";

export interface AuditEvent {
  at: string;
  actor?: string;
  action: string;
  dryRun: boolean;
  authorized: boolean;
  detail: string;
  meta?: Record<string, string | number | boolean>;
}

const memory: AuditEvent[] = [];

export function auditEvent(event: Omit<AuditEvent, "at"> & { at?: string }): AuditEvent {
  const full: AuditEvent = {
    at: event.at ?? new Date().toISOString(),
    actor: event.actor,
    action: event.action,
    dryRun: event.dryRun,
    authorized: event.authorized,
    detail: event.detail,
    meta: event.meta,
  };
  memory.unshift(full);
  if (memory.length > 500) memory.length = 500;
  return full;
}

export function getAuditTrail(limit = 50): AuditEvent[] {
  return memory.slice(0, limit);
}

export function persistAuditTrail(filePath: string) {
  const abs = path.resolve(filePath);
  mkdirSync(path.dirname(abs), { recursive: true });
  for (const ev of [...memory].reverse()) {
    appendFileSync(abs, JSON.stringify(ev) + "\n");
  }
  return abs;
}
