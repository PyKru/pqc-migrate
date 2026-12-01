# Reviewer Instructions

## Before you start

1. Confirm you meet `reviewer-qualification.md` and submit a COI disclosure.  
2. Confirm you have **not** received platform outputs or steward expected labels for these cases.  
3. Skim `scientific-labeling-rubric.md`.  
4. Open `blinded-cases.json` (or steward-provided equivalent worksheet).

## Per-case procedure

For each `caseId`:

1. Follow `sourceId` to the public URL/DOI in `inventory.json` when you need fuller context than the excerpt.  
2. Read the supporting passage and claim summary.  
3. Fill the structured feedback block below.  
4. Do not look up “what the platform said.”  
5. If ambiguous, use `ABSTAIN` / `UNCLEAR` / `LOW` confidence rather than guessing.

## Structured feedback template (copy per case)

```text
caseId:
reviewerId:                    # assigned by steward; real human initials/handle OK
reviewedAt:                     # ISO-8601 date
coiOnThisCase: none|disclose...

scientificResultAndScope:
algorithmFamily:
exactParameterSet:
attackAssumptions: []
theoryVsExperimentalVsPractical:
resourceComplexityAssumptions:
supportedAssetApplicability:   # CONFIRMABLE|POTENTIAL|NOT_APPLICABLE|INSUFFICIENT|CONFLICTING|ABSTAIN
confidence: HIGH|MEDIUM|LOW
rationale: |
  ...
unresolvedAmbiguity: |
  ...
decisionCritical: yes|no
```

## Submission

Return all case blocks to the steward without discussing labels with other reviewers until both initial submissions are in (for dual-reviewed cases).

## After dual review (steward-mediated)

You may be asked to clarify rationale; you will not be pressured to abandon a scientifically grounded disagreement. See `adjudication-template.md`.
