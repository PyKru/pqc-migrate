# Finding and claim model

A research document may contain multiple claims. One document ≠ one vulnerability.

## `CryptographicFinding`

See `intelligence/types.ts`. Key fields: finding type, attack model, relationships, applicability conditions, research status, confidence, synthetic flag, revision links.

## Finding types

Mathematical cryptanalysis, practical attack, implementation vulnerability, side-channel, protocol, parameter-set weakness, standards deprecation, security-margin reassessment, key-management, randomness, misuse, unknown.

## Research status

`UNASSESSED` → `SOURCE_VERIFIED` → `CLAIM_EXTRACTED` → (`INDEPENDENTLY_CORROBORATED` / `EXPERT_REVIEWED`) · `SUPERSEDED` · `RETRACTED` · `DISPUTED`

The engine never auto-promotes to `EXPERT_REVIEWED`.

## Attack model

Captures classical/quantum, passive/active, offline/online, asymptotic/concrete/demonstrated, and complexity notes — not a single vague severity number.

## Critical rule

Secondary reporting cannot establish a claim. Source authenticity ≠ scientific confidence.
