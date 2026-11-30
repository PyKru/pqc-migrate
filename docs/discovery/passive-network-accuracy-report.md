# Passive-network accuracy report (independent corpus)

## Corpus composition

| Source | Count / nature | Labeling |
|--------|----------------|----------|
| Lab Zeek/Suricata/NetFlow fixtures | ~15 records | Author-labeled synthetic |
| Independent probe temp fixtures | 20+ ADV scenarios | Reviewer-authored expected outcomes |
| Public/org telemetry | **0** | Not used |

**This is not a production precision/recall study.** Denominators below are the mandatory acceptance + review extras only.

## Results (probe)

From `docs/evidence/discovery/passive-network-review/acceptance-probe-results.json` on commit `482f113`:

| Outcome | Count | Denominator |
|---------|-------|-------------|
| PASS | 14 | 22 |
| PARTIAL | 6 | 22 |
| FAIL | 2 | 22 |
| NOT_COVERED | 0 | 22 |

Mandatory PASS-ADV-01..20 alone: **13 PASS / 6 PARTIAL / 1 FAIL** (ADV-15).

## False-positive analysis

| Risk class | Observed in probe? |
|------------|--------------------|
| TLS asset from plain NetFlow | **No** |
| Negotiated crypto from JA3/JA4 | **No** |
| KEX from TLS 1.3 cipher | **No** |
| Negotiated PQC from offer-only | **No** (offers not ingested) |
| Misleading primary algorithm (cert PK vs KEX) | **Yes** — FAIL `PASS-REV-ALG-01` |
| GREASE classified as PQC | **No** |

## Limitations

Synthetic-only; Zeek/Suricata version matrix not exhaustively sampled; no labeled enterprise PCAP-derived corpus.
