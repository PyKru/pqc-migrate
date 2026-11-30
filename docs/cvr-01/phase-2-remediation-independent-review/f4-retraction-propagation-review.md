# F4 — Retraction Propagation Review

**Independently closed:** Yes

| Probe | Result |
|---|---|
| F4-R1 retract after assess | PASS — auto stale + block new assess |
| F4-R3 retract after review | PASS — stale + not current |
| F4-R5 correction | PASS |
| F4-R6 restart | PASS |

`enrichDisclosure` propagates in the same mutate transaction. Historical rows remain; current authority removed.
