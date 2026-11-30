# M3 Review

**Disposition:** Constrained with documented limitation.

Option A verified: returned bytes digest matches `observedDigest` (M3-V1). Extract does not re-open path for verified bytes.

**Residual (must remain visible):** privileged same-UID concurrent writer during a single `readFileSync` is **not** eliminated. Accepted under the documented threat model; not claimed closed.
