import type {
  CollectorFailure,
  DiscoveryObservation,
  DiscoveryScope,
} from "../types";

export const COLLECTOR_VERSION = "0.1.0";

export interface CollectorContext {
  scope: DiscoveryScope;
  runId: string;
  nowIso: string;
}

export interface CollectorResult {
  collectorId: string;
  observations: DiscoveryObservation[];
  failures: CollectorFailure[];
}

export interface DiscoveryCollector {
  id: string;
  version: string;
  collect(ctx: CollectorContext): Promise<CollectorResult>;
}
