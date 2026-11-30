# R3 — Cryptographic Normalization Precision

**Objective verdict:** PASS WITH LIMITATIONS

## Independently reproduced

| Distinction | Result |
|---|---|
| ML-KEM-512 ↛ 768/1024 | PASS |
| Reduced-round ↛ full-round | PASS |
| RSA-PSS vs RSA-OAEP | PASS |
| ECDH vs ECDSA | PASS |
| ML-KEM vs ML-DSA | PASS |
| TLS cipher-suite ≠ negotiated KEX warning | PASS |
| Theoretical ↛ practical (when category honest) | PASS |
| Side-channel ↛ mathematical break | PASS |
| ML-DSA-44 sibling isolation (65/87) | **FAIL (F-P2-06 Medium)** |

## Attack-model precision

Classical/quantum, CPA/CCA, concrete vs asymptotic costs are largely **free-text fields**. Normalization does not systematically classify attacker models beyond outcome categories and keyword heuristics when `outcomeCategory` is absent. **Informational limitation** (F-P2-09).

## Answers

1. Theoretical → practical via normalize alone — **No** (P-R3-02).
2. Reduced-round → full — **No**.
3. Parameter-set expansion ML-KEM — **No**; ML-DSA siblings incomplete.
4. Signature → KEM — **No** for tested families.
5. Side-channel → math break — **No**.
6. Protocol observation inventing mechanism — warnings present; not fully exhaustively tested.
7. Unsupported conclusions — keyword path can yield `UNSUPPORTED_OR_UNCLEAR_CLAIM`; explicit categories trusted.
