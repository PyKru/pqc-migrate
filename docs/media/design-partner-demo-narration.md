# Design-partner demo narration

Voice: edge-tts en-US-AndrewNeural

## 00_title

Welcome to the PQC Migrate design-partner demo. PQC Migrate is an infrastructure visibility and migration-planning layer for a safe transition toward standardized post-quantum cryptography — not an R S A drop-in replacement, and not a claim that R S A twenty forty eight is obsolete today. This is version zero point one point zero, walking a synthetic sample estate only. We'll go from local install through discovery, risk scoring, a hybrid to pure post-quantum plan, and evidence export — with non-destructive defaults throughout.

## 01_start

Step one: start PQC Migrate. On a clean lab machine, run npm c i for a lockfile install, then npm run p q c -- --version to confirm you are on zero point one point zero. Start the dashboard with npm run dev on port three four five seven. Open the control center at localhost three four five seven, or the documentation landing page at slash docs.

## 02_discover

Step two: discover the reference estate. Run npm run p q c -- discover, pointing at examples slash sample-estate. Discovery is read-only. It inventories apps, certificates, T L S, backups, and databases. This walkthrough uses synthetic data only — nothing leaves the lab machine.

## 03_rsa

Step three: identify R S A and E C C dependencies. In the sample estate you'll see R S A twenty forty eight used for digital signatures and A P I authentication, backup key wraps, database T D E metadata, and classical certificate material on edge T L S paths. These findings drive prioritization later — they are not a claim that classical R S A is broken today.

## 04_risk

Step four: review risk scores. Run assess on the same sample estate. Scores use an explainable weighted model — R S A dependency, sensitivity, key size, exposure, complexity, and harvest-now decrypt-later lifetime. Categories such as high or medium help sequence work. The risk posture dial is operator-selected planning guidance, not cryptographic proof of a classical break.

## 05_plan

Step five: generate the hybrid to pure post-quantum migration plan. The pure P Q destination is M L K E M seven sixty eight, M L D S A sixty five, and A E S two fifty six G C M envelopes. Hybrid coexistence is marked transition-only. The plan surfaces a dependency map, executive summary, and sequenced waves such as hybrid rewrap before cutover — with rollback checkpoints in mind.

## 06_evidence

Step six: export the evidence report. Run report to write JSON or H T M L output, then maturity for an operational readiness snapshot. Treat organization scores as prioritization aids, not security guarantees. Remember the honesty invariants: Soft H S M is not a physical H S M, mock cloud K M S is not live cloud, and test vectors are not F I P S validation.

## 07_end

That completes the synthetic walkthrough. PQC Migrate stays at version zero point one point zero. The next major achievement is an organization independently evaluating it in a controlled design-partner pilot — not another engineering milestone. See the design-partner invite for the four to six week window, entry and exit criteria, and feedback form. Thank you.
