# Diagram — platform hierarchy

```mermaid
flowchart TB
  CRI["CRI — Cryptographic Resilience Intelligence<br/>(platform vision)"]
  RI["CRI-RI — Cryptographic Research Intelligence<br/>(capability inside CRI · lab/partial)"]
  PKG["pqc-migrate 0.1.0<br/>(this package · rename deferred)"]
  CRI --> RI
  CRI --> PKG
  PKG --> Disc["Discovery / inventory"]
  PKG --> Assess["Assess / posture / plan"]
  PKG --> Ready["Migration readiness / assurance"]
  PKG --> RI
```

Holds remain outside the “done” box: CRI-00 EXTERNAL_HOLD · auto prod cert replace FORBIDDEN · enterprise certification not claimed.
