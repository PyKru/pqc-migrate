# EXT-SCI-01 Reviewer Packet (Blinded)

**Packet ID:** `ext-sci-01-blinded-v1.0.0`  
**Corpus under review:** BENCH-02-R2 primary corpus `bench-02-r2-primary-v1.0.0`  
**Lineage:** BENCH-02 `e4228be` · R1 `c3d1cf9` · R2 `90f135a` · R3 `a7db694` · auth proposal `9123042`  
**Status:** Preparation only — **no reviewer has been engaged by this packet**

## 1. What you are asked to do

Provide independent scientific judgments on research→asset applicability cases built from **real primary sources** (NIST FIPS, IACR ePrint, arXiv, ACM, scheme specs). Your judgments will later be compared to a software platform’s outputs. **You must not be shown those outputs before submitting initial labels.**

## 2. Inventory (summary)

| Quantity | Value |
|---|---:|
| Cases | 50 |
| Independent sources | 17 |
| Case clusters | 19 |
| Pool A (primary) | 41 |
| Pool B (holdout candidates) | 9 |

Machine inventory: `inventory.json`  
Blinded case records: `blinded-cases.json`  
Source URLs/DOIs: listed per case via `sourceId` → register in inventory / R2 `primary-source-register.md`

## 3. Blindedness controls

This packet **excludes**:

- Platform outcomes (`CONFIRMED_APPLICABILITY`, etc.)
- Provisional operator gold from R2
- Harness elevation / `practicalMode` flags used to drive the product
- Any “expected” applicability answers

This packet **includes**:

- Case ID, cluster ID, review pool tag  
- Source identifier + title/claim summary + supporting passage excerpt  
- An **asset under review** label (e.g., ML-KEM-768) for applicability judgment  
- Structured questions (see rubric)

## 4. Companion documents in this folder

| File | Use |
|---|---|
| `scientific-labeling-rubric.md` | How to label |
| `reviewer-instructions.md` | Process steps |
| `adjudication-template.md` | Disagreement handling (steward) |
| `reviewer-qualification.md` | Expertise / COI / independence |
| `holdout-disclosure.md` | Holdout is **not sealed** |
| `engagement-readiness.md` | What upgrades the verdict |

## 5. Confidentiality

Treat unpublished reviewer notes as confidential to the engagement. Public corpus sources remain public. Do not redistribute any non-public materials if later attached under NDA.

## 6. Non-claims

- This packet does **not** constitute independent validation.  
- Completing preparation does **not** enroll a reviewer.  
- Holdout pool tags do **not** mean sealed custody (`holdout-disclosure.md`).
