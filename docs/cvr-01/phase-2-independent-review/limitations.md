# Limitations and Coverage Gaps

## Accepted / architectural

- Remote research adapters disabled — remote authenticity not tested (N/A).
- Extraction requires structured `claims[]` — not a full NLP paper parser.
- Phase 1 history hash chain = store trust boundary only (F-P2-10).
- INV-CUST not promoted to independently verified.
- Reviewer/implementer process overlap in this Project — recommend second human reviewer.

## Not tested

- Full monorepo `npm test`.
- Concurrent multi-process stress beyond Phase 1 CAS unit coverage.
- Exhaustive attacker-model taxonomy (CPA/CCA/quantum) semantic enforcement.
- Every TLS/certificate semantic edge beyond SEM suite execution.
- Privileged administrator rewriting entire case store (explicitly out of Phase 1 claims).

## Distinguishing evidence classes

See [review-methodology.md](./review-methodology.md). Passing unit tests alone were insufficient; High findings came from independent probes that the shipping suite did not cover.
