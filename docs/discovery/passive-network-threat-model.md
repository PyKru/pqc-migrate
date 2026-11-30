# Passive network threat model

| Threat | Mitigation |
|--------|------------|
| Outbound SSRF during “import” | Local files only; no fetch |
| Symlink escape | `O_NOFOLLOW` reads; symlink dirs skipped |
| Oversized files/lines | `maxFileBytes`, line length bounds, `maxPassiveRecords` |
| Malformed JSON | Structured failures; run continues |
| Payload / secret retention | Never parse application payloads; no private keys |
| Overclaim from port 443 | NetFlow negative tests |
| Inventory exfiltration | Local-first; no third-party upload |
