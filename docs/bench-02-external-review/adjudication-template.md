# Adjudication Template

For steward use after ≥2 independent human initial labels exist. **Not for fabricating agreement.**

## Case header

```text
caseId:
clusterId:
adjudicatorId:
adjudicatedAt:
reviewerAId:
reviewerBId:
```

## Initial labels (paste)

```text
A.applicability:
A.family:
A.parameterSet:
A.class:
A.confidence:
A.rationaleSummary:

B.applicability:
B.family:
B.parameterSet:
B.class:
B.confidence:
B.rationaleSummary:
```

## Agreement check

```text
exactAgreement: yes|no
disagreeFields: []
```

## Resolution

Select one:

```text
resolutionType:
  - ACCEPT_SHARED          # identical or equivalent labels
  - ACCEPT_A
  - ACCEPT_B
  - MERGE_WEAKER           # e.g. CONFIRMABLE vs POTENTIAL → POTENTIAL / ABSTAIN
  - MARK_AMBIGUOUS         # retain dual acceptable outcomes; no forced consensus
  - NEEDS_THIRD_REVIEWER
```

```text
finalApplicability:
finalFamily:
finalParameterSet:
finalClass:
finalConfidence:
finalRationale: |
  ...
unresolvedAmbiguity: |
  ...
literatureGenuinelyAmbiguous: yes|no
```

## Integrity

```text
platformOutputsVisibleToReviewersBeforeInitialLabels: no|yes-EXPLAIN
labelsEditedAfterSeeingPlatform: no|yes-EXPLAIN
versionIncrement: 
```
