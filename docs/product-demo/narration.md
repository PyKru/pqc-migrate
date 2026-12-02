# Product demo narration (DOC-PROD-01)
Voice: edge-tts `en-US-AndrewNeural` (recorder uses `--rate=-20%`).
Source of truth for spoken text + titles: [`narration-chapters.json`](./narration-chapters.json).
Synced for chapters **00–15** (includes remediation CRI vision + CRI-RI path).

---

## 00_cri_platform_vision

**Title:** CRI platform vision  
**Subtitle:** Cryptographic Resilience Intelligence — vision ≠ available  

Welcome to the Cryptographic Resilience Intelligence product demonstration for package version zero point one point zero.
CRI — spelled C R I — means Cryptographic Resilience Intelligence. It is the overarching platform vision: help organizations remain resilient as cryptographic assumptions change by connecting inventory, research intelligence, exposure assessment, migration planning, verifiable evidence, and continuous reassessment.
Critical honesty up front: vision is not the same as available functionality. A visitor must not leave this video believing every CRI domain is shipping complete.
This recording opens with platform identity, then demonstrates only executable features on synthetic lab fixtures. It is not a drop-in RSA replacement, not a claim that RSA-2048 is classically broken today, not FIPS 140-3 validation, and not enterprise certification.
Independent review of this packaging is separate. This build sets self approved false. The ten resilience domains you will hear named are discovery and inventory; research intelligence; parameter-aware vulnerability and applicability; asset-level exposure; resilience posture; quantum and migration readiness; agility and lifecycle; migration planning and validation; evidence provenance and assurance; and continuous reassessment. Each carries an honest status class in the README matrix.

## 01_cri-ri_inside_cri

**Title:** CRI-RI inside CRI  
**Subtitle:** Cryptographic Research Intelligence · pqc-migrate engines  

Inside the CRI platform, CRI-RI — Cryptographic Research Intelligence — is a core capability, not a separate competing product brand.
CRI-RI’s job is to connect allowlisted research disclosures to cryptographic inventory with evidence-backed exposure states, without silently confirming weak claims.
The open-source package named pqc-migrate ships usable local engines that contribute to CRI domains today: discovery and inventory, risk assessment, migration planning, hybrid and post-quantum operational demos, and migration assurance with fail-closed policy.
Those engines do not complete every CRI domain. Agility-complete, hybrid-assurance-complete, continuous-ingestion-ready, and org-authoritative CONFIRMED alerts are not implied by a green demo.
CRI-00 remains EXTERNAL_HOLD: owners unknown, accepted risk zero, org-authoritative CONFIRMED blocked. Automatic production certificate or key replace remains forbidden.
Keep CRI versus CRI-RI language precise for the rest of this walkthrough. When you read older materials that say only PQC Migrate, treat that package name as the installable engine bundle that serves the CRI platform — not as a denial of the CRI hierarchy. CRI-RI remains the research-intelligence capability inside CRI, even when the CLI binary is named pqc-migrate.

## 02_why_resilience_matters

**Title:** Why resilience matters  
**Subtitle:** HNDL · ten-domain lifecycle · status classes  

Classical public-key algorithms remain widely deployed across applications, certificates, TLS paths, backups, and database wraps. A cryptanalytically relevant quantum computer would threaten those primitives. Organizations also face harvest-now, decrypt-later risk.
The intended CRI resilience loop is: see inventory, interpret research, judge asset-level exposure, decide migration posture, prove evidence, then reassess.
The README publishes a ten-domain lifecycle matrix with explicit status classes: implemented, partial, experimental, proposed, blocked, or unauthorized.
We will demo domains that are implemented or partial on synthetic labs. We will name holds for blocked and unauthorized items instead of performing marketing theater. Status classes are binding speech constraints. Implemented means runnable on tip for the stated synthetic or local scope. Partial means a real path that is incomplete versus platform vision. Experimental means lab or epic slice. Proposed means designed or scaffolded only. Blocked means waiting on an external hold or missing evidence. Unauthorized means outside current grants or explicitly forbidden.

## 03_install_and_version_pin

**Title:** Install and version pin  
**Subtitle:** npm ci · pqc-migrate 0.1.0  

Install from source and pin the version on camera. Prerequisites are Node.js twenty, twenty-two, or twenty-four according to package engines, plus npm and git.
Clone the repository, run npm ci for a lockfile-faithful install. The package private flag is true, so distribution is from source or git, not a public npm publish story.
Confirm with npm run pqc -- --version. You should see pqc-migrate zero point one point zero.
Local-first means discovery and reports stay on this machine unless you deliberately copy output files elsewhere. Optional dashboard UI via npm run dev on port three four five seven is B-roll only and holds no private keys. It is not required to complete the CLI resilience walkthrough.

## 04_discover_the_sample_estate

**Title:** Discover the sample estate  
**Subtitle:** Domain 1 — discovery / inventory (implemented, local)  

Domain one is discovery and inventory. Run discover against examples slash sample-estate.
Discovery is read-only. It inventories applications, certificates, TLS configuration hints, backups, and database wrap metadata from files on disk.
On this reference estate expect about nineteen assets, with a majority RSA-related, plus ECC and TLS hints. High-priority findings feed later sequencing.
Status class: implemented for local synthetic estates. Not claimed: complete enterprise discovery, cloud collectors, or production detection accuracy. Private keys are never collected. Unauthorized network scanning is excluded from this demo. Confidence fields such as inferred versus parsed matter: source references are not runtime negotiation proof. That distinction belongs in every discovery briefing.

## 05_assess_migration_priority

**Title:** Assess migration priority  
**Subtitle:** Domains 5–6 — posture and readiness signals (partial / implemented)  

Assess produces explainable priority scores using classical dependency, sensitivity, key size, exposure, complexity, and harvest-now decrypt-later lifetime.
Operator posture baseline, elevated, or emergency is planning guidance — not cryptographic proof of a classical break.
First seventy-two hour actions warn against claiming RSA-2048 is classically broken without independent evidence, recommend authorized hybrid rewrap drills while keys still work, and forbid auto-replacing production certificates.
Treat scores as prioritization aids for resilience decisions, not security guarantees and not certification. When you later combine assess output with CRI-RI exposure states, keep the causal arrow clear: research informs prioritization; it does not silently rewrite inventory truth.

## 06_plan_and_html_report

**Title:** Plan and HTML report  
**Subtitle:** Domain 8 — migration planning (implemented; fleet execution unauthorized)  

Plan emits hybrid to pure post-quantum sequencing. Pure PQ destination here is ML-KEM-768, ML-DSA-65, and AES-256-GCM envelopes. Hybrid coexistence is transition-only.
The custody block states SoftHSM is a software PKCS eleven fixture, not hardware validated, and certificate or TLS work is assessment and sequencing only.
Export an HTML report for operators and design partners. Planning is implemented. Production fleet orchestration and automatic cutover remain unauthorized as done claims. Whole-product FIPS 140-3 remains not claimed. Regulated pilots should swap operator-validated modules through the provider interface rather than inferring certification from noble algorithm families.

## 07_cbom_and_discovery_engine

**Title:** CBOM and discovery engine  
**Subtitle:** CycloneDX 1.6 normalize · local-first limits  

Export a CycloneDX one point six CBOM from the sample estate, then validate it. Expect ok true with zero schema issues; unmapped counts may remain and should stay visible.
Run the discovery engine demo against the synthetic discovery lab. It writes inventory and CBOM evidence and prints limitations: local-first, no silent upload, source findings are not runtime proof, TLS probes need allowlist, no cloud collectors in this milestone.
This is interoperability hygiene — not complete network visibility. Passive network demos exist separately and also stay synthetic with no outbound connections in the default demo path. We skip live TLS endpoint probing in this packaging video.

## 08_research_intelligence_to_exposure_to_dec

**Title:** Research intelligence to exposure to decisions  
**Subtitle:** CRI-RI lab path · domains 2–4 → resilience choices  

This chapter is the required CRI-RI section: research intelligence to asset-level exposure to resilience decisions, using runnable demos only.
Run npm run demo colon intelligence. On the synthetic intelligence lab it ingests allowlisted local disclosures, maps them onto inventory, and emits evidence-backed exposure states such as confirmed, potential, not affected, unknown, or expert review required — without silently promoting weak claims to organizational alerts.
Remote NIST, CISA, and NVD adapters remain disabled in v1. Label the entire path synthetic lab.
After the intelligence output, remember the assess and plan artifacts from earlier chapters: research and exposure signals inform prioritization and hybrid sequencing. They do not authorize org-authoritative CONFIRMED alerts while CRI-00 is EXTERNAL_HOLD.
Do not invent Phase three unconstrained product readiness, BENCH holdout seals, or enterprise certification from this lab path. Watch the intelligence demo wave summaries: findings, confirmed, potential, not affected, expert review, and open recommendations. Those counters are lab telemetry. After they print, say out loud that resilience decisions still flow through assess prioritization and plan sequencing, and that CRI-00 EXTERNAL_HOLD prevents treating lab confirmed as organizational confirmed.

## 09_migration_readiness_(26_26)

**Title:** Migration readiness (26/26)  
**Subtitle:** Domain 6 — quantum / migration readiness (synthetic implemented)  

Run demo colon migration-readiness. Expect twenty-six of twenty-six areas pass, silent downgrade prevented, classical compatibility where required, post-quantum and hybrid paths operational, rollback verified, and assurance evidence verification underscore true.
Read limitations aloud: local-first single-operation assurance bind is not fleet orchestration; production certificates are not auto-replaced; P zero point one independent review is pass with limitations only; subject binding is synthetic demo estate material — not an organizational assessment grant. If readiness prints assuranceBinding limitations, leave them on screen long enough for viewers to read. Hiding limitations would fail independent review.

## 10_assurance_fail-closed_(5_5)

**Title:** Assurance fail-closed (5/5)  
**Subtitle:** Domain 9 — evidence provenance and assurance  

Run demo colon migration-assurance. Five steps should pass.
Happy path with operation-bound evidence and independent verification true.
Provider outage during migration refuses a weaker classical fallback.
Explicit reject of downgrade from ML-KEM-768 toward RSA-OAEP.
Process crash with exit code seventy-seven rolls status back durably.
Post-crash independent verification of assurance evidence.
HMAC trust receipts are store-local, not third-party attestation. Process-crash recovery is not power-loss certification. Synthetic fixtures are not a real enterprise deployment. Fail-closed is a resilience property: when providers fail or downgrades are requested without authorization, the system prefers refusal over silent classical continuation.

## 11_p0.1_containment_(19_19)

**Title:** P0.1 containment (19/19)  
**Subtitle:** Symlink escape · durable-commit fail-closed  

Run test colon assurance colon p zero dash one. Nineteen tests should pass covering symlink escape rejection and durable-commit fail-closed parsing.
State clearly: independent review disposition is pass with limitations only. Do not upgrade that to unqualified production readiness. Path containment is local store integrity, not a claim of absolute protection against privileged remount races.

## 12_honesty_close_and_external_hold

**Title:** Honesty close and EXTERNAL_HOLD  
**Subtitle:** CRI-00 hold · suite green ≠ CRI complete  

Closing honesty with the full suite summary on screen.
SoftHSM is not a physical HSM. Mock cloud KMS is not live cloud. Known-answer tests are not FIPS 140-3 whole-product validation.
CRI-00 remains EXTERNAL_HOLD with unknown owners and accepted risk zero. Do not claim org-authoritative CONFIRMED, continuous ingestion ready, cryptographic agility complete, hybrid assurance complete, A1 custody complete, BENCH-02 holdout sealed, Phase three as unconstrained production product, or enterprise certification.
On this capture host, vitest reported eight hundred fifty-six passed and three skipped. Engineering green is not third-party certification and not CRI platform complete. Also refuse these forbidden claim tokens in speech: CRI_00_RESIDUAL_DISPOSITION_COMPLETE, HOLDOUT_SEALED_BY_WORKER, A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE, HYBRID_ASSURANCE_COMPLETE, CRYPTOGRAPHIC_AGILITY_COMPLETE, and CONTINUOUS_INGESTION_READY. Scaffolding complete is not holds resolved.

## 13_try_it_locally

**Title:** Try it locally  
**Subtitle:** Reproduce · design-partner next (human)  

Reproduce locally with npm ci, then discover, assess, plan, report, demo colon intelligence, migration-readiness, migration-assurance, and P zero point one as documented under docs slash product-demo.
README diagrams, including the CRI platform hierarchy, live under assets slash readme. The narrated MP4, subtitles, and thumbnail live under videos slash product-demo.
The next major human milestone is a controlled design-partner pilot — not another engineering sprint and not a certification badge.
Thank you for keeping CRI versus CRI-RI language and the honesty locks intact when you share this demo. Point reviewers at docs slash product-demo slash chapters.md for title-aligned chapter lists matching the subtitle track.

## 14_reproduction_checklist_(spoken)

**Title:** Reproduction checklist (spoken)  
**Subtitle:** Operator verification · no new claims  

Operator checklist before sharing.
One: can you explain CRI as Cryptographic Resilience Intelligence and CRI-RI as Cryptographic Research Intelligence inside CRI?
Two: did you leave the ten-domain status classes unchanged when speaking?
Three: was demo colon intelligence labeled synthetic lab?
Four: did you state CRI-00 EXTERNAL_HOLD and forbidden auto production certificate replace?
Five: did you avoid unauthorized TLS scanning, SoftHSM-as-hardware, mock-as-live-cloud, and FIPS product claims?
If any line blurred, stop and fix narration before continuing. This checklist is verification, not a new product claim. Re-run measured counts on your host before citing them in slides; do not freeze marketing numbers across tips without re-measurement.

## 15_limitations_you_must_carry

**Title:** Limitations you must carry  
**Subtitle:** LIMITATIONS.md tracks · depth residuals EXTERNAL  

Carry LIMITATIONS.md with every share.
Track one covers PQC correctness: deterministic KATs are not NIST CAVP and not whole-product FIPS.
Track two covers runtime visibility as an independent alpha product — filesystem discovery is not live process truth.
Track three covers SoftHSM fixture honesty and cloud mock versus live soak evidence before custody marketing language.
Track four covers independent security assurance: in-repo evidence is not third-party certification.
Depth residuals for live KMS soak, CAVP packs, and organizational TLS soak remain not measured and external.
That completes the Cryptographic Resilience Intelligence packaging demonstration for version zero point one point zero. If your audience asks whether CRI is finished, answer no: CRI is the platform vision, CRI-RI is a partial lab capability inside it, and pqc-migrate engines implement selected domains locally with documented limitations. That sentence is the acceptance criterion for a new visitor.
