# Candidate Evaluation Register

**Register version:** `ext-sci-02-candidates-v1.0.0`  
**Machine copy:** `candidate-evaluation-register.json`  
**Rule:** Every row is a **publicly documented** researcher or org pointer. Contact status is **NOT_CONTACTED** unless the response register says otherwise.

## 1. Individual candidates (from public corpus authorship)

| ID | Name (as on public source) | Public credential basis | Fit | Primary COI note | Contact status |
|---|---|---|---|---|---|
| CAND-001 | Ward Beullens | Author, ePrint 2022/214 (Rainbow break); CRYPTO 2022 | Cryptanalysis / multivariate PQC | Recuse Rainbow cluster cases | NOT_CONTACTED |
| CAND-002 | Wouter Castryck | Author, ePrint 2022/975 (SIDH/SIKE attack) | Isogeny cryptanalysis | Recuse SIKE/SIDH clusters | NOT_CONTACTED |
| CAND-003 | Thomas Decru | Author, ePrint 2022/975 | Isogeny cryptanalysis | Recuse SIKE/SIDH clusters | NOT_CONTACTED |
| CAND-004 | Martin R. Albrecht | Author, ePrint 2015/046 (concrete LWE hardness) | LWE estimators / lattice | Recuse 2015/046 cluster; note ePrint caution on SOTA use | NOT_CONTACTED |
| CAND-005 | Rachel Player | Author, ePrint 2015/046 | LWE / lattice security | Recuse 2015/046 cluster | NOT_CONTACTED |
| CAND-006 | Katharina Boudgoust | Author, ePrint 2020/1020 (classical Module-LWE hardness) | Module-LWE theory | Recuse 2020/1020 cluster | NOT_CONTACTED |
| CAND-007 | Adeline Roux-Langlois | Author, ePrint 2020/1020 | Module-LWE / lattice | Recuse 2020/1020 cluster | NOT_CONTACTED |
| CAND-008 | Tabitha Ogilvie | Author, ePrint 2026/279 (MLWE–LWE gap) | Concrete MLWE security | Recuse 2026/279 / holdout-candidate cluster | NOT_CONTACTED |
| CAND-009 | Paola de Perthuis | Author, ePrint 2025/2195 (primal attack modelling) | Attack-cost modelling | Recuse 2025/2195 cluster | NOT_CONTACTED |
| CAND-010 | Filip Trenkić | Author, ePrint 2025/2195 | Attack-cost modelling | Recuse 2025/2195 cluster | NOT_CONTACTED |
| CAND-011 | Prasanna Ravi | Author, DOI 10.1145/3603170 (Kyber/Dilithium SCA/FIA survey) | PQC implementation attacks | Recuse SCA survey cluster | NOT_CONTACTED |
| CAND-012 | Jan Pieter D'Anvers | Author, DOI 10.1145/3603170 | Lattice PQC / SCA literacy | Recuse SCA survey cluster | NOT_CONTACTED |
| CAND-013 | Stjepan Picek | Author, arXiv:2510.02162 (NoMod) | Applied crypto / ML-assisted cryptanalysis | Recuse NoMod cluster | NOT_CONTACTED |
| CAND-014 | Léo Ducas | Author on Kyber/Dilithium Round-3 specs (pq-crystals) | Lattice PQC design literacy | Recuse Kyber/Dilithium spec clusters; high design-side COI sensitivity | NOT_CONTACTED |
| CAND-015 | Peter Schwabe | Author on Kyber/Dilithium Round-3 specs | PQC implementation / design | Recuse spec clusters; design-side COI sensitivity | NOT_CONTACTED |

Public evidence URLs are those listed for the cited sources in `docs/bench-02-external-review/inventory.json` / R2 primary-source register.

**Emails are not invented here.** Steward resolves contact via institutional pages or corresponding-author practices after engagement approval.

## 2. Research organization pointers (not engaged)

| ID | Pointer | Why listed | Status |
|---|---|---|---|
| ORG-001 | Academic groups affiliated with authors above (e.g., institutions shown on the cited ePrint/arXiv/DOI pages) | Natural homes for independent crypto review capacity | NOT_CONTACTED |
| ORG-002 | NIST PQC project public community (standards authors are **not** automatic independent reviewers of product claims) | Standards literacy; high COI/role-sensitivity for FIPS cases | NOT_CONTACTED |

No organization has been approached or retained.

## 3. Deliberate non-inclusions

- Anonymous or unverifiable social-media personas  
- Internal product engineers as “independent” gold labelers  
- Fabricated names or affiliations  

## 4. Steward prioritization suggestion (non-binding)

For a **pilot**, prefer candidates with lattice/MLWE strength who are **not** co-authors of the pilot subset (see `pilot-review-plan.md`), and keep scheme designers (CAND-014/015) for consultation or non-gold advisory roles if COI is material.
