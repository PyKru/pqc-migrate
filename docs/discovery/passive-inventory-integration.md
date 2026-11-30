# Passive inventory integration

`passiveTelemetryRoots` on `DiscoveryScope` enables `passive-network`.

Active and passive assets coexist; kinds and discoverySources remain distinct.

Example:

| Service | Active allowlist | Passive |
|---------|------------------|--------|
| Known modern TLS | May be probed | May also appear |
| Vendor appliance | Often absent | **Visible only passively** |
| Port-443 NetFlow only | — | **No TLS asset** |

CLI:

```bash
npm run pqc -- discovery passive import --input ./examples/discovery-lab/passive-telemetry
npm run pqc -- discovery run --path ./examples/discovery-lab --passive ./examples/discovery-lab/passive-telemetry
```
