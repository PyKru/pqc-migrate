# Passive asset identity

Correlation keys prefer connection UID / flow id; otherwise destination + SNI + coarse time — **never IP alone**.

Client vs server role preserved (`observedRole`).

NAT / load-balancer ambiguity is recorded in `unresolvedIdentity` / metadata — not silently collapsed.

Multi-sensor duplicates: one correlated asset, multiple evidence rows.

Passive observation does not prove current reachability.
