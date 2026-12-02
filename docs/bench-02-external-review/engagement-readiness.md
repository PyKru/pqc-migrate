# Engagement Readiness and Verdict Upgrade Criteria

## 1. Preparation status (EXT-SCI-01)

| Item | Ready? |
|---|---|
| 50-case inventory (17 sources, 19 clusters) | Yes (`inventory.json`) |
| Blinded packet without platform outcomes | Yes (`blinded-cases.json`, `reviewer-packet.md`) |
| Labeling rubric | Yes |
| Reviewer instructions + feedback template | Yes |
| Adjudication template | Yes |
| Expertise / COI / independence rules | Yes |
| Holdout limitation disclosed | Yes (`NOT_SEALED`) |
| Real reviewer engaged | **No** |
| Independent validation claimed | **No** |

**Engagement package: ready for invitation.**  
**Scientific validation: not started.**

## 2. Evidence required to upgrade beyond `BENCHMARK_REMEDIATION_REQUIRED`

Minimum evidence set:

1. **Named human reviewers** with recorded qualifications and COI disclosures  
2. **Independent initial labels** for the review population (target: all decision-critical cases dual-labeled)  
3. **Adjudication records** for disagreements; ambiguity preserved where warranted  
4. **Blindness attestation**: platform outputs not shown before initial labels  
5. **Frozen independent gold** + SHA-256 manifest  
6. **Holdout path:** either  
   - new dual-control **SEALED** holdout with access logs, **or**  
   - explicit **NON_HOLDOUT_QUALIFIED** evaluation mode approved in writing  
7. **Frozen evaluation protocol + product baseline** before scoring  
8. **Case-level metrics** recomputed from that run; critical false confirmations investigated individually  
9. **Independent methodology review** accepting the executed study  

Only then may a later pack consider `BENCHMARK_VALIDATED_WITH_LIMITATIONS` or `BENCHMARK_INDEPENDENTLY_VALIDATED`.

## 3. What this preparation does *not* authorize

- Fabricating reviewers or acceptances  
- Running “independent” scoring against R2 provisional labels under a new name  
- Marking holdout sealed  
- BENCH-03 / BENCH-04 implementation (still pending separate approval in `docs/bench-auth/`)  
- Product changes, CRI-00 changes, Phase 3  

## 4. Suggested next human step

Steward issues a real invitation (email/contract) attaching this folder, collects COI + acceptance, assigns `reviewerId`s, and opens a labeling window. That engagement must be documented **separately** from EXT-SCI-01 preparation.

## 5. Related remediation scaffolding (BENCH-02-HOLDOUT)

Dual-control H-SEAL-01 and NON_HOLDOUT_QUALIFIED protocol scaffolding now lives in [`docs/bench-02-holdout-remediation/`](../bench-02-holdout-remediation/). That pack **does not** seal the holdout, enroll reviewers, or upgrade the verdict.
