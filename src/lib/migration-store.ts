import {
  createHybridKeyring,
  publicKeyringView,
  type HybridEnvelope,
  type HybridKeyring,
  type HybridSignature,
  type MigrationPhase,
  MIGRATION_PHASES,
} from "@/lib/crypto";

export interface MigrationEvent {
  id: string;
  at: string;
  kind:
    | "phase-change"
    | "encrypt"
    | "decrypt"
    | "sign"
    | "verify"
    | "migrate-legacy"
    | "keyring"
    | "discover"
    | "assess";
  detail: string;
}

export interface MigrationState {
  phase: MigrationPhase;
  keyring: HybridKeyring;
  envelopes: HybridEnvelope[];
  signatures: HybridSignature[];
  events: MigrationEvent[];
  lastDiscovery?: unknown;
  lastAssessment?: unknown;
}

declare global {
  // eslint-disable-next-line no-var
  var __pqmfStore: MigrationState | undefined;
}

function pushEvent(
  state: MigrationState,
  kind: MigrationEvent["kind"],
  detail: string,
) {
  state.events.unshift({
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    kind,
    detail,
  });
  state.events = state.events.slice(0, 50);
}

function createInitialState(): MigrationState {
  const keyring = createHybridKeyring();
  const state: MigrationState = {
    phase: "hybrid-dual",
    keyring,
    envelopes: [],
    signatures: [],
    events: [],
  };
  pushEvent(
    state,
    "keyring",
    `Provisioned hybrid keyring ${keyring.id.slice(0, 8)} (RSA-2048 + ${keyring.kemId} + ${keyring.signatureId})`,
  );
  pushEvent(
    state,
    "phase-change",
    "Starting in hybrid-dual so legacy RSA clients and PQ clients can coexist",
  );
  return state;
}

export function getMigrationState(): MigrationState {
  if (!globalThis.__pqmfStore) {
    globalThis.__pqmfStore = createInitialState();
  }
  return globalThis.__pqmfStore;
}

export function resetMigrationState(): MigrationState {
  globalThis.__pqmfStore = createInitialState();
  return globalThis.__pqmfStore;
}

export function setPhase(phase: MigrationPhase): MigrationState {
  if (!MIGRATION_PHASES.includes(phase)) {
    throw new Error(`Unknown phase: ${phase}`);
  }
  const state = getMigrationState();
  const previous = state.phase;
  state.phase = phase;
  pushEvent(state, "phase-change", `Phase ${previous} → ${phase}`);
  return state;
}

export function rotateKeyring(): MigrationState {
  const state = getMigrationState();
  state.keyring = createHybridKeyring();
  state.envelopes = [];
  state.signatures = [];
  pushEvent(
    state,
    "keyring",
    `Rotated hybrid keyring to ${state.keyring.id.slice(0, 8)} (explicit operator action)`,
  );
  return state;
}

export function recordEnvelope(envelope: HybridEnvelope, detail: string) {
  const state = getMigrationState();
  state.envelopes.unshift(envelope);
  state.envelopes = state.envelopes.slice(0, 20);
  pushEvent(state, "encrypt", detail);
}

export function recordSignature(signature: HybridSignature, detail: string) {
  const state = getMigrationState();
  state.signatures.unshift(signature);
  state.signatures = state.signatures.slice(0, 20);
  pushEvent(state, "sign", detail);
}

export function recordEvent(kind: MigrationEvent["kind"], detail: string) {
  pushEvent(getMigrationState(), kind, detail);
}

export function statusSnapshot() {
  const state = getMigrationState();
  return {
    phase: state.phase,
    keyring: publicKeyringView(state.keyring),
    envelopeCount: state.envelopes.length,
    signatureCount: state.signatures.length,
    recentEvents: state.events.slice(0, 12),
    recentEnvelopes: state.envelopes.slice(0, 5).map((e) => ({
      mode: e.mode,
      createdAt: e.createdAt,
      hasRsa: Boolean(e.rsaWrappedDek),
      hasPq: Boolean(e.pqCiphertext),
      keyringId: e.keyringId,
    })),
    lastDiscovery: state.lastDiscovery,
    lastAssessment: state.lastAssessment,
  };
}
