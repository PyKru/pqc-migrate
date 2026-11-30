# Medium Hardening Independent Review Probes

Target 6f10bcd · 11 passed / 0 failed · COI: same lineage

| ID | Track | Result | Title |
|---|---|---|---|
| META-01 | META | PASS | HEAD is hardening tip 6f10bcd |
| M1-V1 | M1 | PASS | getCase remains metadata-only after substitution (stale may be false) |
| M1-V2 | M1 | PASS | Inspect marks non-authoritative; revalidate persists stale |
| M2-V1 | M2 | PASS | isExpertReviewCurrent re-hashes; substitute → STALE |
| M2-V2 | M2 | PASS | store.save rejects COMPLETED without expertReviewRecord |
| M3-V1 | M3 | PASS | Option A: returned bytes digest equals observedDigest |
| M3-LIM | LIM | PASS | Same-UID concurrent-writer TOCTOU remains accepted residual |
| M4-V1 | M4 | PASS | Attestation is CLAIMED_UNAUTHENTICATED — not an auth feature |
| M4-V2 | M4 | PASS | Forged AUTHENTICATED_HUMAN record → INVALID currency |
| X-V1 | X | PASS | Substitute → inspect non-authoritative + review STALE |
| M1-V3 | M1 | PASS | Same-size substitution → SUBSTITUTED |
