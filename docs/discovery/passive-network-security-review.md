# Passive-network security review (independent)

## Threat model alignment

| Control | Status |
|---------|--------|
| No outbound I/O during import | Verified by design (local roots only) |
| No decryption / payloads | Verified — adapters parse metadata JSON/TSV only |
| Symlink leaf escape | `PASS-ADV-14` PASS (Dirent skip + `O_NOFOLLOW`) |
| Oversized files | `PASS-ADV-13` PASS (`FILE_TOO_LARGE`) |
| Record/line bounds | Line length skip exists; per-record JSON object size not separately capped beyond file cap |
| Malformed Suricata | Structured `MALFORMED_JSON` |
| Malformed Zeek JSONL | Often silent skip (`PASS-ADV-11` PARTIAL) |
| Private keys | Not collected |

## Privacy

IP, SNI, certificate subject/fingerprint retained in inventory/evidence. Synthetic lab uses fictional names. Export redaction not implemented — documented residual risk.

## Residual risks

- Normalized import trust boundary.
- GREASE/unknown groups stored as opaque `algorithm` strings (not PQC, but noisy).
- Unrelated dirty evidence tree files at review time — ignore for this verdict.
